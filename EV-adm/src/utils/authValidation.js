export const validateEmail = (value = "") =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim().toLowerCase());

export const validatePassword = (value = "") =>
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,64}$/.test(value);
