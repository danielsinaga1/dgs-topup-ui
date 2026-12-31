import { useLogin } from "../store/loginContext";
import { Navigate, Outlet, useLocation } from "react-router-dom";

const AuthLayout = () => {
  const location = useLocation();
  const { isLoggedIn, checking } = useLogin();
  if (checking) return <p role="status" style={{padding:32,color:'white'}}>Memeriksa sesi…</p>;

  if (!isLoggedIn) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return <Outlet />;
};

export default AuthLayout;
