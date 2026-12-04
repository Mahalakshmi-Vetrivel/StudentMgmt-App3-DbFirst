// Tests for authService: login / logout / reading the user from the token.
import axiosClient from '../api/axiosClient';
import * as authService from '../api/authService';
import { httpError, makeFakeToken } from './testUtils';

jest.mock('../api/axiosClient', () => ({
  __esModule: true,
  TOKEN_KEY: 'token',
  default: { post: jest.fn() }
}));

describe('authService', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => jest.clearAllMocks());

  test('login success stores the token and returns the user with role', async () => {
    const token = makeFakeToken('Teacher');
    axiosClient.post.mockResolvedValue({ data: { token, role: 'Teacher' } });

    const user = await authService.login('teacher@test.com', 'Pass@123');

    expect(axiosClient.post).toHaveBeenCalledWith('/auth/login', { email: 'teacher@test.com', password: 'Pass@123' });
    expect(localStorage.getItem('token')).toBe(token);
    expect(user.role).toBe('Teacher');
    expect(user.name).toBe('Test Teacher');
  });

  test('login failure (401) rejects and does NOT store a token', async () => {
    axiosClient.post.mockRejectedValue(httpError(401, { message: 'Invalid email or password.' }));

    await expect(authService.login('x@test.com', 'wrong')).rejects.toBeTruthy();

    expect(localStorage.getItem('token')).toBeNull();
    expect(authService.getCurrentUser()).toBeNull();
  });

  test('an expired token counts as logged out', () => {
    localStorage.setItem('token', makeFakeToken('Teacher', -60)); // expired 1 minute ago

    expect(authService.getCurrentUser()).toBeNull();
  });

  test('logout removes the token', () => {
    localStorage.setItem('token', makeFakeToken('Student'));

    authService.logout();

    expect(localStorage.getItem('token')).toBeNull();
  });
});
