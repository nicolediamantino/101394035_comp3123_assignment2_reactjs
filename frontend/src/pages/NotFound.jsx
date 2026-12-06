import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NotFound() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="not-found">
      <h1>404</h1>
      <h2>Page not found</h2>

      <p>The page you are looking for does not exist.</p>

      <Link
        className="btn btn-primary"
        to={isAuthenticated ? "/employees" : "/login"}
      >
        Return to home
      </Link>
    </div>
  );
}