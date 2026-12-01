import assert from "node:assert/strict";
import { before, after, test } from "node:test";
import { Review, SignedPDF } from "../src/models/index.js";
import { validatePDFUpload } from "../src/services/pdfs.js";
import { startFixture, Session } from "./helpers.js";

let fx;
before(async () => {
  fx = await startFixture();
});
after(async () => {
  if (fx) await fx.stop();
});

const tinyPDF = Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF");

async function findReview(email) {
  return Review.findOne({ employee: fx.users[email]._id });
}

async function signIn(email) {
  const client = new Session(fx);
  await client.login(email);
  return client;
}

test("employee states and Taylor's download", async () => {
  const jordan = await signIn("jordan.employee@example.test");
  assert.equal((await jordan.request("GET", "/employee/results")).reviews.length, 0);
  const taylorReview = await findReview("taylor.employee@example.test");
  await jordan.request("GET", `/reviews/${taylorReview._id}/pdf`, undefined, 403);

  const taylor = await signIn("taylor.employee@example.test");
  const results = await taylor.request("GET", "/employee/results");
  assert.equal(results.reviews[0].hasPdf, true);
  const { response, bytes } = await taylor.download(`/reviews/${taylorReview._id}/pdf`);
  assert.equal(response.headers.get("content-type"), "application/pdf");
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(bytes.subarray(0, 5).toString(), "%PDF-");

  const casey = await signIn("casey.employee@example.test");
  const caseyResults = await casey.request("GET", "/employee/results");
  assert.equal(caseyResults.reviews[0].hasPdf, false);
});

test("other people cannot open Taylor's PDF", async () => {
  const taylorReview = await findReview("taylor.employee@example.test");
  const route = `/reviews/${taylorReview._id}/pdf`;
  for (const email of [
    "casey.employee@example.test",
    "jamie.employee@example.test",
    "matt.manager@example.test",
    "empty.manager@example.test",
  ]) {
    const person = await signIn(email);
    await person.download(route, 403);
  }
  await new Session(fx).download(route, 401);
});

test("the manager who completed the review can open its PDF", async () => {
  const taylorReview = await findReview("taylor.employee@example.test");
  const riley = await signIn("riley.manager@example.test");
  const { bytes } = await riley.download(`/reviews/${taylorReview._id}/pdf`);
  assert.equal(bytes.subarray(0, 5).toString(), "%PDF-");
});

test("HR can open a PDF, and the review JSON does not expose the file path", async () => {
  const taylorReview = await findReview("taylor.employee@example.test");
  const hr = await signIn("hr@example.test");
  const { bytes } = await hr.download(`/reviews/${taylorReview._id}/pdf`);
  assert.equal(bytes.subarray(0, 5).toString(), "%PDF-");
  const detail = await hr.request("GET", `/reviews/${taylorReview._id}`);
  assert.ok(!JSON.stringify(detail).includes("storagePath"));
});

test("manager can read their own employee result", async () => {
  const matt = await signIn("matt.manager@example.test");
  const results = await matt.request("GET", "/employee/results");
  assert.ok(results.reviews.length >= 1);
});

test("bad uploads are rejected and change nothing", async () => {
  const caseyReview = await findReview("casey.employee@example.test");
  const route = `/reviews/${caseyReview._id}/pdf`;
  const hr = await signIn("hr@example.test");
  const asBase64 = (buffer) => buffer.toString("base64");

  await hr.request("POST", route, { filename: "empty.pdf", data: "" }, 400);
  await hr.request(
    "POST",
    route,
    { filename: "fake.pdf", data: asBase64(Buffer.from("nope")) },
    400,
  );
  await hr.request("POST", route, { filename: "notes.txt", data: asBase64(tinyPDF) }, 400);
  const tooBig = Buffer.concat([tinyPDF, Buffer.alloc(10 * 1024 * 1024)]);
  await hr.request("POST", route, { filename: "big.pdf", data: asBase64(tooBig) }, 400);

  const casey = await signIn("casey.employee@example.test");
  await casey.download(route, 404);
});

test("only HR can upload, and unfinished reviews are rejected", async () => {
  const caseyReview = await findReview("casey.employee@example.test");
  const taylor = await signIn("taylor.employee@example.test");
  await taylor.request(
    "POST",
    `/reviews/${caseyReview._id}/pdf`,
    { filename: "x.pdf", data: tinyPDF.toString("base64") },
    403,
  );
  await assert.rejects(
    validatePDFUpload({
      actor: fx.users["hr@example.test"],
      review: fx.review,
      filename: "demo.pdf",
      buffer: tinyPDF,
    }),
    /Complete/,
  );
  await assert.rejects(
    validatePDFUpload({
      actor: fx.users["hr@example.test"],
      review: caseyReview,
      filename: "fake.pdf",
      buffer: Buffer.from("not a PDF"),
    }),
    /valid PDF/,
  );
});

test("unfinished review upload is refused by the endpoint without adding a PDF", async () => {
  const hr = await signIn("hr@example.test");
  await hr.request(
    "POST",
    `/reviews/${fx.review._id}/pdf`,
    { filename: "signed.pdf", data: tinyPDF.toString("base64") },
    400,
  );
  assert.equal(await SignedPDF.countDocuments({ review: fx.review._id }), 0);
});

test("failed PDF storage leaves the completed review and attachment unchanged", async () => {
  const review = await findReview("casey.employee@example.test");
  const before = JSON.stringify(review.toObject());
  const hr = await signIn("hr@example.test");
  const create = SignedPDF.create;
  try {
    SignedPDF.create = async () => {
      throw new Error("Simulated PDF storage failure");
    };
    await hr.request(
      "POST",
      `/reviews/${review._id}/pdf`,
      { filename: "signed.pdf", data: tinyPDF.toString("base64") },
      503,
    );
  } finally {
    SignedPDF.create = create;
  }
  assert.equal(await SignedPDF.countDocuments({ review: review._id }), 0);
  assert.equal(JSON.stringify((await Review.findById(review._id)).toObject()), before);
  const employee = await signIn("casey.employee@example.test");
  await employee.download(`/reviews/${review._id}/pdf`, 404);
});

test("HR uploads a PDF, the employee opens it, and a second upload is refused", async () => {
  const caseyReview = await findReview("casey.employee@example.test");
  const route = `/reviews/${caseyReview._id}/pdf`;
  const hr = await signIn("hr@example.test");
  await hr.request(
    "POST",
    route,
    { filename: "signed.pdf", data: tinyPDF.toString("base64") },
    201,
  );
  await hr.request("POST", route, { filename: "again.pdf", data: tinyPDF.toString("base64") }, 409);

  const casey = await signIn("casey.employee@example.test");
  const { bytes } = await casey.download(route);
  assert.deepEqual(bytes, tinyPDF);
  const results = await casey.request("GET", "/employee/results");
  assert.equal(results.reviews[0].hasPdf, true);
});
