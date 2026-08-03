/**
 * AppError — a custom error class for our application.
 *
 * WHY? Standard JavaScript errors only carry a message. But HTTP APIs
 * also need a status code (like 404 = not found, 401 = unauthorized).
 * This class bundles both together so a service can throw ONE thing
 * and the global error handler knows exactly what to send back.
 *
 * HOW TO USE (in a service):
 *   throw new AppError(404, 'Cart item not found.');
 *
 * The global error handler in index.ts catches it automatically.
 */
export class AppError extends Error {
  public statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
    // Maintains proper stack trace in Node.js
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
