import { useContext } from 'react';
import { AuthContext } from './authContext';

/** Use in any component: const { user, login, logout } = useAuth(); */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
};
