// Tasfiah starts here. Write controls deliberately left for US-05/09.
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getForms, apiRequest } from "../api.js";
import { ErrorState } from "../App.jsx";

export default function FormBuilder() {
  const { id } = useParams();
  const [forms, setForms] = useState([]);
  const [error, setError] = useState(null);
  const [name, setName] = useState("");
  const [questions, setQuestions] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [showEditor, setShowEditor] = useState(false);
  const [message, setMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      setForms((await getForms()).forms);
      setError(null);
    } catch (e) {
      setError(e);
    }
  }

  useEffect(() => {
    load();
  }, []);

  // US-05
  function createForm() {
    setName("");
    setQuestions([]);
    setEditingId(null);
    setShowEditor(true);
    setMessage("");
    setSaveError("");
  }

  // US-09
  function editForm(form) {
    if (form.inUse) {
      return;
    }

    setName(form.name);
    setQuestions(
      form.questions.map((question) => ({
        prompt: question.prompt,
        kind: question.kind,
        required: question.required,
        options: [...question.options],
      })),
    );
    setEditingId(form._id);
    setShowEditor(true);
    setMessage("");
    setSaveError("");
  }

  function addQuestion() {
    setQuestions([
      ...questions,
      {
        prompt: "",
        kind: "text",
        required: true,
        options: [],
      },
    ]);
  }
  function updateQuestion(index, field, value) {
    const updated = [...questions];

    updated[index] = {
      ...updated[index],
      [field]: value,
    };

    setQuestions(updated);
  }
  function removeQuestion(index) {
    setQuestions(questions.filter((question, i) => i !== index));
  }

  async function saveForm(event) {
    event.preventDefault();
    setSaveError("");
    setMessage("");
    setSaving(true);

    try {
      let path = "/hr/forms";

      if (editingId) {
        path = `/hr/forms/${editingId}`;
      }

      const result = await apiRequest(path, {
        method: "POST",
        body: { name, questions },
      });

      setMessage(result.message);
      setShowEditor(false);
      await load();
    } catch (e) {
      setSaveError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <p className="eyebrow">HR WORKSPACE · UI-02</p>
      <h1>Review forms.</h1>

      <div className="notice">Create and edit employee review forms.</div>

      {error && <ErrorState error={error} retry={load} />}

      {message && (
        <div className="notice" role="status">
          {message}
        </div>
      )}

      <button type="button" onClick={createForm} disabled={saving} style={{ marginBottom: "20px" }}>
        Create Form
      </button>

      {showEditor && (
        <section className="card">
          <h2>{editingId ? "Edit review form" : "Create review form"}</h2>

          <form onSubmit={saveForm}>
            <fieldset disabled={saving}>
              <label>
                Form name
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
              </label>

              {questions.map((question, index) => (
                <section className="card" key={index}>
                  <h3>Question {index + 1}</h3>

                  <label>
                    Question text
                    <input
                      type="text"
                      value={question.prompt}
                      onChange={(e) => updateQuestion(index, "prompt", e.target.value)}
                    />
                  </label>

                  <label>
                    Question type
                    <select
                      value={question.kind}
                      onChange={(e) => updateQuestion(index, "kind", e.target.value)}
                    >
                      <option value="text">Text</option>
                      <option value="dropdown">Dropdown</option>
                    </select>
                  </label>

                  {question.kind === "dropdown" && (
                    <label>
                      Dropdown options (one per line)
                      <textarea
                        value={question.options.join("\n")}
                        onChange={(e) =>
                          updateQuestion(index, "options", e.target.value.split("\n"))
                        }
                      />
                    </label>
                  )}

                  <label>
                    <input
                      type="checkbox"
                      checked={question.required}
                      onChange={(e) => updateQuestion(index, "required", e.target.checked)}
                    />
                    Required question
                  </label>

                  <button type="button" onClick={() => removeQuestion(index)}>
                    Remove question
                  </button>
                </section>
              ))}

              <div style={{ display: "flex", gap: "16px", marginTop: "16px", flexWrap: "wrap" }}>
                <button type="button" onClick={addQuestion}>
                  Add question
                </button>

                <button type="submit">{saving ? "Saving..." : "Save form"}</button>

                <button type="button" onClick={() => setShowEditor(false)}>
                  Cancel
                </button>
              </div>

              {saveError && (
                <div className="notice" role="alert" style={{ marginTop: "16px" }}>
                  {saveError}
                </div>
              )}
            </fieldset>
          </form>
        </section>
      )}

      {forms.map((form) => (
        <section className="card" key={form._id}>
          <h2>{form.name}</h2>
          <p>
            {form.inUse
              ? "In use — definition must stay protected."
              : "Unused — available for editing."}
          </p>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Link to={`/hr/forms/${form._id}`}>Inspect form</Link>

            <button type="button" disabled={form.inUse || saving} onClick={() => editForm(form)}>
              Edit Form
            </button>
          </div>

          {id === form._id &&
            form.questions.map((question) => (
              <p key={question._id}>
                {question.prompt} · {question.kind} · {question.options.join(", ")}
              </p>
            ))}
        </section>
      ))}
    </>
  );
}
