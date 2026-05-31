import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Briefcase, CheckSquare, Calendar,
  MessageSquare, BookOpen, LifeBuoy, PieChart, Settings,
  ChevronRight, Zap, LogOut,
} from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import { useAuth } from '../../contexts/AuthContext';
import type { Permission } from '../../lib/types';
import styles from './Sidebar.module.css';

interface NavItemDef {
  icon:       React.ElementType;
  label:      string;
  to:         string;
  permission: Permission;
  badge?:     number;
  badgeAlert?:boolean;
}

const NAV_GROUPS: Array<{ section: string; items: NavItemDef[] }> = [
  {
    section: 'Platform',
    items: [
      { icon: LayoutDashboard, label: 'Dashboard',    to: '/app',          permission: 'view_dashboard' },
      { icon: Users,           label: 'CRM & Leads',  to: '/app/crm',      permission: 'view_crm'      },
      { icon: Briefcase,       label: 'Clients',       to: '/app/clients',  permission: 'view_clients'  },
    ],
  },
  {
    section: 'Operations',
    items: [
      { icon: CheckSquare,   label: 'Projects',     to: '/app/projects',  permission: 'view_projects'  },
      { icon: Calendar,      label: 'Calendar',     to: '/app/calendar',  permission: 'view_calendar'  },
      { icon: MessageSquare, label: 'Team Chat',    to: '/app/chat',      permission: 'view_chat', badge: 3, badgeAlert: true },
    ],
  },
  {
    section: 'Business',
    items: [
      { icon: PieChart, label: 'Finance & BI', to: '/app/finance', permission: 'view_finance' },
    ],
  },
  {
    section: 'Resources',
    items: [
      { icon: BookOpen, label: 'Knowledge Hub', to: '/app/wiki',    permission: 'view_wiki'    },
      { icon: LifeBuoy, label: 'Support',        to: '/app/support', permission: 'view_support', badge: 2, badgeAlert: true },
    ],
  },
  {
    section: 'System',
    items: [
      { icon: Settings, label: 'Settings', to: '/app/settings', permission: 'view_settings' },
    ],
  },
];

const AVATAR_COLORS = ['av-blue','av-violet','av-rose','av-amber','av-emerald','av-slate'];
function getAvatarColor(name: string) {
  return AVATAR_COLORS[(name || 'U').charCodeAt(0) % AVATAR_COLORS.length];
}

const Sidebar: React.FC = () => {
  const { isSidebarOpen, setSidebarOpen } = useUIStore();
  const { user, userProfile, signOut, hasPermission } = useAuth();
  const navigate = useNavigate();

  const displayName  = userProfile?.displayName || user?.displayName || 'Guest';
  const initials     = displayName.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();
  const avatarColor  = getAvatarColor(displayName);
  const role         = userProfile?.role || 'user';

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <>
      <div
        className={`${styles.mobileOverlay} ${isSidebarOpen ? styles.overlayOpen : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`${styles.sidebar} ${isSidebarOpen ? styles.sidebarOpen : ''}`}>
        {/* Logo */}
        <div className={styles.logoContainer}>
          <div className={styles.logoMark}>
            <div className={styles.logoIcon}>
              <Zap size={17} color="#fff" fill="#fff" />
            </div>
            <div className={styles.logoWordmark}>
              <span className={styles.logoName}>ZwashOS</span>
              <span className={styles.logoTagline}>CRM Platform</span>
            </div>
          </div>
        </div>

        {/* Nav — filtered by permissions */}
        <nav className={styles.navContainer}>
          {NAV_GROUPS.map(group => {
            const visibleItems = group.items.filter(item => hasPermission(item.permission));
            if (visibleItems.length === 0) return null;

            return (
              <React.Fragment key={group.section}>
                <div className={styles.sectionTitle}>{group.section}</div>
                {visibleItems.map(item => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/app'}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
                      }
                    >
                      <Icon className={styles.navIcon} size={16} />
                      {item.label}
                      {item.badge ? (
                        <span className={`${styles.navBadge} ${item.badgeAlert ? styles.navBadgeAlert : ''}`}>
                          {item.badge}
                        </span>
                      ) : null}
                    </NavLink>
                  );
                })}
              </React.Fragment>
            );
          })}
        </nav>

        {/* User Profile + Sign Out */}
        <div className={styles.userProfile}>
          <div className={styles.userAvatarWrap}>
            {userProfile?.photoURL ? (
              <img
                src={userProfile.photoURL}
                alt={displayName}
                style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.4)' }}
              />
            ) : (
              <div className={styles.userAvatar}>{initials}</div>
            )}
            <span className={styles.onlineDot} />
          </div>
          <div className={styles.userInfo}>
            <span className={styles.userName}>{displayName}</span>
            <span className={styles.userRole}>{role === 'admin' ? 'Admin' : 'Salesperson'}</span>
          </div>
          <button
            className={styles.userMenuBtn}
            onClick={handleSignOut}
            title="Sign out"
            style={{ cursor: 'pointer' }}
          >
            <LogOut size={14} />
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
