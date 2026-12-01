// Lucille: employee list + private PDF handlers live together here.
import { Router } from "express";
import { Review, SignedPDF } from "../models/index.js";
import { employeeResultFilter, requirePDFRead, requireRole } from "../permissions.js";
import { getReviewForUser } from "../services/reviewQueries.js";
import { AppError, assert } from "../errors.js";
import { readFile } from "node:fs/promises";
import { validatePDFUpload } from "../services/pdfs.js";

export const employeeRouter = Router(),
  pdfRouter = Router();
employeeRouter.get("/results", async (req, res) => {
  const reviews = await Review.find(employeeResultFilter(req.user))
    .sort({ completedAt: -1 })
    .populate("form", "name")
    .populate("completedBy", "name");
  const reviewsWithPdf = await SignedPDF.find({
    review: { $in: reviews.map((r) => r._id) },
  }).distinct("review");
  const pdfIds = reviewsWithPdf.map((id) => String(id));
  res.json({
    reviews: reviews.map((r) => ({ ...r.toJSON(), hasPdf: pdfIds.includes(String(r._id)) })),
  });
});
pdfRouter.get("/:id/pdf", async (req, res) => {
  const review = await getReviewForUser(req.user, req.params.id);
  requirePDFRead(req.user, review);
  const pdf = await SignedPDF.findOne({ review: review._id }).select("+data");
  assert(pdf, 404, "No signed PDF attached.");
  let bytes = pdf.data;
  if (!bytes && pdf.storagePath) {
    bytes = await readFile(pdf.storagePath).catch(() => null);
  }
  assert(bytes, 404, "The PDF file is missing.");
  const safeName = pdf.originalName.replace(/[^\w.\- ]/g, "_");
  res.set("Content-Type", "application/pdf");
  res.set("Content-Disposition", `inline; filename="${safeName}"`);
  res.set("Cache-Control", "no-store");
  res.send(bytes);
});

pdfRouter.post("/:id/pdf", async (req, res) => {
  requireRole(req.user, "hr");
  const review = await getReviewForUser(req.user, req.params.id);
  const { filename, data } = req.body;
  assert(typeof data === "string" && data.length > 0, 400, "Choose a valid PDF file.");
  const buffer = Buffer.from(data, "base64");
  await validatePDFUpload({ actor: req.user, review, filename, buffer });
  try {
    await SignedPDF.create({
      review: review._id,
      originalName: filename,
      data: buffer,
      uploadedBy: req.user._id,
    });
  } catch (error) {
    if (error.code === 11000) throw new AppError(409, "This review already has a signed PDF.");
    throw error;
  }
  res.status(201).json({ message: "PDF uploaded." });
});
