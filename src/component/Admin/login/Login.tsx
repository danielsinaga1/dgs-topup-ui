import React, { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faEye, 
  faEyeSlash, 
  faUser, 
  faLock, 
  faGamepad,
  faShieldAlt,
  faRocket
} from '@fortawesome/free-solid-svg-icons';
import logoShop from '../../../assets/img/mg-store.png';
import classes from './Login.module.scss';
import { useLogin } from '../../../store/loginContext';

interface LoginFormData {
  username: string;
  password: string;
  rememberMe: boolean;
}

const LoginBox: React.FC = () => {
  const { login } = useLogin();
  const { t } = useTranslation();
  const navigate = useNavigate();
  // const langCtx = useContext(langContextObj);

  const [formData, setFormData] = useState<LoginFormData>({
    username: '',
    password: '',
    rememberMe: false
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Form handlers
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  }, [errors]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.username.trim()) {
      newErrors.username = t('usernameRequired', 'Username is required');
    } else if (formData.username.length < 3) {
      newErrors.username = t('usernameTooShort', 'Username must be at least 3 characters');
    }

    if (!formData.password) {
      newErrors.password = t('passwordRequired', 'Password is required');
    } else if (formData.password.length < 6) {
      newErrors.password = t('passwordTooShort', 'Password must be at least 6 characters');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    
    try {
      // Simulate API call
      // await new Promise(resolve => setTimeout(resolve, 2000));
            await login(formData.username, formData.password);

      // Handle successful login
      console.log('Login data:', formData);
      navigate('/admin');

    } catch (error) {
      console.error('Login error:', error);
      setErrors({ general: t('loginFailed', 'Login failed. Please try again.') });
    } finally {
      setIsLoading(false);
    }
  }, [formData, navigate, t]);

 

  return (
    <div className={classes.container}>
      {/* Background Elements */}
      <div className={classes.backgroundElements}>
        <div className={classes.floatingShape1}></div>
        <div className={classes.floatingShape2}></div>
        <div className={classes.floatingShape3}></div>
      </div>

      {/* Left Side - Illustration */}
      <div className={classes.leftSide}>
        <div className={classes.illustrationContainer}>
          <div className={classes.heroContent}>
            <h1 className={classes.heroTitle}>
              {t('welcomeBack', 'Welcome Back!')}
            </h1>
            <p className={classes.heroSubtitle}>
              {t('heroDescription', 'Your gaming adventure continues here. Access thousands of games and exclusive top-up deals.')}
            </p>
            
            <div className={classes.features}>
              <div className={classes.feature}>
                <FontAwesomeIcon icon={faGamepad} className={classes.featureIcon} />
                <span>{t('instantTopup', 'Instant Top-up')}</span>
              </div>
              <div className={classes.feature}>
                <FontAwesomeIcon icon={faShieldAlt} className={classes.featureIcon} />
                <span>{t('securePayment', 'Secure Payment')}</span>
              </div>
              <div className={classes.feature}>
                <FontAwesomeIcon icon={faRocket} className={classes.featureIcon} />
                <span>{t('fastService', '24/7 Fast Service')}</span>
              </div>
            </div>
          </div>
          
          <div className={classes.gameIcons}>
            <div className={classes.gameIcon}>🎮</div>
            <div className={classes.gameIcon}>🏆</div>
            <div className={classes.gameIcon}>💎</div>
            <div className={classes.gameIcon}>🎯</div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className={classes.rightSide}>
        <div className={classes.loginBox}>
          {/* Logo */}
          <div className={classes.logoContainer}>
            <img src={logoShop} alt="MGSTORE Logo" className={classes.logo} />
            {/* <h2 className={classes.brandName}>MGSTORE</h2> */}
          </div>

          {/* Title */}
          <div className={classes.titleSection}>
            <h3 className={classes.title}>{t('signIn', 'Sign In')}</h3>
            <p className={classes.subtitle}>
              {t('signInSubtitle', 'Enter your credentials to access your account')}
            </p>
          </div>
       
          {/* Login Form */}
          <form onSubmit={handleSubmit} className={classes.form}>
            {errors.general && (
              <div className={classes.errorMessage}>
                {errors.general}
              </div>
            )}

            {/* Username Field */}
            <div className={classes.inputGroup}>
              <label htmlFor="username" className={classes.label}>
                {t('username', 'Username')}
              </label>
              <div className={classes.inputWrapper}>
                <FontAwesomeIcon icon={faUser} className={classes.inputIcon} />
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  className={`${classes.input} ${errors.username ? classes.error : ''}`}
                  placeholder={t('enterUsername', 'Enter your username')}
                  autoComplete="username"
                  required
                />
              </div>
              {errors.username && (
                <span className={classes.fieldError}>{errors.username}</span>
              )}
            </div>

            {/* Password Field */}
            <div className={classes.inputGroup}>
              <label htmlFor="password" className={classes.label}>
                {t('password', 'Password')}
              </label>
              <div className={classes.inputWrapper}>
                <FontAwesomeIcon icon={faLock} className={classes.inputIcon} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`${classes.input} ${errors.password ? classes.error : ''}`}
                  placeholder={t('enterPassword', 'Enter your password')}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className={classes.passwordToggle}
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? t('hidePassword', 'Hide password') : t('showPassword', 'Show password')}
                >
                  <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                </button>
              </div>
              {errors.password && (
                <span className={classes.fieldError}>{errors.password}</span>
              )}
            </div>

            {/* Remember Me & Forgot Password */}
            <div className={classes.formOptions}>
              <label className={classes.checkboxWrapper}>
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleInputChange}
                  className={classes.checkbox}
                />
                <span className={classes.checkmark}></span>
                <span className={classes.checkboxLabel}>
                  {t('rememberMe', 'Remember me')}
                </span>
              </label>
              
              <Link to="/forgot-password" className={classes.forgotPassword}>
                {t('forgotPassword', 'Forgot password?')}
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className={`${classes.submitButton} ${isLoading ? classes.loading : ''}`}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <div className={classes.spinner}></div>
                  <span>{t('signingIn', 'Signing in...')}</span>
                </>
              ) : (
                <span>{t('signIn', 'Sign In')}</span>
              )}
            </button>
          </form>

          {/* Sign Up Link */}
          <div className={classes.signupLink}>
            <span>{t('dontHaveAccount', "Don't have an account?")}</span>
            <Link to="/register" className={classes.signupButton}>
              {t('signUp', 'Sign Up')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginBox;