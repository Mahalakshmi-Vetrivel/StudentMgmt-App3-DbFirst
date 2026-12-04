// Turns an Axios error into ONE readable sentence for the user.
// The API always answers errors as { status, message, errors }.
export function getErrorMessage(error, fallback = 'Something went wrong.') {
  const data = error?.response?.data;
  if (!data || !data.message) {
    // No response at all = the API is not running / not reachable.
    return error?.response ? fallback : 'Cannot reach the server. Is the API running?';
  }
  let text = data.message;
  // Add the field validation messages, e.g. "Email is not a valid email address."
  if (data.errors) {
    const details = Object.values(data.errors).flat();
    if (details.length) text += ' ' + details.join(' ');
  }
  return text;
}
