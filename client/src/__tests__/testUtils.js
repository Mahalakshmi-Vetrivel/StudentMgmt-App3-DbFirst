// Builds a FAKE JWT for tests: "header.payload.signature".
// Only the payload matters to the frontend (it never checks the signature - the API does).
// role: 'Teacher' or 'Student'. expiresInSeconds can be negative to make an expired token.
export function makeFakeToken(role, expiresInSeconds = 3600) {
  const base64Url = (obj) =>
    btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const payload = {
    sub: '1',
    name: `Test ${role}`,
    email: `${role.toLowerCase()}@test.com`,
    role,
    exp: Math.floor(Date.now() / 1000) + expiresInSeconds
  };
  return `${base64Url({ alg: 'HS256', typ: 'JWT' })}.${base64Url(payload)}.fake-signature`;
}

// Creates an error shaped like the one Axios throws for an HTTP error response.
export function httpError(status, data) {
  const error = new Error(`Request failed with status code ${status}`);
  error.response = { status, data };
  return error;
}
