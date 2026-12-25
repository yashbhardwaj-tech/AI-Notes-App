/** An error with an HTTP status code, e.g. new AppError(404, 'Note not found'). */
export class AppError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}
