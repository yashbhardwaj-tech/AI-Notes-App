const API_URL = import.meta.env.VITE_API_URL;
const TOKEN_KEY = 'token';

/** Saves the JWT in the browser so the user stays logged in after refresh. */
export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** An error from our backend, with its status code (401, 404...). */
export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Every backend call goes through here: adds the token, reads JSON, handles errors. */
export const apiRequest = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
  const token = tokenStorage.get();

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (response.status === 204) return undefined as T; // DELETE sends no body

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) tokenStorage.clear(); // token expired or invalid
    throw new ApiError(response.status, data.message ?? 'Something went wrong');
  }
  return data as T;
};