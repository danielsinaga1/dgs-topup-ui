import React, { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import Login from "../pages/Login";
import LoginContext from "../store/loginContext2";


// interface Props {
//   isAuthenticated: boolean;
//   authenticationPath: string;
//   outlet: JSX.Element;
// }

interface ProtectedRouteProps {
  children: React.ReactNode;
}


const ProtectedRoute: React.FC<ProtectedRouteProps>= ({children}) => {
  const { isLogin } = useContext(LoginContext);
  
  if(!isLogin){
    return <Navigate to="/login"></Navigate>
} else {
    return children;
}
  
};

export default ProtectedRoute;  