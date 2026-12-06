import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import EmployeeForm from "../components/EmployeeForm";
import {
  getEmployee,
  updateEmployee,
} from "../api/employeeApi";
import { getErrorMessage } from "../utils/validation";

export default function EditEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();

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

  const handleSubmit = async (data) => {
    await updateEmployee(id, data);

    navigate("/employees", {
      replace: true,
      state: {
        message: "Employee updated successfully.",
      },
    });
  };

  return (
    <main className="page-container form-page">
      <Link to="/employees" className="back-link">
        ← Back to employees
      </Link>

      <div className="page-header">
        <div>
          <div className="eyebrow">WORKSPACE / EDIT EMPLOYEE</div>
          <h1>Edit employee</h1>
          <p className="subtitle">
            Update employee information and profile picture.
          </p>
        </div>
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
        <EmployeeForm
          key={employee._id}
          initialData={employee}
          onSubmit={handleSubmit}
          submitLabel="Save changes"
        />
      ) : null}
    </main>
  );
}