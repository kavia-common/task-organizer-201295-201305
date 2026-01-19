/**
 * Coerce a query parameter into integer if possible.
 * @param {any} value
 * @param {number|undefined} defaultValue
 * @returns {number|undefined}
 */
function toInt(value, defaultValue) {
  if (value === undefined || value === null || value === '') return defaultValue;
  const n = Number(value);
  if (Number.isNaN(n)) return defaultValue;
  return Math.trunc(n);
}

/**
 * Coerce to ISO string (or null) for due dates.
 * Allows YYYY-MM-DD or full ISO strings.
 * @param {any} value
 * @returns {string|null}
 */
function normalizeDueDate(value) {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string') return null;
  // Store as-is; frontend typically sends ISO. Minimal validation here.
  return value;
}

/**
 * Standard JSON error response.
 * @param {import('express').Response} res
 * @param {number} status
 * @param {string} message
 * @param {any} [details]
 */
function jsonError(res, status, message, details) {
  return res.status(status).json({
    status: 'error',
    message,
    details,
  });
}

module.exports = {
  toInt,
  normalizeDueDate,
  jsonError,
};
