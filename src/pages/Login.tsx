
import LoginBox from '../component/Admin/login/Login';
import classes from '../component/Admin/login/Login.module.scss'

function Login() {
  return (
    <div className={classes.loginPage}>
      <LoginBox />
    </div>
  );
}

export default Login;