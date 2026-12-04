// Tests for the LoginPage component: successful login and failed login.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import LoginPage from '../pages/LoginPage';
import { httpError } from './testUtils';

// MemoryRouter = a router that lives in memory (no real browser URL), perfect for tests.
function renderLogin(login) {
  return render(
    <AuthContext.Provider value={{ user: null, isTeacher: false, login, logout: jest.fn() }}>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/students" element={<h1>Students page</h1>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

async function fillAndSubmit(user) {
  await user.type(screen.getByLabelText('Email'), 'teacher@test.com');
  await user.type(screen.getByLabelText('Password'), 'Pass@123');
  await user.click(screen.getByRole('button', { name: 'Login' }));
}

describe('LoginPage', () => {
  test('successful login goes to the students page', async () => {
    const user = userEvent.setup();
    const login = jest.fn().mockResolvedValue({ name: 'Tina', role: 'Teacher' });

    renderLogin(login);
    await fillAndSubmit(user);

    expect(login).toHaveBeenCalledWith('teacher@test.com', 'Pass@123');
    expect(await screen.findByText('Students page')).toBeInTheDocument();
  });

  test('failed login shows the API error and stays on the page', async () => {
    const user = userEvent.setup();
    const login = jest.fn().mockRejectedValue(httpError(401, { status: 401, message: 'Invalid email or password.' }));

    renderLogin(login);
    await fillAndSubmit(user);

    expect(await screen.findByText('Invalid email or password.')).toBeInTheDocument();
    expect(screen.queryByText('Students page')).not.toBeInTheDocument();
  });
});
