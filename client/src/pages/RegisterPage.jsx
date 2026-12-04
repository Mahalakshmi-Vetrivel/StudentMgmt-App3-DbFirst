import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as authService from '../api/authService';
import { getErrorMessage } from '../utils/apiError';
import { todayInputDate } from '../utils/formatDate';

const EMPTY_FORM = { name: '', dob: '', designation: 'Student', email: '', password: '' };

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      // <input type="date"> already gives "yyyy-mm-dd", exactly what the API expects.
      await authService.register(form);
      navigate('/login', { state: { registered: true } });
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card narrow">
      <h1>Register</h1>

      {error && <div className="alert error" id="register-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <label htmlFor="reg-name">Name</label>
        <input id="reg-name" name="name" value={form.name} onChange={handleChange} required minLength={2} maxLength={100} />

        <label htmlFor="reg-dob">Date of Birth</label>
        <input id="reg-dob" name="dob" type="date" value={form.dob} onChange={handleChange} required max={todayInputDate()} />

        <label htmlFor="reg-designation">Designation</label>
        <select id="reg-designation" name="designation" value={form.designation} onChange={handleChange}>
          <option value="Student">Student</option>
          <option value="Teacher">Teacher</option>
        </select>

        <label htmlFor="reg-email">Email (used to log in)</label>
        <input id="reg-email" name="email" type="email" value={form.email} onChange={handleChange} required />

        <label htmlFor="reg-password">Password</label>
        <input id="reg-password" name="password" type="password" value={form.password} onChange={handleChange}
               required minLength={6} />

        <button id="register-btn" className="btn primary" type="submit" disabled={busy}>
          {busy ? 'Registering…' : 'Register'}
        </button>
      </form>

      <p className="muted">Already registered? <Link to="/login">Login here</Link></p>
    </section>
  );
}
