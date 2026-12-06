import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  isValidEmail,
  validateImage,
  getErrorMessage,
} from "../utils/validation";
import { getImageUrl } from "../utils/formatters";

export default function EmployeeForm({
  initialData = {},
  onSubmit,
  submitLabel,
}) {
  const [form, setForm] = useState({
    first_name: initialData.first_name || "",
    last_name: initialData.last_name || "",
    email: initialData.email || "",
    position: initialData.position || "",
    department: initialData.department || "",
    salary: initialData.salary ?? "",
    date_of_joining: initialData.date_of_joining?.slice(0, 10) || "",
  });

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [fileError, setFileError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!file) {
      setPreview(getImageUrl(initialData.profile_picture));
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file, initialData.profile_picture]);

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];

    setFileError("");

    if (!selectedFile) {
      setFile(null);
      return;
    }

    const validationError = validateImage(selectedFile);

    if (validationError) {
      setFileError(validationError);
      setFile(null);
      e.target.value = "";
      return;
    }

    setFile(selectedFile);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (fileError) return;

    if (Object.values(form).some((value) => !String(value).trim())) {
      setError("Please complete all required fields.");
      return;
    }

    if (
      form.first_name.trim().length < 2 ||
      form.last_name.trim().length < 2
    ) {
      setError("First and last names must contain at least 2 characters.");
      return;
    }

    if (!isValidEmail(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (
      form.position.trim().length < 2 ||
      form.department.trim().length < 2
    ) {
      setError("Position and department must contain at least 2 characters.");
      return;
    }

    if (!Number.isFinite(Number(form.salary)) || Number(form.salary) <= 0) {
      setError("Salary must be greater than zero.");
      return;
    }

    const data = new FormData();

    Object.entries(form).forEach(([key, value]) => {
      data.append(key, String(value).trim());
    });

    if (file) {
      data.append("profile_picture", file);
    }

    try {
      setLoading(true);
      await onSubmit(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="panel employee-form" onSubmit={handleSubmit} noValidate>
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <section className="form-section">
        <h2>Profile picture</h2>

        <div className="upload-section">
          {preview ? (
            <img
              src={preview}
              alt="Employee profile preview"
              className="upload-preview"
            />
          ) : (
            <div className="upload-placeholder">
              {(form.first_name[0] || "") +
                (form.last_name[0] || "") || "?"}
            </div>
          )}

          <div className="upload-controls">
            <label htmlFor="profile_picture">
              Choose profile picture
            </label>

            <input
              id="profile_picture"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
            />

            <p className="helper-text">
              JPEG, PNG or WebP. Maximum size: 2 MB.
            </p>

            {fileError && (
              <p className="field-error" role="alert">
                {fileError}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="form-section">
        <h2>Personal information</h2>

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="first_name">First name *</label>
            <input
              id="first_name"
              name="first_name"
              value={form.first_name}
              onChange={handleChange}
              maxLength={50}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="last_name">Last name *</label>
            <input
              id="last_name"
              name="last_name"
              value={form.last_name}
              onChange={handleChange}
              maxLength={50}
              required
            />
          </div>

          <div className="form-group full-width">
            <label htmlFor="email">Email address *</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>
        </div>
      </section>

      <section className="form-section">
        <h2>Employment information</h2>

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="position">Position *</label>
            <input
              id="position"
              name="position"
              value={form.position}
              onChange={handleChange}
              maxLength={100}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="department">Department *</label>
            <input
              id="department"
              name="department"
              value={form.department}
              onChange={handleChange}
              maxLength={100}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="salary">Annual salary (CAD) *</label>
            <input
              id="salary"
              name="salary"
              type="number"
              min="0.01"
              step="0.01"
              value={form.salary}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="date_of_joining">Date of joining *</label>
            <input
              id="date_of_joining"
              name="date_of_joining"
              type="date"
              value={form.date_of_joining}
              onChange={handleChange}
              required
            />
          </div>
        </div>
      </section>

      <div className="form-actions">
        <Link to="/employees" className="btn btn-outline">
          Cancel
        </Link>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading || Boolean(fileError)}
        >
          {loading ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}