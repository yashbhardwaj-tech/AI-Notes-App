import { apiRequest } from './client';
import type { AuthResponse, User } from '../types';

export const signupRequest = (name: string, email: string, password: string) =>
  apiRequest<AuthResponse>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });

export const loginRequest = (email: string, password: string) =>
  apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

/** A new demo account with sample notes, already logged in. */
export const demoRequest = () => apiRequest<AuthResponse>('/auth/demo', { method: 'POST' });

/** Who is logged in? Used after a page refresh. */
export const meRequest = () => apiRequest<{ user: User }>('/auth/me');
