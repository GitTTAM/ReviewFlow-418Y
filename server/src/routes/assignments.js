// US-06 (assign) and US-10 (reassign). HR only.
import { Router } from "express";
import mongoose from "mongoose";
import { Review, ReviewForm, User } from "../models/index.js";
import { requireRole, sameId } from "../permissions.js";
import { assert, validId } from "../errors.js";
import { validateAssignment } from "../services/assignments.js";

export const assignmentsRouter = Router();

assignmentsRouter.use((req, res, next) => {
  requireRole(req.user, "hr");
  next();
});

// Look up a record by ID. Bad or missing IDs just come back as null so
// validateAssignment can show the "Choose an employee..." message.
async function findOrNull(Model, id, session) {
  if (!validId(id)) return null;
  return Model.findById(id).session(session);
}

const transactionOptions = { readConcern: { level: "snapshot" }, writeConcern: { w: "majority" } };

assignmentsRouter.get("/", async (req, res) =>
  res.json({
    reviews: await Review.find()
      .populate("employee manager", "name")
      .populate("form", "name")
      .sort({ createdAt: 1, _id: 1 }),
    users: await User.find().select("name role active"),
    forms: await ReviewForm.find().select("name"),
  }),
);

// US-06: HR assigns a new review.
assignmentsRouter.post("/", async (req, res) => {
  const { employeeId, managerId, formId } = req.body || {};
  let created;
  await mongoose.connection.transaction(async (session) => {
    const employee = await findOrNull(User, employeeId, session);
    const manager = await findOrNull(User, managerId, session);
    const form = await findOrNull(ReviewForm, formId, session);
    await validateAssignment({ actor: req.user, employee, manager, form, session });

    // This prevent the form from being edited during assignment.
    await ReviewForm.updateOne({ _id: form._id }, { $inc: { __v: 1 } }, { session });

    [created] = await Review.create(
      [{ employee: employee._id, manager: manager._id, form: form._id, status: "Assigned" }],
      { session },
    );
  }, transactionOptions);
  res.status(201).json({
    review: created,
    message: "Review assigned. The manager can now see it.",
  });
});

// US-10: HR moves an unfinished review to a different manager.
// Team decision: saved draft answers carry over to the new manager.
assignmentsRouter.post("/:id", async (req, res) => {
  const { managerId, version } = req.body || {};
  assert(validId(req.params.id), 400, "Invalid record ID.");
  assert(
    Number.isSafeInteger(version) && version >= 0,
    400,
    "Reload the assignments list before trying again.",
  );
  let updated;
  await mongoose.connection.transaction(async (session) => {
    const review = await Review.findById(req.params.id).session(session);
    assert(review, 404, "Review not found.");
    const employee = await User.findById(review.employee).session(session);
    const form = await ReviewForm.findById(review.form).session(session);
    const manager = await findOrNull(User, managerId, session);
    await validateAssignment({
      actor: req.user,
      employee,
      manager,
      form,
      existingReview: review,
      session,
    });
    assert(!sameId(review.manager, manager), 400, "This manager is already assigned.");
    // Only change it if nobody else changed it since HR loaded the page.
    // Bumping version means an old editor tab can't save over it.
    const result = await Review.updateOne(
      {
        _id: review._id,
        version,
        manager: review.manager,
        status: { $in: ["Assigned", "In progress"] },
      },
      { $set: { manager: manager._id }, $inc: { version: 1 } },
      { session, runValidators: true },
    );
    assert(
      result.modifiedCount === 1,
      409,
      "This review changed since you loaded it. Reload the list and try again.",
    );
    updated = { _id: review._id, manager: manager._id, version: version + 1 };
  }, transactionOptions);
  res.json({
    review: updated,
    message: "Review reassigned. Saved draft answers stay with the review.",
  });
});
