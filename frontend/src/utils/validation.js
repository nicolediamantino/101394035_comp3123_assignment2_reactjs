export const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const isValidPassword = (password) => {
  return (
    password.length >= 6 &&
    password.length <= 72 &&
    new TextEncoder().encode(password).length <= 72
  );
};

export const validateImage = (file) => {
  if (!file) return "";

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (!allowedTypes.includes(file.type)) {
    return "Only JPEG, PNG and WebP images are allowed.";
  }

  if (file.size > 2 * 1024 * 1024) {
    return "The image must be smaller than 2 MB.";
  }

  return "";
};

export const getErrorMessage = (error) => {
  const data = error.response?.data;

  if (Array.isArray(data?.errors)) {
    return data.errors.map((item) => item.msg).join(" ");
  }

  return (
    data?.message ||
    "Something went wrong. Please try again."
  );
};