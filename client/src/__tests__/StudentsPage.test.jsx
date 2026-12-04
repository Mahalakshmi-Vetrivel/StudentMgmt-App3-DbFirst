// Tests for the StudentsPage component: API success, API error,
// and which buttons a Student vs a Teacher can see.
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as studentService from '../api/studentService';
import { AuthContext } from '../context/AuthContext';
import StudentsPage from '../pages/StudentsPage';
import { httpError } from './testUtils';

// Replace the real service with jest mocks (no HTTP at all).
jest.mock('../api/studentService');

const twoStudents = [
  { id: 1, name: 'Alice', dob: '2005-01-15T00:00:00', email: 'alice@test.com', createdByName: 'Tina' },
  { id: 2, name: 'Bob', dob: '2004-03-02T00:00:00', email: 'bob@test.com', createdByName: 'Tina' }
];

// Renders the page as a logged-in user with the given role.
// We give the page our own AuthContext value instead of a real login.
function renderAs(role) {
  const value = { user: { name: `Test ${role}`, role }, isTeacher: role === 'Teacher', login: jest.fn(), logout: jest.fn() };
  return render(
    <AuthContext.Provider value={value}>
      <StudentsPage />
    </AuthContext.Provider>
  );
}

describe('StudentsPage', () => {
  afterEach(() => jest.clearAllMocks());

  test('shows the students returned by the API (success)', async () => {
    studentService.getStudents.mockResolvedValue(twoStudents);

    renderAs('Teacher');

    // findBy... waits until the element appears (the API call is async).
    expect(await screen.findByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
    expect(screen.getByText('15 Jan 2005')).toBeInTheDocument(); // date formatted
  });

  test('shows the API error message when loading fails', async () => {
    studentService.getStudents.mockRejectedValue(httpError(500, { status: 500, message: 'A database error occurred.' }));

    renderAs('Teacher');

    expect(await screen.findByText('A database error occurred.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  test('TEACHER sees Add, Edit and Delete buttons', async () => {
    studentService.getStudents.mockResolvedValue(twoStudents);

    renderAs('Teacher');
    await screen.findByText('Alice');

    expect(screen.getByRole('button', { name: '+ Add Student' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Edit' })).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: 'Delete' })).toHaveLength(2);
    expect(screen.queryByText(/read-only/)).not.toBeInTheDocument();
  });

  test('STUDENT sees the list but NO Add, Edit or Delete buttons', async () => {
    studentService.getStudents.mockResolvedValue(twoStudents);

    renderAs('Student');
    await screen.findByText('Alice');

    expect(screen.getAllByRole('row')).toHaveLength(3); // header + 2 students: can read
    expect(screen.queryByRole('button', { name: '+ Add Student' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
    expect(screen.getByText(/read-only/)).toBeInTheDocument();
  });

  test('Teacher adds a student through the form', async () => {
    const user = userEvent.setup();
    studentService.getStudents.mockResolvedValueOnce([]).mockResolvedValueOnce([{ ...twoStudents[0], id: 3, name: 'Carol' }]);
    studentService.createStudent.mockResolvedValue({ id: 3 });

    renderAs('Teacher');
    await user.click(await screen.findByRole('button', { name: '+ Add Student' }));
    await user.type(screen.getByLabelText('Name'), 'Carol');
    await user.type(screen.getByLabelText('Date of Birth'), '2006-05-09');
    await user.type(screen.getByLabelText('Email'), 'carol@test.com');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() =>
      expect(studentService.createStudent).toHaveBeenCalledWith({ name: 'Carol', dob: '2006-05-09', email: 'carol@test.com' }));
    expect(await screen.findByText('Student added.')).toBeInTheDocument();
    expect(within(screen.getByRole('table')).getByText('Carol')).toBeInTheDocument();
  });

  test('delete shows the error when the API says 404', async () => {
    const user = userEvent.setup();
    studentService.getStudents.mockResolvedValue(twoStudents);
    studentService.deleteStudent.mockRejectedValue(httpError(404, { status: 404, message: 'Student with id 1 was not found.' }));
    jest.spyOn(window, 'confirm').mockReturnValue(true); // auto-click "OK" on the confirm popup

    renderAs('Teacher');
    await user.click((await screen.findAllByRole('button', { name: 'Delete' }))[0]);

    expect(await screen.findByText('Student with id 1 was not found.')).toBeInTheDocument();
    expect(studentService.deleteStudent).toHaveBeenCalledWith(1);
  });
});
