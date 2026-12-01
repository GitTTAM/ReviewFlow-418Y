// Ahmet: US-06 (assign) and US-10 (reassign) / UI-05.
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createAssignment, getAssignments, reassignReview } from "../api.js";
import { AccessDenied, ErrorState } from "../App.jsx";

const emptyChoice = { employeeId: "", managerId: "", formId: "" };

export default function Assignments() {
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [choice, setChoice] = useState(emptyChoice);
  const [newManagers, setNewManagers] = useState({});
  const [message, setMessage] = useState(null);
  const [saveError, setSaveError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      setData(await getAssignments());
      setLoadError(null);
    } catch (e) {
      setData(null);
      setLoadError(e);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (loadError?.status === 403) return <AccessDenied />;

  const activeUsers = data?.users.filter((u) => u.active) || [];
  const employees = activeUsers.filter((u) => ["employee", "manager"].includes(u.role));
  const managers = activeUsers.filter((u) => u.role === "manager");

  async function assign(event) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    setSaveError(null);
    try {
      const result = await createAssignment(choice);
      setMessage(result.message);
      setChoice(emptyChoice);
      await load();
    } catch (e) {
      // Keep the dropdown choices so HR can fix the problem.
      setSaveError(e);
    } finally {
      setBusy(false);
    }
  }

  async function reassign(review) {
    setBusy(true);
    setMessage(null);
    setSaveError(null);
    try {
      const result = await reassignReview(review._id, {
        managerId: newManagers[review._id] || "",
        version: review.version,
      });
      setMessage(result.message);
      setNewManagers({ ...newManagers, [review._id]: "" });
      await load();
    } catch (e) {
      setSaveError(e);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <p className="eyebrow">HR · US-06 / US-10 · UI-05</p>
      <h1>Review assignments.</h1>
      <p className="lead">
        Assign a review to a manager, or move an unfinished review to someone else.
      </p>

      {loadError && <ErrorState error={loadError} retry={load} />}
      {message && (
        <div className="notice success" role="status">
          {message}
        </div>
      )}
      {saveError && <ErrorState error={saveError} />}

      {data && (
        <section className="card">
          <h2>Assign a review</h2>
          <form onSubmit={assign}>
            <div className="field">
              <label htmlFor="assign_employee">Employee</label>
              <select
                id="assign_employee"
                value={choice.employeeId}
                onChange={(e) => setChoice({ ...choice, employeeId: e.target.value })}
              >
                <option value="">Select an employee</option>
                {employees.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="assign_manager">Manager</label>
              <select
                id="assign_manager"
                value={choice.managerId}
                onChange={(e) => setChoice({ ...choice, managerId: e.target.value })}
              >
                <option value="">Select a manager</option>
                {managers.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="assign_form">Review form</label>
              <select
                id="assign_form"
                value={choice.formId}
                onChange={(e) => setChoice({ ...choice, formId: e.target.value })}
              >
                <option value="">Select a form</option>
                {data.forms.map((f) => (
                  <option key={f._id} value={f._id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" disabled={busy}>
              Assign review
            </button>
          </form>
        </section>
      )}

      {data && (
        <section className="card table-wrap">
          <h2>Current reviews</h2>
          <p className="hint">Saved draft answers stay with a review when it is reassigned.</p>
          <table>
            <thead>
              <tr>
                <th scope="col">Employee</th>
                <th scope="col">Manager</th>
                <th scope="col">Form</th>
                <th scope="col">Status</th>
                <th scope="col">Reassign</th>
                <th scope="col">Record</th>
              </tr>
            </thead>
            <tbody>
              {data.reviews.map((review) => {
                const employeeName = review.employee?.name || "Employee unavailable";
                return (
                  <tr key={review._id}>
                    <td>{employeeName}</td>
                    <td>{review.manager?.name || "Manager unavailable"}</td>
                    <td>{review.form?.name || "Form unavailable"}</td>
                    <td>{review.status}</td>
                    <td>
                      {review.status === "Completed" ? (
                        "Completed reviews stay with their manager"
                      ) : (
                        <>
                          <select
                            aria-label={`New manager for ${employeeName}`}
                            value={newManagers[review._id] || ""}
                            onChange={(e) =>
                              setNewManagers({ ...newManagers, [review._id]: e.target.value })
                            }
                          >
                            <option value="">Select a manager</option>
                            {managers.map((u) => (
                              <option key={u._id} value={u._id}>
                                {u.name}
                              </option>
                            ))}
                          </select>{" "}
                          <button
                            className="secondary"
                            disabled={busy}
                            onClick={() => reassign(review)}
                          >
                            Reassign {employeeName}
                          </button>
                        </>
                      )}
                    </td>
                    <td>
                      <Link to={`/reviews/${review._id}`}>Read review</Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
}
