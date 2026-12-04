// Tests for the two Axios interceptor functions (token header + 401 handling).
import { attachToken, handleAuthError, LOGOUT_EVENT } from '../api/axiosClient';
import { httpError, makeFakeToken } from './testUtils';

describe('axiosClient interceptors', () => {
  beforeEach(() => localStorage.clear());

  test('attachToken adds "Authorization: Bearer <token>" when logged in', () => {
    const token = makeFakeToken('Teacher');
    localStorage.setItem('token', token);

    const config = attachToken({ headers: {} });

    expect(config.headers.Authorization).toBe(`Bearer ${token}`);
  });

  test('attachToken adds no header when not logged in', () => {
    const config = attachToken({ headers: {} });

    expect(config.headers.Authorization).toBeUndefined();
  });

  test('a 401 from the students API removes the token and fires the logout event', async () => {
    localStorage.setItem('token', makeFakeToken('Teacher'));
    const listener = jest.fn();
    window.addEventListener(LOGOUT_EVENT, listener);
    const error = httpError(401, { message: 'expired' });
    error.config = { url: '/students' };

    await expect(handleAuthError(error)).rejects.toBe(error); // error still reaches the caller

    expect(localStorage.getItem('token')).toBeNull();
    expect(listener).toHaveBeenCalledTimes(1);
    window.removeEventListener(LOGOUT_EVENT, listener);
  });

  test('a 401 from /auth/login (wrong password) does NOT log out', async () => {
    localStorage.setItem('token', 'existing');
    const error = httpError(401, { message: 'Invalid email or password.' });
    error.config = { url: '/auth/login' };

    await expect(handleAuthError(error)).rejects.toBe(error);

    expect(localStorage.getItem('token')).toBe('existing');
  });
});
