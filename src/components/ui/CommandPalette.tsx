import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, LayoutDashboard, Users, Briefcase } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import styles from './CommandPalette.module.css';

const MOCK_RESULTS = [
  { id: '1', group: 'Pages', title: 'Dashboard', icon: LayoutDashboard, to: '/' },
  { id: '2', group: 'Pages', title: 'CRM & Leads', icon: Users, to: '/crm' },
  { id: '3', group: 'Pages', title: 'Clients', icon: Briefcase, to: '/clients' },
  // Later this will search actual data from Firestore
];

const CommandPalette: React.FC = () => {
  const { isCommandPaletteOpen, setCommandPaletteOpen } = useUIStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
      if (e.key === 'Escape' && isCommandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCommandPaletteOpen, setCommandPaletteOpen]);

  useEffect(() => {
    if (isCommandPaletteOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isCommandPaletteOpen]);

  if (!isCommandPaletteOpen) return null;

  const handleSelect = (to: string) => {
    navigate(to);
    setCommandPaletteOpen(false);
  };

  return (
    <AnimatePresence>
      <motion.div 
        className={styles.overlay}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => setCommandPaletteOpen(false)}
      >
        <motion.div 
          className={styles.palette}
          initial={{ opacity: 0, scale: 0.95, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className={styles.searchHeader}>
            <Search className={styles.searchIcon} size={20} />
            <input 
              ref={inputRef}
              className={styles.searchInput}
              placeholder="Type a command or search..."
            />
          </div>
          
          <div className={styles.resultsList}>
            <div className={styles.resultsGroup}>
              <div className={styles.groupLabel}>Pages</div>
              {MOCK_RESULTS.map(result => {
                const Icon = result.icon;
                return (
                  <div 
                    key={result.id} 
                    className={styles.resultItem}
                    onClick={() => handleSelect(result.to)}
                  >
                    <Icon className={styles.resultIcon} size={18} />
                    <div className={styles.resultContent}>
                      <span className={styles.resultTitle}>{result.title}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CommandPalette;
