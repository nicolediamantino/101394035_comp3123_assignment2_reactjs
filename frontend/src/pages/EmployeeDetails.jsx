import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getEmployee } from "../api/employeeApi";
import EmployeeAvatar from "../components/EmployeeAvatar";
import { formatDate, formatSalary } from "../utils/formatters";
import { getErrorMessage } from "../utils/validation";

export default function EmployeeDetails() {
  const { id } = useParams();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadEmployee = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await getEmployee(id);

        if (active) {
          setEmployee(response.data);
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadEmployee();

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <main className="page-container form-page">
      <Link to="/employees" className="back-link">
        ← Back to employees
      </Link>

      <div className="page-header">
        <div>
          <div className="eyebrow">WORKSPACE / EMPLOYEE DETAILS</div>
          <h1>Employee details</h1>
          <p className="subtitle">
            View personal and employment information.
          </p>
        </div>

        {!loading && !error && employee && (
          <Link
            to={`/employees/${id}/edit`}
            className="btn btn-primary"
          >
            Edit employee
          </Link>
        )}
      </div>

      {loading ? (
        <div className="panel empty-state" role="status">
          Loading employee...
        </div>
      ) : error ? (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      ) : employee ? (
        <div className="panel details-panel">
          <div className="profile-header">
            <EmployeeAvatar employee={employee} large />

            <div>
              <h2>
                {employee.first_name} {employee.last_name}
              </h2>

              <p>{employee.position}</p>

              <span className="department-tag">
                {employee.department}
              </span>
            </div>
          </div>

          <section className="details-section">
            <h2>Personal information</h2>

            <div className="details-grid">
              <Detail label="First name" value={employee.first_name} />
              <Detail label="Last name" value={employee.last_name} />
              <Detail label="Email address" value={employee.email} />
              <Detail label="Employee ID" value={employee._id} />
            </div>
          </section>

          <section className="details-section">
            <h2>Employment information</h2>

            <div className="details-grid">
              <Detail label="Position" value={employee.position} />
              <Detail label="Department" value={employee.department} />
              <Detail
                label="Annual salary"
                value={formatSalary(employee.salary)}
              />
              <Detail
                label="Date of joining"
                value={formatDate(employee.date_of_joining)}
              />
            </div>
          </section>

          <section className="details-section">
            <h2>Record information</h2>

            <div className="details-grid">
              <Detail
                label="Created on"
                value={formatDate(employee.created_at)}
              />
              <Detail
                label="Last updated"
                value={formatDate(employee.updated_at)}
              />
            </div>
          </section>
        </div>
      ) : null}
    </main>
  );
}

function Detail({ label, value }) {
  return (
    <div className="detail-item">
      <span>{label}</span>
      <strong>{value || "—"}</strong>
    </div>
  );
}