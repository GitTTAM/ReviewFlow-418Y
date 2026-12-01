import React, { useState } from "react";
import { apiRequest } from "../api.js";

function readAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.readAsDataURL(file);
  });
}

export default function PdfSection({ reviewId, hasPdf, canUpload, onUploaded }) {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function upload(e) {
    e.preventDefault();
    setMessage("");
    setError("");
    if (!file) {
      setError("Choose a PDF file first.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Choose a PDF smaller than 10 MB.");
      return;
    }
    setBusy(true);
    try {
      const data = await readAsBase64(file);
      await apiRequest(`/reviews/${reviewId}/pdf`, {
        method: "POST",
        body: { filename: file.name, data },
      });
      setMessage("PDF uploaded.");
      setFile(null);
      onUploaded();
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  return (
    <section className="card">
      <h2>Signed PDF</h2>
      {hasPdf ? (
        <a
          className="button"
          href={`/api/reviews/${reviewId}/pdf`}
          target="_blank"
          rel="noreferrer"
        >
          Open signed PDF
        </a>
      ) : (
        <p>No signed PDF attached. The completed review above is available now.</p>
      )}
      {canUpload && !hasPdf && (
        <form onSubmit={upload}>
          <label htmlFor="pdf-file">Upload a signed PDF</label>
          <input
            id="pdf-file"
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) => setFile(e.target.files[0] || null)}
          />
          <button className="button" type="submit" disabled={busy}>
            {busy ? "Uploading…" : "Upload PDF"}
          </button>
        </form>
      )}
      {error && (
        <div className="notice" role="alert">
          {error}
        </div>
      )}
      {message && (
        <div className="notice success" role="status">
          {message}
        </div>
      )}
    </section>
  );
}
