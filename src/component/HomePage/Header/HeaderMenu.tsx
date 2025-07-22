import React, { memo, useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faHome, 
  faBars, 
  faTimes,
  faUser,
  faSignInAlt,
  faUserPlus,
  faSearch,
  faMoon,
  faSun,
  faGlobe,
  faCalculator
} from '@fortawesome/free-solid-svg-icons';
import logoShop from '../../../assets/img/mg-store.png';
import classes from './HeaderMenu.module.css';
import { faBuyNLarge } from '@fortawesome/free-brands-svg-icons';

interface NavigationItem {
  id: string;
  label: string;
  href: string;
  icon?: any;
  external?: boolean;
  mobile?: boolean;
  desktop?: boolean;
}

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

const HeaderMenu: React.FC = memo(() => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  
  // State management
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState<User | null>(null);

  // Navigation items configuration
  const navigationItems: NavigationItem[] = useMemo(() => [
    {
      id: 'home',
      label: t('home', 'Home'),
      href: '/',
      icon: faHome,
      mobile: true,
      desktop: true
    },
    {
      id: 'games',
      label: t('games', 'Cek Transaksi'),
      href: '/games',
      icon: faBuyNLarge,
      mobile: true,
      desktop: true
    },
    {
      id: 'about',
      label: t('calculator', 'Kalkulator'),
      href: '/about',
      icon: faCalculator,
      mobile: true,
      desktop: true
    },
  ], [t]);

  // Language options
  // const languageOptions = useMemo(() => [
  //   { code: 'en', label: 'English', flag: '🇺🇸' },
  //   { code: 'id', label: 'Bahasa Indonesia', flag: '🇮🇩' }
  // ], []);

  // Scroll detection
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Dark mode detection
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setIsDarkMode(savedTheme === 'dark' || (!savedTheme && prefersDark));
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
    setIsSearchOpen(false);
  }, [location.pathname]);

  // Event handlers
  const toggleMenu = useCallback(() => {
    setIsMenuOpen(prev => !prev);
  }, []);

  const toggleSearch = useCallback(() => {
    setIsSearchOpen(prev => !prev);
    if (!isSearchOpen) {
      setSearchQuery('');
    }
  }, [isSearchOpen]);

  const toggleDarkMode = useCallback(() => {
    const newTheme = !isDarkMode ? 'dark' : 'light';
    setIsDarkMode(!isDarkMode);
    localStorage.setItem('theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  }, [isDarkMode]);

  const changeLanguage = useCallback((langCode: string) => {
    i18n.changeLanguage(langCode);
    localStorage.setItem('preferred-language', langCode);
  }, [i18n]);

  const handleSearch = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
      setSearchQuery('');
    }
  }, [searchQuery, navigate]);

  const handleLogin = useCallback(() => {
    navigate('/login');
  }, [navigate]);

  const handleRegister = useCallback(() => {
    navigate('/register');
  }, [navigate]);

  const handleLogout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('user');
    navigate('/');
  }, [navigate]);

  // Check if current path is active
  const isActiveLink = useCallback((href: string) => {
    return location.pathname === href;
  }, [location.pathname]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (isMenuOpen && !target.closest(`.${classes.navbar}`)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [isMenuOpen]);

  return (
    <header 
      className={`${classes.header} ${isScrolled ? classes.scrolled : ''}`}
      role="banner"
    >
      <nav 
        className={`${classes.navbar} ${isMenuOpen ? classes.menuOpen : ''}`}
        role="navigation"
        aria-label={t('mainNavigation', 'Main navigation')}
      >
        <div className={classes.navContainer}>
          {/* Logo Section */}
          <div className={classes.logoSection}>
            <Link 
              to="/" 
              className={classes.logo}
              aria-label={t('homePageLogo', 'Go to homepage')}
            >
              <img 
                src={logoShop} 
                alt={t('logoAlt', 'MGSTORE Logo')}
                className={classes.logoImage}
                loading="eager"
              />
              {/* <span className={classes.logoText}>
                {t('brandName', 'MGSTORE')}
              </span> */}
            </Link>
          </div>

          {/* Search Bar (Desktop)
          <div className={`${classes.searchSection} ${classes.desktopOnly}`}>
            <form onSubmit={handleSearch} className={classes.searchForm}>
              <input
                type="search"
                placeholder={t('searchPlaceholder', 'Search games...')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={classes.searchInput}
                aria-label={t('searchLabel', 'Search for games')}
              />
              <button 
                type="submit" 
                className={classes.searchButton}
                aria-label={t('searchButton', 'Search')}
              >
                <FontAwesomeIcon icon={faSearch} />
              </button>
            </form>
          </div> */}

          {/* Desktop Navigation */}
          <div className={`${classes.navLinks} ${classes.desktopOnly}`}>
            {navigationItems.filter(item => item.desktop).map((item) => (
              <Link
                key={item.id}
                to={item.href}
                className={`${classes.navLink} ${isActiveLink(item.href) ? classes.active : ''}`}
                aria-current={isActiveLink(item.href) ? 'page' : undefined}
              >
                <FontAwesomeIcon icon={item.icon} className={classes.navIcon} />
                <span className={classes.navLabel}>{item.label}</span>
              </Link>
            ))}
          </div>

          {/* User Actions */}
          <div className={classes.userActions}>
            {/* Language Switcher */}
            <div className={classes.languageSwitch}>
              <button 
                className={classes.actionButton}
                aria-label={t('changeLanguage', 'Change language')}
                onClick={() => {
                  const currentLang = i18n.language;
                  const nextLang = currentLang === 'en' ? 'id' : 'en';
                  changeLanguage(nextLang);
                }}
              >
                <FontAwesomeIcon icon={faGlobe} />
                <span className={classes.langCode}>
                  {i18n.language.toUpperCase()}
                </span>
              </button>
            </div>

            {/* Theme Toggle */}
            <button 
              className={classes.actionButton}
              onClick={toggleDarkMode}
              aria-label={isDarkMode ? t('lightMode', 'Switch to light mode') : t('darkMode', 'Switch to dark mode')}
            >
              <FontAwesomeIcon icon={isDarkMode ? faSun : faMoon} />
            </button>

            {/* Search Toggle (Mobile) */}
            <button 
              className={`${classes.actionButton} ${classes.mobileOnly}`}
              onClick={toggleSearch}
              aria-label={t('toggleSearch', 'Toggle search')}
            >
              <FontAwesomeIcon icon={faSearch} />
            </button>

            {/* User Menu */}
            {user ? (
              <div className={classes.userMenu}>
                <button className={classes.userButton}>
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className={classes.userAvatar} />
                  ) : (
                    <FontAwesomeIcon icon={faUser} />
                  )}
                  <span className={classes.userName}>{user.name}</span>
                </button>
                <div className={classes.userDropdown}>
                  <Link to="/profile" className={classes.dropdownItem}>
                    {t('profile', 'Profile')}
                  </Link>
                  <Link to="/orders" className={classes.dropdownItem}>
                    {t('orders', 'Orders')}
                  </Link>
                  <button onClick={handleLogout} className={classes.dropdownItem}>
                    {t('logout', 'Logout')}
                  </button>
                </div>
              </div>
            ) : (
              <div className={classes.authButtons}>
                <button 
                  onClick={handleLogin}
                  className={`${classes.authButton} ${classes.loginButton}`}
                >
                  <FontAwesomeIcon icon={faSignInAlt} />
                  <span className={classes.desktopOnly}>{t('login', 'Login')}</span>
                </button>
                {/* <button 
                  onClick={handleRegister}
                  className={`${classes.authButton} ${classes.registerButton}`}
                >
                  <FontAwesomeIcon icon={faUserPlus} />
                  <span className={classes.desktopOnly}>{t('register', 'Register')}</span>
                </button> */}
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button 
              className={`${classes.menuToggle} ${classes.mobileOnly}`}
              onClick={toggleMenu}
              aria-label={isMenuOpen ? t('closeMenu', 'Close menu') : t('openMenu', 'Open menu')}
              aria-expanded={isMenuOpen}
            >
              <FontAwesomeIcon icon={isMenuOpen ? faTimes : faBars} />
            </button>
          </div>
        </div>

        {/* Mobile Search */}
        {isSearchOpen && (
          <div className={`${classes.mobileSearch} ${classes.mobileOnly}`}>
            <form onSubmit={handleSearch} className={classes.searchForm}>
              <input
                type="search"
                placeholder={t('searchPlaceholder', 'Search games...')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={classes.searchInput}
                autoFocus
              />
              <button type="submit" className={classes.searchButton}>
                <FontAwesomeIcon icon={faSearch} />
              </button>
            </form>
          </div>
        )}

        {/* Mobile Menu */}
        <div 
          className={`${classes.mobileMenu} ${isMenuOpen ? classes.open : ''}`}
          role="menu"
        >
          <div className={classes.mobileMenuContent}>
            {navigationItems.filter(item => item.mobile).map((item) => (
              <Link
                key={item.id}
                to={item.href}
                className={`${classes.mobileNavLink} ${isActiveLink(item.href) ? classes.active : ''}`}
                role="menuitem"
              >
                <FontAwesomeIcon icon={item.icon} />
                <span>{item.label}</span>
              </Link>
            ))}
            
            {!user && (
              <div className={classes.mobileAuthSection}>
                <button onClick={handleLogin} className={classes.mobileAuthButton}>
                  <FontAwesomeIcon icon={faSignInAlt} />
                  {t('login', 'Login')}
                </button>
                <button onClick={handleRegister} className={classes.mobileAuthButton}>
                  <FontAwesomeIcon icon={faUserPlus} />
                  {t('register', 'Register')}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        {isMenuOpen && <div className={classes.menuOverlay} onClick={toggleMenu} />}
      </nav>
    </header>
  );
});

HeaderMenu.displayName = 'HeaderMenu';

export default HeaderMenu;