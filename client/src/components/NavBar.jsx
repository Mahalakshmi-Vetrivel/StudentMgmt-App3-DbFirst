import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Top bar: shows the user's name + role and the Logout link when logged in.
export default function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = (event) => {
    event.preventDefault();
    logout();              // delete the token
    navigate('/login');    // back to the login page
  };

  return (
    <header className="topbar">
      <Link className="brand" to="/students">Student Management</Link>
      <nav>
        {user ? (
          <>
            <span className="user">
              {user.name} <span className="badge">{user.role}</span>
            </span>
            <Link to="/students">Students</Link>
            <a href="/login" id="logout-link" onClick={handleLogout}>Logout</a>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>
    </header>
  );
}
