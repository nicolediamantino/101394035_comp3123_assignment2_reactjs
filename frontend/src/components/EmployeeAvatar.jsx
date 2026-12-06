import { useState } from "react";
import { getImageUrl } from "../utils/formatters";

export default function EmployeeAvatar({ employee, large = false }) {
  const imageUrl = getImageUrl(employee.profile_picture);
  const [failedUrl, setFailedUrl] = useState("");

  const initials = (
    (employee.first_name?.[0] || "") +
    (employee.last_name?.[0] || "")
  ).toUpperCase();

  const className = `employee-avatar ${large ? "avatar-large" : ""}`;

  if (imageUrl && failedUrl !== imageUrl) {
    return (
      <img
        className={className}
        src={imageUrl}
        alt={`${employee.first_name} ${employee.last_name}`}
        onError={() => setFailedUrl(imageUrl)}
      />
    );
  }

  return (
    <div className={className} aria-label="No profile picture">
      {initials || "?"}
    </div>
  );
}