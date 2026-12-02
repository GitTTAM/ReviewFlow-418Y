// Tasfiah: extend with successful create/edit and atomic-failure HTTP tests.
import assert from "node:assert/strict";
import { before, after, test } from "node:test";
import { validateFormDefinition } from "../src/services/formDefinitions.js";
import { Session, startFixture } from "./helpers.js";
import { ReviewForm, FormQuestion } from "../src/models/index.js";

let fx;
before(async () => {
  fx = await startFixture();
});
after(async () => {
  if (fx) await fx.stop();
});
test("Tasfiah boundary: missing name/questions, invalid dropdown and in-use edit rejected", async () => {
  const args = {
    actor: fx.users["hr@example.test"],
    name: "New form",
    questions: [{ prompt: "Feedback", kind: "text" }],
  };
  for (const changes of [
    { name: "" },
    { questions: [] },
    { existingFormId: fx.form._id },
    { questions: [{ prompt: "Choice", kind: "dropdown", options: [] }] },
  ])
    await assert.rejects(validateFormDefinition({ ...args, ...changes }));
  await validateFormDefinition({ ...args, existingFormId: fx.unused._id });
});

// US-05
test("US-05: HR can create a review form", async () => {
  const hr = new Session(fx);
  await hr.login("hr@example.test");

  const result = await hr.request(
    "POST",
    "/hr/forms",
    {
      name: "Employee Review",
      questions: [
        { prompt: "Employee feedback", kind: "text" },
        {
          prompt: "Performance rating",
          kind: "dropdown",
          options: ["Good", "Average", "Poor"],
        },
      ],
    },
    201,
  );

  const form = await ReviewForm.findById(result.form._id);
  assert.equal(form.name, "Employee Review");

  const questions = await FormQuestion.find({
    form: form._id,
  }).sort({ position: 1 });

  assert.equal(questions.length, 2);
  assert.equal(questions[0].prompt, "Employee feedback");
  assert.equal(questions[1].kind, "dropdown");
  assert.deepEqual(questions[1].options, ["Good", "Average", "Poor"]);
});

// US-09
test("US-09: HR can edit an unused form", async () => {
  const hr = new Session(fx);
  await hr.login("hr@example.test");
  await hr.request("POST", `/hr/forms/${fx.unused._id}`, {
    name: "Updated Practice Form",
    questions: [{ prompt: "Updated feedback", kind: "text" }],
  });

  const form = await ReviewForm.findById(fx.unused._id);
  assert.equal(form.name, "Updated Practice Form");

  const questions = await FormQuestion.find({
    form: form._id,
  });

  assert.equal(questions.length, 1);
  assert.equal(questions[0].prompt, "Updated feedback");
});

test("US-05: Invalid forms are rejected", async () => {
  const hr = new Session(fx);
  await hr.login("hr@example.test");

  const count = await ReviewForm.countDocuments();

  await hr.request(
    "POST",
    "/hr/forms",
    {
      name: "",
      questions: [{ prompt: "Feedback", kind: "text" }],
    },
    400,
  );

  await hr.request(
    "POST",
    "/hr/forms",
    {
      name: "Test Form",
      questions: [],
    },
    400,
  );

  await hr.request(
    "POST",
    "/hr/forms",
    {
      name: "Test Form",
      questions: [{ prompt: "Rating", kind: "dropdown", options: [] }],
    },
    400,
  );

  assert.equal(await ReviewForm.countDocuments(), count);
});

test("US-09: Already in use forms cannot be edited", async () => {
  const hr = new Session(fx);
  await hr.login("hr@example.test");

  const before = await ReviewForm.findById(fx.form._id).lean();

  const questionsBefore = await FormQuestion.find({
    form: fx.form._id,
  })
    .sort({ position: 1 })
    .lean();

  await hr.request(
    "POST",
    `/hr/forms/${fx.form._id}`,
    {
      name: "Changed Form",
      questions: [{ prompt: "Changed question", kind: "text" }],
    },
    409,
  );

  const after = await ReviewForm.findById(fx.form._id).lean();

  const questionsAfter = await FormQuestion.find({
    form: fx.form._id,
  })
    .sort({ position: 1 })
    .lean();

  assert.deepEqual(after, before);
  assert.deepEqual(questionsAfter, questionsBefore);
});

test("US-05/09: ONLY HR can manage the forms", async () => {
  const manager = new Session(fx);
  await manager.login("matt.manager@example.test");

  const data = {
    name: "Test Form",
    questions: [{ prompt: "Feedback", kind: "text" }],
  };

  await manager.request("POST", "/hr/forms", data, 403);
  await manager.request("POST", `/hr/forms/${fx.unused._id}`, data, 403);
});

test("US-09: Original form are kept after failed save", async (t) => {
  const hr = new Session(fx);
  await hr.login("hr@example.test");
  const before = await ReviewForm.findById(fx.unused._id).lean();

  const questionsBefore = await FormQuestion.find({
    form: fx.unused._id,
  })
    .sort({ position: 1 })
    .lean();

  const originalCreate = FormQuestion.create;
  let writes = 0;

  t.mock.method(FormQuestion, "create", async function (...args) {
    writes++;

    if (writes === 2) {
      throw new Error("Question save failed");
    }
    return originalCreate.apply(this, args);
  });

  await hr.request(
    "POST",
    `/hr/forms/${fx.unused._id}`,
    {
      name: "Failed Update",
      questions: [
        { prompt: "First question", kind: "text" },
        { prompt: "Second question", kind: "text" },
      ],
    },
    503,
  );

  const after = await ReviewForm.findById(fx.unused._id).lean();

  const questionsAfter = await FormQuestion.find({
    form: fx.unused._id,
  })
    .sort({ position: 1 })
    .lean();

  assert.equal(writes, 2);
  assert.deepEqual(after, before);
  assert.deepEqual(questionsAfter, questionsBefore);
});

test("US-09: Concurrent assignment and form editing", async () => {
  const hr = new Session(fx);
  const otherHR = new Session(fx);

  await hr.login("hr@example.test");
  await otherHR.login("hr@example.test");

  const formId = String(fx.unused._id);

  const results = await Promise.allSettled([
    hr.request(
      "POST",
      "/hr/assignments",
      {
        employeeId: String(fx.users["casey.employee@example.test"]._id),
        managerId: String(fx.users["matt.manager@example.test"]._id),
        formId,
      },
      201,
    ),

    otherHR.request("POST", `/hr/forms/${formId}`, {
      name: "Concurrent Update",
      questions: [{ prompt: "New feedback", kind: "text" }],
    }),
  ]);

  assert.equal(results[0].status, "fulfilled");

  if (results[1].status === "rejected") {
    assert.equal(otherHR.last.status, 409);
  }

  await hr.request(
    "POST",
    `/hr/forms/${formId}`,
    {
      name: "Blocked Update",
      questions: [{ prompt: "Changed feedback", kind: "text" }],
    },
    409,
  );
});
