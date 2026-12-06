import { Link, useNavigate } from "react-router-dom";
import EmployeeForm from "../components/EmployeeForm";
import { createEmployee } from "../api/employeeApi";

export default function AddEmployee() {
  const navigate = useNavigate();

  const handleSubmit = async (data) => {
    await createEmployee(data);

    navigate("/employees", {
      replace: true,
      state: {
        message: "Employee added successfully.",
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
          <div className="eyebrow">WORKSPACE / ADD EMPLOYEE</div>
          <h1>Add employee</h1>
          <p className="subtitle">
            Create a new employee record.
          </p>
        </div>
      </div>

      <EmployeeForm
        onSubmit={handleSubmit}
        submitLabel="Create employee"
      />
    </main>
  );
}