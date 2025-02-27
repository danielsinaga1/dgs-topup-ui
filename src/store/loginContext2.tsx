import React, { ReactNode } from "react";
import { useLocalStorage } from "usehooks-ts";

// Define the context type
type TContext = {
  isLogin: boolean;
  toggleLogin: () => void;
};

// Create the context with default values
const LoginContext = React.createContext<TContext>({
  isLogin: false,
  toggleLogin: () => {},
});


interface LoginContextProviderProps {
  children: ReactNode;
}

// Create the provider component
export const LoginContextProvider: React.FC<LoginContextProviderProps> = ({ children }) => {
  const [isLogin, setIsLogin] = useLocalStorage("isLogin", true);

  const toggleLogin = () => {
    setIsLogin((prev) => !prev); // Toggle login state
  };

  const loginValue: TContext = {
    isLogin,
    toggleLogin,
  };

  return (
    <LoginContext.Provider value={loginValue}>
      {children}
    </LoginContext.Provider>
  );
};

export default LoginContext;
