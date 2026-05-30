import React, { useEffect, useState } from 'react';
import { Search, Bell, Sun, Moon, Menu } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import styles from './Header.module.css';

const Header: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const { setCommandPaletteOpen, toggleSidebar } = useUIStore();

  useEffect(() => {
    // Check initial system preference or stored preference
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = isDark ? 'dark' : 'light';
    setTheme(initialTheme);
    document.documentElement.setAttribute('data-theme', initialTheme);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  return (
    <header className={styles.header}>
      <div className={styles.leftSection}>
        <button 
          className={`${styles.iconButton} ${styles.mobileMenuBtn}`}
          onClick={toggleSidebar}
        >
          <Menu size={20} />
        </button>
        <div className={styles.pageTitle}>Dashboard</div>
      </div>

      <div className={styles.searchBar} onClick={() => setCommandPaletteOpen(true)}>
        <Search size={16} />
        <span className={styles.searchPlaceholder}>Search anything...</span>
        <span className={styles.searchShortcut}>⌘K</span>
      </div>

      <div className={styles.rightSection}>
        <button className={styles.iconButton} onClick={toggleTheme}>
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
        <button className={styles.iconButton}>
          <Bell size={20} />
        </button>
      </div>
    </header>
  );
};

export default Header;
