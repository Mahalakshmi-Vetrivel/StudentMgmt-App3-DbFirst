import { useState } from 'react';
import { todayInputDate } from '../utils/formatDate';

// Add / Edit form for one student (only rendered for Teachers).
// Props:
//   initial  - { name, dob: 'yyyy-mm-dd', email } to start with
//   title    - heading text
//   onSave   - called with the form values when the user clicks Save
//   onCancel - called when the user clicks Cancel
export default function StudentForm({ initial, title, onSave, onCancel }) {
  // "Controlled" inputs: React state holds the values, each input shows the state.
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);

  // One change handler for all inputs, using the input's "name" attribute.
  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault(); // stop the browser from reloading the page
    setSaving(true);
    try {
      await onSave(form);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form id="student-form" className="student-form" onSubmit={handleSubmit}>
      <h2>{title}</h2>
      <div className="form-grid">
        <div>
          <label htmlFor="student-name">Name</label>
          <input id="student-name" name="name" value={form.name} onChange={handleChange}
                 required minLength={2} maxLength={100} />
        </div>
        <div>
          <label htmlFor="student-dob">Date of Birth</label>
          <input id="student-dob" name="dob" type="date" value={form.dob} onChange={handleChange}
                 required max={todayInputDate()} />
        </div>
        <div>
          <label htmlFor="student-email">Email</label>
          <input id="student-email" name="email" type="email" value={form.email} onChange={handleChange}
                 required maxLength={255} />
        </div>
      </div>
      <div className="form-actions">
        <button id="save-student-btn" className="btn primary" type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </button>
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
