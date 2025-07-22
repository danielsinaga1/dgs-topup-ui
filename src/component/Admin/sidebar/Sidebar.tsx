import React, { useState, useEffect, useContext, useCallback, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { useWindowSize } from "usehooks-ts";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify/react";
import { images } from "../constants";
import sidebarNav, { NavItem } from "../../../config/sidebarNav";
import SidebarContext from "../../../store/sidebarContext";
import LoginContext from "../../../store/loginContext";
import classes from "./Sidebar.module.scss";

interface ExpandedItems {
  [key: string]: boolean;
}

interface SidebarState {
  activeIndex: number;
  expandedItems: ExpandedItems;
  focusedItem: string | null;
}

// Custom hooks
const useKeyboardNavigation = (
  activeIndex: number,
  setActiveIndex: (index: number) => void,
  expandedItems: ExpandedItems,
  toggleTreeItem: (section: string) => void
) => {
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const totalItems = sidebarNav.length;
    
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex((activeIndex + 1) % totalItems);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex((activeIndex - 1 + totalItems) % totalItems);
        break;
      case 'ArrowRight':
        e.preventDefault();
        const currentNav = sidebarNav[activeIndex];
        if (currentNav?.isTree && !expandedItems[currentNav.section]) {
          toggleTreeItem(currentNav.section);
        }
        break;
      case 'ArrowLeft':
        e.preventDefault();
        const currentNavLeft = sidebarNav[activeIndex];
        if (currentNavLeft?.isTree && expandedItems[currentNavLeft.section]) {
          toggleTreeItem(currentNavLeft.section);
        }
        break;
    }
  }, [activeIndex, setActiveIndex, expandedItems, toggleTreeItem]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
};

const useActiveNavigation = (location: any) => {
  return useMemo(() => {
    const pathSegments = location.pathname.split("/").filter(Boolean);
    const curPath = pathSegments[0] || "";
    
    return sidebarNav.findIndex((item) => {
      if (item.isTree && item.children) {
        return item.children.some(child => 
          child.link === location.pathname || 
          location.pathname.startsWith(child.link + "/")
        );
      }
      return item.section === curPath || item.link === location.pathname;
    });
  }, [location.pathname]);
};

const useSidebarState = (location: any) => {
  const [state, setState] = useState<SidebarState>({
    activeIndex: 0,
    expandedItems: {},
    focusedItem: null
  });

  const activeNavIndex = useActiveNavigation(location);

  // Update active index based on route
  useEffect(() => {
    setState(prev => ({
      ...prev,
      activeIndex: activeNavIndex >= 0 ? activeNavIndex : 0
    }));
  }, [activeNavIndex]);

  // Auto-expand tree items for active children
  useEffect(() => {
    const activeNav = sidebarNav[state.activeIndex];
    if (activeNav?.isTree) {
      setState(prev => ({
        ...prev,
        expandedItems: {
          ...prev.expandedItems,
          [activeNav.section]: true
        }
      }));
    }
  }, [state.activeIndex]);

  const toggleTreeItem = useCallback((section: string) => {
    setState(prev => ({
      ...prev,
      expandedItems: {
        ...prev.expandedItems,
        [section]: !prev.expandedItems[section]
      }
    }));
  }, []);

  const setActiveIndex = useCallback((index: number) => {
    setState(prev => ({ ...prev, activeIndex: index }));
  }, []);

  const setFocusedItem = useCallback((item: string | null) => {
    setState(prev => ({ ...prev, focusedItem: item }));
  }, []);

  return {
    ...state,
    toggleTreeItem,
    setActiveIndex,
    setFocusedItem
  };
};

