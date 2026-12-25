// Same shapes the backend sends back

export type Tag = 'Work' | 'Study' | 'Personal';
export const TAGS: Tag[] = ['Work', 'Study', 'Personal'];

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Note {
  id: number;
  title: string;
  content: string;
  tag: Tag;
  summary: string | null;
  created_at: string;
  updated_at: string;
}

export interface NoteInput {
  title: string;
  content: string;
  tag: Tag;
}

/** What /auth/login and /auth/signup return */
export interface AuthResponse {
  user: User;
  token: string;
}
