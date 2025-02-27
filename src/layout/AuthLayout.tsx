import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useLogin } from "../store/loginContext";

const AuthLayout = () => {
  const location = useLocation();
  const { isLoggedIn } = useLogin();

  console.log("Auth check: isLoggedIn =", isLoggedIn);

  if (!isLoggedIn) {
    console.log("User not logged in, redirecting to login...");
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
};

export default AuthLayout;
