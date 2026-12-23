export class HttpError extends Error {
  constructor(status, message, errors = {}) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}
export function requiredRecord(row) {
  if (!row || !row.id) throw new HttpError(404, "Page not found.");
  return row;
}
