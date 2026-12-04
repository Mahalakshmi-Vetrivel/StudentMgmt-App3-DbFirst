import { useCallback, useEffect, useState } from 'react';
import * as studentService from '../api/studentService';
import StudentForm from '../components/StudentForm';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/apiError';
import { formatDate, toInputDate } from '../utils/formatDate';

const EMPTY_STUDENT = { name: '', dob: '', email: '' };

// The students page.
//  - every logged-in user sees the list
//  - only a Teacher (isTeacher) sees Add / Edit / Delete
//  - the API ALSO checks the role, so hiding buttons is for convenience, not security.
export default function StudentsPage() {
  const { isTeacher } = useAuth();

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  // null = form hidden; { id: null, ... } = adding; { id: 5, ... } = editing student 5
  const [editing, setEditing] = useState(null);

  // useCallback keeps the same function between renders (needed because useEffect depends on it).
  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      setStudents(await studentService.getStudents());
      setError('');
    } catch (err) {
      setStudents([]);
      setError(getErrorMessage(err, 'Could not load students.'));
    } finally {
      setLoading(false);
    }
  }, []);

  // Load the list once when the page opens.
  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const showError = (err, fallback) => {
    setSuccess('');
    setError(getErrorMessage(err, fallback));
  };

  // Opens the Add/Edit form and clears old messages ("Student added." etc.).
  const openForm = (student) => {
    setSuccess('');
    setError('');
    setEditing(student);
  };

  const handleSave = async (form) => {
    const isNew = editing.id === null;
    try {
      if (isNew) await studentService.createStudent(form);
      else await studentService.updateStudent(editing.id, form);
      setEditing(null);
      setError('');
      setSuccess(isNew ? 'Student added.' : 'Student updated.');
      await loadStudents(); // refresh the table
    } catch (err) {
      showError(err, 'Could not save the student.');
    }
  };

  const handleDelete = async (student) => {
    if (!window.confirm(`Delete ${student.name}?`)) return;
    try {
      await studentService.deleteStudent(student.id);
      setError('');
      setSuccess('Student deleted.');
      await loadStudents();
    } catch (err) {
      showError(err, 'Could not delete the student.');
    }
  };

  return (
    <section className="card">
      <div className="toolbar">
        <h1>Students</h1>
        {/* ROLE-BASED UI: only rendered for a Teacher */}
        {isTeacher && (
          <button id="add-student-btn" className="btn primary" onClick={() => openForm({ id: null, ...EMPTY_STUDENT })}>
            + Add Student
          </button>
        )}
      </div>

      {!isTeacher && (
        <p className="role-note" id="readonly-note">You are logged in as a Student, so this list is read-only.</p>
      )}

      {error && <div className="alert error" id="students-error">{error}</div>}
      {success && <div className="alert success" id="students-success">{success}</div>}

      {isTeacher && editing && (
        <StudentForm
          key={editing.id ?? 'new'} // new key = fresh form state when switching between students
          initial={{ name: editing.name, dob: editing.dob, email: editing.email }}
          title={editing.id === null ? 'Add student' : `Edit student #${editing.id}`}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
      )}

      {loading && <p className="muted">Loading…</p>}
      {!loading && students.length === 0 && !error && <p className="muted">No students yet.</p>}

      {students.length > 0 && (
        <div className="table-wrap">
          <table id="students-table">
            <thead>
              <tr>
                <th>#</th><th>Name</th><th>Date of Birth</th><th>Email</th><th>Created By</th>
                {isTeacher && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id}>
                  <td>{s.id}</td>
                  <td className="student-name">{s.name}</td>
                  <td>{formatDate(s.dob)}</td>
                  <td>{s.email}</td>
                  <td>{s.createdByName}</td>
                  {isTeacher && (
                    <td className="actions">
                      <button className="btn small edit-btn"
                              onClick={() => openForm({ id: s.id, name: s.name, dob: toInputDate(s.dob), email: s.email })}>
                        Edit
                      </button>
                      <button className="btn small danger delete-btn" onClick={() => handleDelete(s)}>
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
