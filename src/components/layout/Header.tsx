import React, { useEffect, useState } from 'react';
import { Menu, Search, Bell, Settings, Sun, Moon } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import { useAuth } from '../../contexts/AuthContext';
import { useLocation } from 'react-router-dom';
import styles from './Header.module.css';

const ROUTE_META: Record<string, { title: string; parent?: string; emoji?: string }> = {
  '/app':          { title: 'Dashboard',    emoji: '🏠' },
  '/app/crm':      { title: 'CRM & Leads', parent: 'Platform',   emoji: '👥' },
  '/app/clients':  { title: 'Clients',     parent: 'Platform',   emoji: '🏢' },
  '/app/projects': { title: 'Projects',    parent: 'Operations', emoji: '📋' },
  '/app/calendar': { title: 'Calendar',    parent: 'Operations', emoji: '📅' },
  '/app/chat':     { title: 'Team Chat',   parent: 'Operations', emoji: '💬' },
  '/app/wiki':     { title: 'Knowledge Hub',parent:'Resources',  emoji: '📚' },
  '/app/support':  { title: 'Support',     parent: 'Resources',  emoji: '🎧' },
  '/app/finance':  { title: 'Finance & BI',parent: 'Business',   emoji: '💰' },
  '/app/settings': { title: 'Settings',    parent: 'System',     emoji: '⚙️' },
};

const AVATAR_COLORS = ['av-blue','av-violet','av-rose','av-amber','av-emerald'];
function getAvatarColor(name: string) {
  const code = (name || 'U').charCodeAt(0);
  return AVATAR_COLORS[code % AVATAR_COLORS.length];
}

const Header: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const stored = localStorage.getItem('theme');
    return stored === 'dark' ? 'dark' : 'light';
  });
  const { setCommandPaletteOpen, toggleSidebar } = useUIStore();
  const { user } = useAuth();
  const location = useLocation();

  const meta        = ROUTE_META[location.pathname] || { title: 'ZwashOS' };
  const displayName = user?.displayName || 'Guest';
  const initials    = displayName.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();
  const avatarColor = getAvatarColor(displayName);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  };

  return (
    <header className={styles.header}>
      {/* Left */}
      <div className={styles.leftSection}>
        <button className={styles.mobileMenuBtn} onClick={toggleSidebar} aria-label="Toggle sidebar">
          <Menu size={18} />
        </button>

        <div className={styles.titleBlock}>
          <span className={styles.pageTitle}>{meta.title}</span>
          {meta.parent && (
            <div className={styles.breadcrumb}>
              <span>{meta.parent}</span>
              <span>›</span>
              <span style={{ color: 'var(--text-tertiary)' }}>{meta.title}</span>
            </div>
          )}
        </div>

        {/* Live indicator */}
        <div className={styles.liveIndicator}>
          <span className={styles.liveDot} />
          Live
        </div>
      </div>

      {/* Search */}
      <div className={styles.searchBar} onClick={() => setCommandPaletteOpen(true)} role="button" aria-label="Open search">
        <Search size={14} className={styles.searchIcon} />
        <span className={styles.searchPlaceholder}>Search anything...</span>
        <kbd className={styles.searchShortcut}>⌘K</kbd>
      </div>

      {/* Right */}
      <div className={styles.rightSection}>
        <button className={styles.iconBtn} onClick={toggleTheme} title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}>
          {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
        </button>

        <div className={styles.headerDivider} />

        <button className={`${styles.iconBtn} ${styles.notifBadge}`} aria-label="Notifications">
          <Bell size={17} />
          <span className={styles.notifDot} />
        </button>

        <div
          className={`avatar avatar-sm ${avatarColor} ${styles.headerAvatar}`}
          title={displayName}
          role="button"
          aria-label={`Profile: ${displayName}`}
        >
          {initials}
        </div>
      </div>
    </header>
  );
};

export default Header;
