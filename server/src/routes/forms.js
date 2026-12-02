// Tasfiah: replace POST scaffolds with atomic create/edit handlers.
import { Router } from "express";
import mongoose from "mongoose";
import { FormQuestion, Review, ReviewForm } from "../models/index.js";
import { requireRole } from "../permissions.js";
import { assert, validId } from "../errors.js";
import { validateFormDefinition } from "../services/formDefinitions.js";

export const formsRouter = Router();
formsRouter.use((req, res, next) => {
  requireRole(req.user, "hr");
  next();
});

formsRouter.get("/", async (req, res) => {
  const forms = await ReviewForm.find().lean();
  for (const form of forms) {
    form.questions = await FormQuestion.find({ form: form._id }).sort({ position: 1 });
    form.inUse = Boolean(await Review.exists({ form: form._id }));
  }
  res.json({ forms });
});

async function saveQuestions(formId, questions, session) {
  for (let i = 0; i < questions.length; i++) {
    const question = questions[i];

    await FormQuestion.create(
      [
        {
          form: formId,
          prompt: question.prompt.trim(),
          kind: question.kind,
          required: question.required !== false,
          options: question.kind === "dropdown" ? question.options : [],
          position: i + 1,
        },
      ],
      { session },
    );
  }
}

// US-05
formsRouter.post("/", async (req, res) => {
  const { name, questions } = req.body || {};
  let form;

  await mongoose.connection.transaction(async (session) => {
    await validateFormDefinition({
      actor: req.user,
      name,
      questions,
      session,
    });
    [form] = await ReviewForm.create([{ name: name.trim(), createdBy: req.user._id }], { session });
    await saveQuestions(form._id, questions, session);
  });

  res.status(201).json({
    form,
    message: "Review form created successfully.",
  });
});

// US-09
formsRouter.post("/:id", async (req, res) => {
  const { name, questions } = req.body || {};
  const formId = req.params.id;
  assert(validId(formId), 400, "Invalid form ID.");

  let form;

  await mongoose.connection.transaction(async (session) => {
    form = await ReviewForm.findById(formId).session(session);
    assert(form, 404, "Review form not found.");

    await validateFormDefinition({
      actor: req.user,
      name,
      questions,
      existingFormId: formId,
      session,
    });

    form = await ReviewForm.findByIdAndUpdate(
      formId,
      { $set: { name: name.trim() }, $inc: { __v: 1 } },
      { session, new: true, runValidators: true },
    );

    await FormQuestion.deleteMany({ form: formId }, { session });
    await saveQuestions(formId, questions, session);
  });

  res.json({
    form,
    message: "Review form updated successfully.",
  });
});
