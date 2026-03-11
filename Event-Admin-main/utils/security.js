export const normalizeEmail = (value = "") => value.trim().toLowerCase();

export const normalizeText = (value = "") =>
  value.replace(/\s+/g, " ").trim();

export const normalizeIdentifier = (value = "") =>
  value.replace(/\s+/g, "").trim().toUpperCase();

export const isValidEmail = (email = "") =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const isValidPhone = (phone = "") => /^\d{10}$/.test(phone);

export const isStrongPassword = (password = "") =>
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,64}$/.test(password);

export const sanitizeCoordinatorList = (list = []) =>
  (Array.isArray(list) ? list : [])
    .map((item) => ({
      name: normalizeText(item?.name || ""),
      email: normalizeEmail(item?.email || ""),
      phone: normalizeText(item?.phone || ""),
    }))
    .filter((item) => item.name || item.email || item.phone);

export const sanitizeSubEventList = (list = []) =>
  (Array.isArray(list) ? list : [])
    .map((item) => ({
      evName: normalizeText(item?.evName || ""),
      evDesc: normalizeText(item?.evDesc || ""),
    }))
    .filter((item) => item.evName);
