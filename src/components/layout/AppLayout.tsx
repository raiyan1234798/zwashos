import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { LayoutDashboard, Users, CheckSquare, Calendar, MessageSquare } from 'lucide-react';
import Sidebar from './Sidebar';
import Header from './Header';
import PageTransition from './PageTransition';
import CommandPalette from '../ui/CommandPalette';
import styles from './AppLayout.module.css';

const MOBILE_NAV = [
  { icon: LayoutDashboard, label: 'Home',     to: '/app' },
  { icon: Users,           label: 'CRM',      to: '/app/crm' },
  { icon: Calendar,        label: 'Calendar', to: '/app/calendar' },
  { icon: CheckSquare,     label: 'Projects', to: '/app/projects' },
  { icon: MessageSquare,   label: 'Chat',     to: '/app/chat' },
];

const AppLayout: React.FC = () => {
  return (
    <div className={styles.layoutContainer}>
      <Sidebar />
      <div className={styles.mainContent}>
        <Header />
        <main className={styles.pageContainer}>
          <AnimatePresence mode="wait">
            <PageTransition>
              <Outlet />
            </PageTransition>
          </AnimatePresence>
        </main>
      </div>
      <CommandPalette />

      {/* Mobile Bottom Nav */}
      <nav className="mobile-bottom-nav">
        {MOBILE_NAV.map(item => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `mobile-nav-item ${isActive ? 'mobile-nav-item-active' : ''}`
              }
            >
              <Icon size={20} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};

export default AppLayout;
