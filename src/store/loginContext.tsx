import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authService, User } from '../api/authService';

interface LoginContextType {
  isLoggedIn: boolean;
  checking: boolean;
  setupAvailable: boolean;
  unavailable: boolean;
  login: (username: string, password: string, remember?: boolean, setupKey?: string) => Promise<void>;
  logout: () => Promise<void>;
  user: User | null;
}

const LoginContext = createContext<LoginContextType | undefined>(undefined);

export const useLogin = () => {
  const context = useContext(LoginContext);
  if (!context) throw new Error('useLogin must be used within a LoginProvider');
  return context;
};

export function LoginProvider({children}: {children: ReactNode}) {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [setupAvailable, setSetup] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let active = true;
    const clear = () => setUser(null);
    window.addEventListener('dgs:session-ended', clear);
    authService.me().then(state => {
      if (!active) return;
      setUser(state.user);
      setSetup(state.setupAvailable);
    }).catch(() => {
      if (active) setUnavailable(true);
    }).finally(() => {
      if (active) setChecking(false);
    });
    return () => {
      active = false;
      window.removeEventListener('dgs:session-ended', clear);
    };
  }, []);

  const login: LoginContextType['login'] = async (...args) => {
    setUser(await authService.login(...args));
    setSetup(false);
    setUnavailable(false);
  };

  async function logout() {
    await authService.logout();
    setUser(null);
  }

  return <LoginContext.Provider value={{ isLoggedIn: !!user, user, checking, setupAvailable, unavailable, login, logout }}>
    {children}
  </LoginContext.Provider>;
}

export default LoginContext;
