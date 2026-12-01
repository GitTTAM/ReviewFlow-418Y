// Ahmet: US-06 (assign) and US-10 (reassign) tests.
import assert from "node:assert/strict";
import { before, beforeEach, after, test } from "node:test";
import { Review, ReviewAnswer } from "../src/models/index.js";
import { validateAssignment } from "../src/services/assignments.js";
import { Session, payload, startFixture } from "./helpers.js";

let fx;
before(async () => {
  fx = await startFixture();
});
beforeEach(async () => {
  await fx.reset();
});
after(async () => {
  if (fx) await fx.stop();
});

const id = (email) => String(fx.users[email]._id);
async function signIn(email = "hr@example.test") {
  const client = new Session(fx);
  await client.login(email);
  return client;
}
async function allReviews() {
  return JSON.stringify(await Review.find().sort({ _id: 1 }).lean());
}

test("Ahmet boundary: self-review, duplicate active and completed reassignment rejected", async () => {
  const actor = fx.users["hr@example.test"],
    manager = fx.users["matt.manager@example.test"];
  const args = {
    actor,
    employee: fx.users["jordan.employee@example.test"],
    manager,
    form: fx.form,
  };
  await assert.rejects(validateAssignment(args), /active review/);
  await assert.rejects(validateAssignment({ ...args, employee: manager }), /themselves/);
  const existingReview = await Review.findOne({
    employee: fx.users["casey.employee@example.test"]._id,
  });
  await assert.rejects(
    validateAssignment({
      ...args,
      employee: fx.users["casey.employee@example.test"],
      existingReview,
    }),
    /Completed/,
  );
});

test("US-06: HR assigns Casey a new review and the manager sees it as Assigned", async () => {
  const hr = await signIn();
  const result = await hr.request(
    "POST",
    "/hr/assignments",
    {
      employeeId: id("casey.employee@example.test"),
      managerId: id("matt.manager@example.test"),
      formId: String(fx.form._id),
    },
    201,
  );
  assert.equal(result.review.status, "Assigned");
  const saved = await Review.findById(result.review._id);
  assert.equal(String(saved.employee), id("casey.employee@example.test"));
  assert.equal(String(saved.manager), id("matt.manager@example.test"));

  const list = await hr.request("GET", "/hr/assignments");
  assert(list.reviews.some((r) => r._id === String(saved._id) && r.status === "Assigned"));

  const matt = await signIn("matt.manager@example.test");
  const dashboard = await matt.request("GET", "/manager/reviews");
  assert(dashboard.reviews.some((r) => r.employeeName === "Casey Demo" && r.status === "Assigned"));
});

test("US-06: missing choices, self-review and duplicates show errors and change nothing", async () => {
  const hr = await signIn();
  const before = await allReviews();
  const good = {
    employeeId: id("casey.employee@example.test"),
    managerId: id("matt.manager@example.test"),
    formId: String(fx.form._id),
  };
  for (const missing of ["employeeId", "managerId", "formId"]) {
    const res = await hr.request("POST", "/hr/assignments", { ...good, [missing]: "" }, 400);
    assert.match(res.message, /Choose an employee, a manager, and a form/);
  }
  await hr.request(
    "POST",
    "/hr/assignments",
    { ...good, employeeId: id("matt.manager@example.test") },
    400,
  );
  const dup = await hr.request(
    "POST",
    "/hr/assignments",
    { ...good, employeeId: id("jordan.employee@example.test") },
    409,
  );
  assert.match(dup.message, /active review/);
  await hr.request(
    "POST",
    "/hr/assignments",
    { ...good, managerId: id("jordan.employee@example.test") },
    400,
  );
  assert.equal(await allReviews(), before);
});

