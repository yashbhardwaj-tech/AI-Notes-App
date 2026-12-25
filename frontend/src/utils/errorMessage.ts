/** Turns any caught error into text we can show the user. */
export const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong';