const Sidebar: React.FC = React.memo(() => {
  const { width } = useWindowSize();
  const location = useLocation();
  const sidebarCtx = useContext(SidebarContext);
  const loginCtx = useContext(LoginContext);
  const { t } = useTranslation();

  const {
    activeIndex,
    expandedItems,
    focusedItem,
    toggleTreeItem,
    setActiveIndex,
    setFocusedItem
  } = useSidebarState(location);

  // Memoized values
  const isMobile = useMemo(() => width <= 768, [width]);
  const isTablet = useMemo(() => width > 768 && width <= 1024, [width]);
  
  // Keyboard navigation
  useKeyboardNavigation(activeIndex, setActiveIndex, expandedItems, toggleTreeItem);
  
  // Callbacks
  const closeSidebar = useCallback(() => {
    if (isMobile && document.body.classList.contains("sidebar__open")) {
      document.body.classList.remove("sidebar__open");
    }
  }, [isMobile]);

  // const openSidebarHandler = useCallback(() => {
  //   if (isMobile) {
  //     document.body.classList.toggle("sidebar__open");
  //   }
  // }, [isMobile]);

  const logoutHandler = useCallback(() => {
    closeSidebar();
    loginCtx?.logout();
  }, [closeSidebar, loginCtx]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent, action: () => void) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      action();
    }
  }, []);

  const handleTreeItemClick = useCallback((section: string, index: number) => {
    toggleTreeItem(section);
    setActiveIndex(index);
  }, [toggleTreeItem, setActiveIndex]);

  // Effects
  useEffect(() => {
    closeSidebar();
  }, [location.pathname, closeSidebar]);

  // Performance optimized render functions
  const renderTreeItem = useCallback((nav: NavItem, index: number) => {
    const isExpanded = expandedItems[nav.section] || false;
    const isActive = activeIndex === index;
    const isFocused = focusedItem === `tree-${nav.section}`;
    
    return (
      <div 
        key={`nav-tree-${nav.id}`} 
        className={classes.tree__item}
      >
        <div 
          className={`${classes.tree__item__header} ${isActive ? classes.active : ''} ${isFocused ? classes.focused : ''}`}
          onClick={() => handleTreeItemClick(nav.section, index)}
          onKeyDown={(e) => handleKeyDown(e, () => handleTreeItemClick(nav.section, index))}
          onFocus={() => setFocusedItem(`tree-${nav.section}`)}
          onBlur={() => setFocusedItem(null)}
          role="button"
          tabIndex={0}
          aria-expanded={isExpanded}
          aria-controls={`tree-${nav.section}`}
          aria-label={t(`${nav.section}Section`, `${nav.section} section`)}
        >
          <div className={classes.tree__item__icon}>
            <Icon icon={nav.icon} aria-hidden="true" />
          </div>
          <div className={classes.tree__item__label}>
            {t(nav.section)}
          </div>
          <div className={classes.tree__item__expand_icon}>
            <Icon 
              icon={isExpanded ? "mdi:chevron-down" : "mdi:chevron-right"} 
              aria-hidden="true"
            />
          </div>
        </div>
        
        <div 
          id={`tree-${nav.section}`}
          className={`${classes.tree__item__children} ${isExpanded ? classes.expanded : ''}`}
          role="menu"
          aria-hidden={!isExpanded}
        >
          {nav.children?.map((child, childIndex) => {
            const isChildActive = location.pathname === child.link || 
                                 location.pathname.startsWith(child.link + "/");
            
            return (
              <Link
                key={`${child.id}-${childIndex}`}
                to={child.link || '#'}
                className={`${classes.tree__item__link} ${isChildActive ? classes.active : ''}`}
                onClick={closeSidebar}
                role="menuitem"
                aria-current={isChildActive ? 'page' : undefined}
                tabIndex={isExpanded ? 0 : -1}
              >
                <div className={classes.tree__item__icon}>
                  <Icon icon={child.icon} aria-hidden="true" />
                </div>
                <div className={classes.tree__item__label}>
                  {t(child.text || child.section)}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    );
  }, [
    expandedItems, 
    activeIndex, 
    focusedItem, 
    handleTreeItemClick, 
    handleKeyDown, 
    setFocusedItem, 
    t, 
    location.pathname, 
    closeSidebar
  ]);

  const renderRegularItem = useCallback((nav: NavItem, index: number) => {
    const isActive = activeIndex === index;
    const isFocused = focusedItem === `nav-${nav.id}`;
    
    return (
      <Link
        to={nav.link || '#'}
        key={`nav-${nav.id}`}
        className={`${classes.sidebar__menu__item} ${isActive ? classes.active : ''} ${isFocused ? classes.focused : ''}`}
        onClick={closeSidebar}
        onFocus={() => setFocusedItem(`nav-${nav.id}`)}
        onBlur={() => setFocusedItem(null)}
        role="menuitem"
        aria-current={isActive ? 'page' : undefined}
        aria-label={t(`${nav.section}Page`, `Go to ${nav.section} page`)}
      >
        <div className={classes.sidebar__menu__item__icon}>
          <Icon icon={nav.icon} aria-hidden="true" />
        </div>
        <div className={classes.sidebar__menu__item__txt}>
          {t(nav.section)}
        </div>
      </Link>
    );
  }, [activeIndex, focusedItem, closeSidebar, setFocusedItem, t]);

  // Memoized navigation menu
  const navigationMenu = useMemo(() => (
    <nav 
      className={classes.sidebar__menu} 
      role="menu"
      aria-label={t('mainNavigation', 'Main navigation')}
    >
      {sidebarNav.map((nav, index) => (
        nav.isTree ? renderTreeItem(nav, index) : renderRegularItem(nav, index)
      ))}
    </nav>
  ), [renderTreeItem, renderRegularItem, t]);

  // Memoized logout section
  const logoutSection = useMemo(() => (
    <div className={`${classes.sidebar__menu} ${classes.logout}`}>
      <button
        type="button"
        className={`${classes.sidebar__menu__item} ${focusedItem === 'logout' ? classes.focused : ''}`}
        onClick={logoutHandler}
        onFocus={() => setFocusedItem('logout')}
        onBlur={() => setFocusedItem(null)}
        aria-label={t('logoutLabel', 'Logout from your account')}
      >
        <div className={classes.sidebar__menu__item__icon}>
          <Icon icon="tabler:logout" aria-hidden="true" />
        </div>
        <div className={classes.sidebar__menu__item__txt}>
          {t("logout", "Logout")}
        </div>
      </button>
    </div>
  ), [logoutHandler, focusedItem, setFocusedItem, t]);

  return (
    <aside
      className={`${classes.sidebar} ${!sidebarCtx?.isOpen ? classes.sidebar_close : ''} ${isMobile ? classes.mobile : ''} ${isTablet ? classes.tablet : ''}`}
      role="navigation"
      aria-label={t('mainNavigation', 'Main navigation')}
    >
      {/* Logo Section */}
      <div className={classes.sidebar__logo}>
        <Link 
          to="/admin" 
          aria-label={t('goToHome', 'Go to home')}
          onClick={closeSidebar}
        >
          <img 
            src={images.logo} 
            alt={t('logoAlt', 'MGSTORE Logo')} 
            loading="lazy"
            width="120"
            height="40"
          />
        </Link>
      </div>

      {navigationMenu}
      {logoutSection}

      {/* Mobile overlay */}
      {isMobile && (
        <div 
          className={classes.sidebar__overlay}
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}
    </aside>
  );
});

Sidebar.displayName = 'Sidebar';

export default Sidebar;