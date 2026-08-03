import React, { useState, useCallback, useEffect, useRef } from 'react';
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

  const [formData, setFormData] = useState<LoginFormData>({
    username: '',
    password: '',
    rememberMe: false
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const DEMO_CREDENTIALS = { username: 'admin', password: 'Admin123!' };

  const fillDemo = useCallback(() => {
    setFormData(prev => ({ ...prev, username: DEMO_CREDENTIALS.username, password: DEMO_CREDENTIALS.password }));
    setErrors({});
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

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
      await login(formData.username, formData.password);
      navigate('/admin');
    } catch (error) {
      console.error('Login error:', error);
      setErrors({ general: t('loginFailed', 'Login failed. Please try again.') });
    } finally {
      setIsLoading(false);
    }
  }, [formData, navigate, t]);

  // Particle background animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const COUNT = 60;
    const COLORS = ['#00f5ff', '#ff00aa'];
    type Particle = {
      x: number; y: number; r: number;
      vx: number; vy: number;
      color: string; alpha: number; pulse: number;
    };
    let particles: Particle[] = [];
    let rafId = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const init = () => {
      const rect = canvas.getBoundingClientRect();
      particles = [];
      for (let i = 0; i < COUNT; i++) {
        particles.push({
          x: Math.random() * rect.width,
          y: Math.random() * rect.height,
          r: Math.random() * 2 + 0.5,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          alpha: Math.random() * 0.5 + 0.2,
          pulse: Math.random() * Math.PI * 2,
        });
      }
    };

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(0, 245, 255, ${0.08 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.6;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.pulse += 0.02;
        if (p.x < 0 || p.x > rect.width) p.vx *= -1;
        if (p.y < 0 || p.y > rect.height) p.vy *= -1;

        const pulseAlpha = p.alpha + Math.sin(p.pulse) * 0.15;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = pulseAlpha;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
      });

      rafId = requestAnimationFrame(draw);
    };

    const onResize = () => { resize(); init(); };
    window.addEventListener('resize', onResize);
    resize();
    init();
    draw();

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className={classes.container}>
      {/* Left Side - Illustration */}
      <div className={classes.leftSide}>
        <canvas ref={canvasRef} className={classes.particles} />
        <div className={classes.illustrationContainer}>
          <div className={classes.heroContent}>
            <div className={classes.eyebrow}>
              <span className={classes.eyebrowDot} />
              <span>Premium Gaming Hub</span>
            </div>
            <h1 className={classes.heroTitle}>
              {t('welcomeBack', 'Welcome Back!')}
            </h1>
            <p className={classes.heroSubtitle}>
              {t('heroDescription', 'Your gaming adventure continues here. Access thousands of games and exclusive top-up deals.')}
            </p>

            <div className={classes.features}>
              <div className={classes.feature}>
                <span className={classes.featureIconBox}>
                  <FontAwesomeIcon icon={faGamepad} className={classes.featureIcon} />
                </span>
                <span>{t('instantTopup', 'Instant Top-up')}</span>
              </div>
              <div className={classes.feature}>
                <span className={classes.featureIconBox}>
                  <FontAwesomeIcon icon={faShieldAlt} className={classes.featureIcon} />
                </span>
                <span>{t('securePayment', 'Secure Payment')}</span>
              </div>
              <div className={classes.feature}>
                <span className={classes.featureIconBox}>
                  <FontAwesomeIcon icon={faRocket} className={classes.featureIcon} />
                </span>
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
        <span className={classes.diagonalLine} aria-hidden="true" />
        <div className={classes.loginBox}>
          {/* Logo */}
          <div className={classes.logoContainer}>
            <div className={classes.logo} title="MG Store">
              <span className={classes.logoMg}>MG</span>
              <span className={classes.logoStore}>STORE</span>
            </div>
          </div>

          {/* Title */}
          <div className={classes.titleSection}>
            <h3 className={classes.title}>{t('signIn', 'Sign In')}</h3>
            <p className={classes.subtitle}>
              {t('signInSubtitle', 'Enter your credentials to access your account')}
            </p>
          </div>

          {/* Demo Credentials */}
          <div className={classes.demoCard}>
            <div className={classes.demoInfo}>
              <span className={classes.demoLabel}>Demo Admin</span>
              <span className={classes.demoCred}>{DEMO_CREDENTIALS.username} / {DEMO_CREDENTIALS.password}</span>
            </div>
            <button type="button" className={classes.demoBtn} onClick={fillDemo}>
              Isi Otomatis
            </button>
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
