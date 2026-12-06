import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  getEmployees,
  searchEmployees,
  deleteEmployee,
} from "../api/employeeApi";
import EmployeeAvatar from "../components/EmployeeAvatar";
import { formatSalary, formatDate } from "../utils/formatters";
import { getErrorMessage } from "../utils/validation";

export default function EmployeeList() {
  const location = useLocation();

  const [employees, setEmployees] = useState([]);
  const [department, setDepartment] = useState("");
  const [position, setPosition] = useState("");
  const [activeFilters, setActiveFilters] = useState({});
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(
    location.state?.message || ""
  );

  const loadEmployees = async (filters = {}) => {
    setLoading(true);
    setError("");

    try {
      const response = Object.keys(filters).length
        ? await searchEmployees(filters)
        : await getEmployees();

      setEmployees(response.data);
      setActiveFilters(filters);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setSuccess("");

    const filters = {};

    if (department.trim()) {
      filters.department = department.trim();
    }

    if (position.trim()) {
      filters.position = position.trim();
    }

    loadEmployees(filters);
  };

  const handleClear = () => {
    setDepartment("");
    setPosition("");
    setSuccess("");
    loadEmployees();
  };

  const handleDelete = async (employee) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${employee.first_name} ${employee.last_name}? This action cannot be undone.`
    );

    if (!confirmed) return;

    setDeleting(employee._id);
    setError("");
    setSuccess("");

    try {
      await deleteEmployee(employee._id);

      setEmployees((previous) =>
        previous.filter((item) => item._id !== employee._id)
      );

      setSuccess("Employee deleted successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeleting(null);
    }
  };

  const isSearching = Object.keys(activeFilters).length > 0;

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <div className="eyebrow">WORKSPACE / EMPLOYEES</div>
          <h1>Employees</h1>
          <p className="subtitle">
            Manage and organize your employee records.
          </p>
        </div>

        <Link to="/employees/add" className="btn btn-primary">
          + Add Employee
        </Link>
      </div>

      {success && (
        <div className="alert alert-success" role="status">
          {success}
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">
            {isSearching ? "Matching employees" : "Total employees"}
          </span>
          <strong>{employees.length}</strong>
        </div>

        <div className="stat-card">
          <span className="stat-label">
            {isSearching ? "Matching departments" : "Departments"}
          </span>
          <strong>
            {new Set(employees.map((e) => e.department)).size}
          </strong>
        </div>

        <div className="stat-card">
          <span className="stat-label">
            {isSearching ? "Matching positions" : "Positions"}
          </span>
          <strong>
            {new Set(employees.map((e) => e.position)).size}
          </strong>
        </div>
      </div>

      <section className="panel search-panel">
        <h2>Search employees</h2>

        <form className="search-form" onSubmit={handleSearch}>
          <div className="form-group">
            <label htmlFor="searchDepartment">Department</label>
            <input
              id="searchDepartment"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="e.g. Engineering"
              maxLength={100}
            />
          </div>

          <div className="form-group">
            <label htmlFor="searchPosition">Position</label>
            <input
              id="searchPosition"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              placeholder="e.g. Developer"
              maxLength={100}
            />
          </div>

          <div className="search-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || deleting !== null}
            >
              Search
            </button>

            <button
              type="button"
              className="btn btn-outline"
              onClick={handleClear}
              disabled={loading || deleting !== null}
            >
              Clear
            </button>
          </div>
        </form>
      </section>

      <section className="panel employee-panel">
        <div className="panel-header">
          <h2>
            {isSearching ? "Search results" : "All employees"}
          </h2>

          <span className="record-count">
            {employees.length} records
          </span>
        </div>

        {loading ? (
          <div className="empty-state" role="status">
            Loading employees...
          </div>
        ) : error && employees.length === 0 ? (
          <div className="empty-state">
            <h3>Unable to load employees</h3>
            <button
              className="btn btn-outline"
              onClick={() => loadEmployees(activeFilters)}
            >
              Try again
            </button>
          </div>
        ) : employees.length === 0 ? (
          <div className="empty-state">
            <h3>
              {isSearching
                ? "No matching employees"
                : "No employees yet"}
            </h3>

            <p>
              {isSearching
                ? "Try changing your search filters."
                : "Add your first employee to get started."}
            </p>

            {isSearching ? (
              <button
                className="btn btn-outline"
                onClick={handleClear}
              >
                Clear search
              </button>
            ) : (
              <Link
                to="/employees/add"
                className="btn btn-primary"
              >
                Add Employee
              </Link>
            )}
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="employee-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Position</th>
                  <th>Department</th>
                  <th>Salary</th>
                  <th>Date joined</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {employees.map((employee) => (
                  <tr key={employee._id}>
                    <td>
                      <div className="employee-name-cell">
                        <EmployeeAvatar employee={employee} />

                        <div>
                          <strong>
                            {employee.first_name} {employee.last_name}
                          </strong>
                          <span className="employee-email">
                            {employee.email}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>{employee.position}</td>

                    <td>
                      <span className="department-tag">
                        {employee.department}
                      </span>
                    </td>

                    <td>{formatSalary(employee.salary)}</td>

                    <td>{formatDate(employee.date_of_joining)}</td>

                    <td>
                      <div className="table-actions">
                        <Link
                          className="action-link"
                          to={`/employees/${employee._id}`}
                        >
                          View
                        </Link>

                        <Link
                          className="action-link"
                          to={`/employees/${employee._id}/edit`}
                        >
                          Edit
                        </Link>

                        <button
                          className="action-link action-danger"
                          onClick={() => handleDelete(employee)}
                          disabled={deleting !== null}
                        >
                          {deleting === employee._id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}