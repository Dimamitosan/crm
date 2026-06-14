export function normalizePhone(phone) {
  return String(phone || "").trim();
}

export function isValidPhone(phone) {
  const normalized = normalizePhone(phone);

  if (!normalized) {
    return true;
  }

  const digits = normalized.replace(/\D/g, "");

  if (digits.length < 10 || digits.length > 15) {
    return false;
  }

  return /^[\d+\-()\s]+$/.test(normalized);
}