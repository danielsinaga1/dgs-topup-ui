import { Navigate, useLocation } from 'react-router-dom';
import { useLogin } from '../store/loginContext';
import LoginBox from '../component/Admin/login/Login';

export default function Login() {
  const { isLoggedIn } = useLogin();
  const { state } = useLocation();
  const path = state?.from?.pathname;
  return isLoggedIn
    ? <Navigate to={typeof path === 'string' && path.startsWith('/admin/') ? path : '/admin'} replace />
    : <LoginBox />;
}