test("US-06/10: only HR can assign or reassign", async () => {
  for (const email of ["matt.manager@example.test", "jordan.employee@example.test"]) {
    const client = await signIn(email);
    await client.request("GET", "/hr/assignments", undefined, 403);
    await client.request(
      "POST",
      "/hr/assignments",
      {
        employeeId: id("casey.employee@example.test"),
        managerId: id("matt.manager@example.test"),
        formId: String(fx.form._id),
      },
      403,
    );
    await client.request(
      "POST",
      `/hr/assignments/${fx.review._id}`,
      { managerId: id("riley.manager@example.test"), version: fx.review.version },
      403,
    );
  }
  const visitor = new Session(fx);
  await visitor.request("GET", "/hr/assignments", undefined, 401);
});

test("US-10: reassign moves Jordan to Riley, keeps the draft and blocks the old manager", async () => {
  const answersBefore = await ReviewAnswer.find({ review: fx.review._id }).lean();
  assert(answersBefore.length > 0, "Jordan's seeded review should have a saved draft answer");

  const hr = await signIn();
  const result = await hr.request("POST", `/hr/assignments/${fx.review._id}`, {
    managerId: id("riley.manager@example.test"),
    version: fx.review.version,
  });
  assert.equal(result.review.version, fx.review.version + 1);

  const saved = await Review.findById(fx.review._id);
  assert.equal(String(saved.manager), id("riley.manager@example.test"));
  assert.equal(saved.version, fx.review.version + 1);

  // Team decision: draft answers carry over.
  const answersAfter = await ReviewAnswer.find({ review: fx.review._id }).lean();
  assert.deepEqual(
    answersAfter.map((a) => [String(a.question), a.value]),
    answersBefore.map((a) => [String(a.question), a.value]),
  );

  // Old manager loses access, new manager can open and see the draft.
  const matt = await signIn("matt.manager@example.test");
  await matt.request("GET", `/reviews/${fx.review._id}`, undefined, 403);
  const mattList = await matt.request("GET", "/manager/reviews");
  assert(!mattList.reviews.some((r) => r.employeeName === "Jordan Demo"));
  await matt.request("POST", `/reviews/${fx.review._id}/save`, payload(fx), 403);

  const riley = await signIn("riley.manager@example.test");
  const opened = await riley.request("GET", `/reviews/${fx.review._id}`);
  assert.equal(opened.answers[String(answersBefore[0].question)], answersBefore[0].value);
});

test("US-10: a stale editor version cannot save after reassignment", async () => {
  const hr = await signIn();
  await hr.request("POST", `/hr/assignments/${fx.review._id}`, {
    managerId: id("riley.manager@example.test"),
    version: fx.review.version,
  });
  // Riley's tab still holds the old version number.
  const riley = await signIn("riley.manager@example.test");
  await riley.request("POST", `/reviews/${fx.review._id}/save`, payload(fx), 409);
  // HR's second tab with the old version also gets rejected.
  const before = await allReviews();
  await hr.request(
    "POST",
    `/hr/assignments/${fx.review._id}`,
    { managerId: id("matt.manager@example.test"), version: fx.review.version },
    409,
  );
  assert.equal(await allReviews(), before);
});

test("US-10: completed reviews, missing manager and same manager are rejected", async () => {
  const hr = await signIn();
  const completed = await Review.findOne({
    employee: fx.users["casey.employee@example.test"]._id,
    status: "Completed",
  });
  const before = await allReviews();
  const res = await hr.request(
    "POST",
    `/hr/assignments/${completed._id}`,
    { managerId: id("matt.manager@example.test"), version: completed.version },
    409,
  );
  assert.match(res.message, /Completed reviews cannot be reassigned/);
  await hr.request(
    "POST",
    `/hr/assignments/${fx.review._id}`,
    { managerId: "", version: fx.review.version },
    400,
  );
  await hr.request(
    "POST",
    `/hr/assignments/${fx.review._id}`,
    { managerId: id("matt.manager@example.test"), version: fx.review.version },
    400,
  );
  await hr.request(
    "POST",
    `/hr/assignments/${fx.review._id}`,
    { managerId: id("jordan.employee@example.test"), version: fx.review.version },
    400,
  );
  assert.equal(await allReviews(), before);
});
