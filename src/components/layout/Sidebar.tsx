import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  CheckSquare, 
  Calendar, 
  MessageSquare, 
  BookOpen, 
  LifeBuoy, 
  PieChart, 
  Settings 
} from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import { useAuth } from '../../contexts/AuthContext';
import styles from './Sidebar.module.css';

const navItems = [
  { section: 'Platform' },
  { icon: LayoutDashboard, label: 'Dashboard', to: '/' },
  { icon: Users, label: 'CRM & Leads', to: '/crm' },
  { icon: Briefcase, label: 'Clients', to: '/clients' },
  { section: 'Operations' },
  { icon: CheckSquare, label: 'Projects', to: '/projects' },
  { icon: Calendar, label: 'Calendar', to: '/calendar' },
  { icon: MessageSquare, label: 'Team Chat', to: '/chat' },
  { section: 'Resources' },
  { icon: BookOpen, label: 'Knowledge Hub', to: '/wiki' },
  { icon: LifeBuoy, label: 'Support', to: '/support' },
  { icon: PieChart, label: 'Finance & BI', to: '/finance' },
  { section: 'System' },
  { icon: Settings, label: 'Settings', to: '/settings' },
];

const Sidebar: React.FC = () => {
  const { isSidebarOpen, setSidebarOpen } = useUIStore();
  const { user } = useAuth();

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={`${styles.mobileOverlay} ${isSidebarOpen ? styles.overlayOpen : ''}`} 
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`${styles.sidebar} ${isSidebarOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.logoContainer}>
          <div className={styles.logoText}>
            <LayoutDashboard className={styles.logoIcon} size={24} />
            Zwash OS
          </div>
        </div>
        
        <nav className={styles.navContainer}>
          {navItems.map((item, index) => {
            if (item.section) {
              return (
                <div key={`section-${index}`} className={styles.sectionTitle}>
                  {item.section}
                </div>
              );
            }
            
            const Icon = item.icon as React.ElementType;
            return (
              <NavLink
                key={item.to}
                to={item.to || '#'}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => 
                  `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
                }
              >
                <Icon className={styles.navIcon} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className={styles.userProfile}>
          <div className={styles.avatar}>
            {user?.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className={styles.userInfo}>
            <span className={styles.userName}>{user?.displayName || 'Guest User'}</span>
            <span className={styles.userRole}>Super Admin</span>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
