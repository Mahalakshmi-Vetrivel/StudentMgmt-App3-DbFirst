import axiosClient, { TOKEN_KEY } from './axiosClient';

// Reads the middle part (payload) of a JWT: header.PAYLOAD.signature
// It is Base64URL-encoded JSON, e.g. { "sub":"1", "name":"Tina", "role":"Teacher", "exp":1764... }
export function decodeToken(token) {
  try {
    let base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) base64 += '=';            // add missing padding
    const binary = atob(base64);
    // Convert the bytes to a UTF-8 string so names like "José" decode correctly.
    const json = decodeURIComponent(
      binary.split('').map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')
    );
    return JSON.parse(json);
  } catch {
    return null;                                         // not a valid token
  }
}

// Returns { id, name, email, role } of the logged-in user, or null.
export function getCurrentUser() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  const payload = decodeToken(token);
  // "exp" is in SECONDS since 1970; Date.now() is in milliseconds.
  if (!payload || (payload.exp && payload.exp * 1000 < Date.now())) return null;
  return { id: payload.sub, name: payload.name, email: payload.email, role: payload.role };
}

// POST /api/auth/register
export async function register(user) {
  const response = await axiosClient.post('/auth/register', user);
  return response.data;
}

// POST /api/auth/login -> saves the JWT in localStorage and returns the user.
export async function login(email, password) {
  const response = await axiosClient.post('/auth/login', { email, password });
  localStorage.setItem(TOKEN_KEY, response.data.token);
  return getCurrentUser();
}

// Logout = forget the token (JWTs are not stored on the server).
export function logout() {
  localStorage.removeItem(TOKEN_KEY);
}
