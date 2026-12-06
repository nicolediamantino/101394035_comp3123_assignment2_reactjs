import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="navbar">
      <div className="navbar-container">
        <Link
          className="brand"
          to={isAuthenticated ? "/employees" : "/login"}
        >
          <span className="brand-icon">E</span>
          EmployeeHub
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {isAuthenticated ? (
            <>
              <NavLink to="/employees" end>
                Employees
              </NavLink>

              <NavLink to="/employees/add">
                Add Employee
              </NavLink>

              <button
                className="btn btn-outline"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>

              <Link to="/signup" className="btn btn-primary">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}