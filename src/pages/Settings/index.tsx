import React, { useState, useEffect } from 'react';
import {
  User, Bell, Plug, Users, CreditCard, Save, Camera,
  Shield, Mail, Phone, Plus, Trash2, Check, X, Search, RefreshCw
} from 'lucide-react';
import {
  collection, onSnapshot, doc, updateDoc, deleteDoc, query, orderBy
} from 'firebase/firestore';
import { db, COLLECTIONS } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import type { UserProfile, Permission, UserRole } from '../../lib/types';
import { PERMISSION_GROUPS, PERMISSION_LABELS, DEFAULT_PERMISSIONS } from '../../lib/types';
import styles from './Settings.module.css';

type Tab = 'profile' | 'notifications' | 'users' | 'integrations' | 'billing';

const INTEGRATIONS = [
  { name: 'Google Calendar', desc: 'Sync meetings and events',       icon: '📅', connected: true  },
  { name: 'Slack',           desc: 'Team notifications and alerts',  icon: '💬', connected: true  },
  { name: 'Stripe',          desc: 'Payment processing and invoices',icon: '💳', connected: false },
  { name: 'HubSpot',         desc: 'Import contacts and deals',      icon: '🔶', connected: false },
  { name: 'Zapier',          desc: 'Automate your workflows',        icon: '⚡', connected: true  },
];

interface ToggleProps { checked: boolean; onChange: () => void; }
const Toggle: React.FC<ToggleProps> = ({ checked, onChange }) => (
  <button onClick={onChange} className={`${styles.toggle} ${checked ? styles.toggleOn : ''}`}
    role="switch" aria-checked={checked}>
    <span className={styles.toggleThumb} />
  </button>
);

const SettingsPage: React.FC = () => {
  const { userProfile, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>(isAdmin ? 'profile' : 'profile');
  const [users,     setUsers]     = useState<UserProfile[]>([]);
  const [userSearch,setUserSearch]= useState('');
  const [saving,    setSaving]    = useState<string | null>(null);

  const [notifications, setNotifications] = useState({
    emailDeals: true, emailMeetings: true, emailWeekly: false,
    pushDeals: true,  pushMentions: true,  pushMarketing: false,
  });

  /* ── Load users (admin only) ── */
  useEffect(() => {
    if (!isAdmin) return;
    const q = query(collection(db, COLLECTIONS.USERS), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, snap => {
      setUsers(snap.docs.map(d => d.data() as UserProfile));
    });
    return () => unsub();
  }, [isAdmin]);

  /* ── Approve user ── */
  const approveUser = async (uid: string) => {
    setSaving(uid);
    await updateDoc(doc(db, COLLECTIONS.USERS, uid), {
      approved: true, updatedAt: new Date().toISOString()
    });
    setSaving(null);
  };

  /* ── Reject/remove user ── */
  const removeUser = async (uid: string) => {
    if (!confirm('Remove this user? They will no longer be able to sign in.')) return;
    await deleteDoc(doc(db, COLLECTIONS.USERS, uid));
  };

  /* ── Change role ── */
  const changeRole = async (uid: string, role: UserRole) => {
    setSaving(uid);
    await updateDoc(doc(db, COLLECTIONS.USERS, uid), {
      role,
      permissions: DEFAULT_PERMISSIONS[role],
      updatedAt: new Date().toISOString(),
    });
    setSaving(null);
  };

  /* ── Toggle permission ── */
  const togglePermission = async (uid: string, perm: Permission, currentPerms: Permission[]) => {
    setSaving(uid);
    const newPerms = currentPerms.includes(perm)
      ? currentPerms.filter(p => p !== perm)
      : [...currentPerms, perm];
    await updateDoc(doc(db, COLLECTIONS.USERS, uid), {
      permissions: newPerms, updatedAt: new Date().toISOString()
    });
    setSaving(null);
  };

  const toggleNotif = (key: keyof typeof notifications) =>
    setNotifications(p => ({ ...p, [key]: !p[key] }));

  const TABS: { id: Tab; label: string; icon: React.ElementType; adminOnly?: boolean }[] = [
    { id: 'profile',       label: 'Profile',        icon: User       },
    { id: 'notifications', label: 'Notifications',  icon: Bell       },
    { id: 'users',         label: 'Users',          icon: Users,     adminOnly: true },
    { id: 'integrations',  label: 'Integrations',   icon: Plug       },
    { id: 'billing',       label: 'Billing',        icon: CreditCard },
  ];

  const filteredUsers = users.filter(u =>
    u.displayName.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <div className={styles.page}>
      <div>
        <h1 className={styles.pageTitle}>Settings</h1>
        <p className={styles.pageSubtitle}>Manage your account, team, and workspace</p>
      </div>

      <div className={styles.layout}>
        {/* Tab Sidebar */}
        <div className={styles.tabSidebar}>
          {TABS.filter(t => !t.adminOnly || isAdmin).map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                className={`${styles.tabBtn} ${activeTab === tab.id ? styles.tabBtnActive : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={16} />
                {tab.label}
                {tab.id === 'users' && users.filter(u => !u.approved).length > 0 && (
                  <span style={{ marginLeft: 'auto', background: '#ef4444', color: '#fff', fontSize: '0.6rem', fontWeight: 700, padding: '1px 5px', borderRadius: 99 }}>
                    {users.filter(u => !u.approved).length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className={styles.content}>

          {/* ── Profile ── */}
          {activeTab === 'profile' && (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Profile Settings</h2>
                <p className={styles.sectionDesc}>Your account details synced from Google</p>
              </div>

              <div className={styles.avatarSection}>
                {userProfile?.photoURL ? (
                  <img src={userProfile.photoURL} alt={userProfile.displayName}
                    style={{ width: 72, height: 72, borderRadius: '50%', objectFit: 'cover', boxShadow: '0 0 0 3px var(--accent-muted)' }} />
                ) : (
                  <div className="avatar avatar-xl av-blue" style={{ boxShadow: '0 0 0 3px rgba(37,99,235,0.3)' }}>
                    {userProfile?.displayName?.[0] || 'U'}
                  </div>
                )}
                <div>
                  <p style={{ fontSize:'0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>{userProfile?.displayName}</p>
                  <p style={{ fontSize:'0.8125rem', color:'var(--text-secondary)', marginTop: '2px' }}>{userProfile?.email}</p>
                  <div className="badge badge-blue" style={{ marginTop: '0.5rem' }}>
                    {userProfile?.role === 'admin' ? '👑 Admin' : '👤 Salesperson'}
                  </div>
                </div>
              </div>

              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}><Mail size={12} /> Email Address</label>
                  <input className="input" type="email" value={userProfile?.email || ''} disabled style={{ background: 'var(--bg-secondary)', cursor: 'not-allowed' }} />
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)', marginTop: 4 }}>Managed by Google</span>
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Role</label>
                  <input className="input" value={userProfile?.role === 'admin' ? 'Admin' : 'Salesperson'} disabled style={{ background: 'var(--bg-secondary)', cursor: 'not-allowed' }} />
                </div>
              </div>

              <div className={styles.formGroup} style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                <div className={styles.sectionTitle}>Your Permissions</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                  {(userProfile?.permissions || []).map(p => (
                    <span key={p} className="badge badge-blue">{PERMISSION_LABELS[p]}</span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── Notifications ── */}
          {activeTab === 'notifications' && (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Notification Preferences</h2>
                <p className={styles.sectionDesc}>Choose how you want to be notified</p>
              </div>

              {[
                { heading: 'Email Notifications', items: [
                  { key: 'emailDeals',    label: 'New Deals & Lead Updates', desc: 'Notified when a lead status changes or deal is won/lost' },
                  { key: 'emailMeetings', label: 'Meeting Reminders',        desc: '15 minutes before every scheduled meeting' },
                  { key: 'emailWeekly',   label: 'Weekly Digest',            desc: 'Summary of your performance every Monday' },
                ]},
                { heading: 'Push Notifications', items: [
                  { key: 'pushDeals',     label: 'Real-time Deal Alerts',  desc: 'Instant alerts for high-priority lead changes' },
                  { key: 'pushMentions',  label: '@Mentions in Chat',       desc: 'Alert when someone mentions you in chat' },
                  { key: 'pushMarketing', label: 'Product Updates',         desc: 'News about new features and improvements' },
                ]},
              ].map(group => (
                <div key={group.heading} className={styles.notifGroup}>
                  <div className={styles.notifGroupTitle}>{group.heading}</div>
                  {group.items.map(item => (
                    <div key={item.key} className={styles.notifRow}>
                      <div>
                        <div className={styles.notifLabel}>{item.label}</div>
                        <div className={styles.notifDesc}>{item.desc}</div>
                      </div>
                      <Toggle
                        checked={notifications[item.key as keyof typeof notifications]}
                        onChange={() => toggleNotif(item.key as keyof typeof notifications)}
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {/* ── Users (Admin Only) ── */}
          {activeTab === 'users' && isAdmin && (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>User Management</h2>
                <p className={styles.sectionDesc}>Approve access, assign roles, and set permissions</p>
              </div>

              {/* Pending approvals */}
              {users.filter(u => !u.approved).length > 0 && (
                <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 'var(--radius-md)', padding: '1rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--warning)', marginBottom: '0.75rem' }}>
                    ⏳ {users.filter(u => !u.approved).length} Pending Approval{users.filter(u => !u.approved).length > 1 ? 's' : ''}
                  </div>
                  {users.filter(u => !u.approved).map(u => (
                    <div key={u.uid} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0', borderTop: '1px solid rgba(245,158,11,0.15)' }}>
                      <div className="avatar avatar-sm av-amber">{u.displayName[0]}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{u.displayName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{u.email}</div>
                      </div>
                      <button className="btn btn-success btn-sm" onClick={() => approveUser(u.uid)} disabled={saving === u.uid}>
                        <Check size={13} /> Approve
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => removeUser(u.uid)}>
                        <X size={13} /> Deny
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Search */}
              <div style={{ position: 'relative', maxWidth: 320 }}>
                <Search size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                <input className="input" placeholder="Search users..." style={{ paddingLeft: '2.25rem' }}
                  value={userSearch} onChange={e => setUserSearch(e.target.value)} />
              </div>

              {/* Users table */}
              {filteredUsers.filter(u => u.approved).map(u => (
                <div key={u.uid} className={styles.userCard}>
                  <div className={styles.userCardTop}>
                    {u.photoURL ? (
                      <img src={u.photoURL} alt={u.displayName} style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                      <div className="avatar avatar-md av-blue">{u.displayName[0]}</div>
                    )}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-primary)' }}>{u.displayName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{u.email}</div>
                    </div>
                    <select
                      className="input"
                      style={{ maxWidth: 150, padding: '0.375rem 0.75rem', height: 'auto', fontSize: '0.8125rem' }}
                      value={u.role}
                      onChange={e => changeRole(u.uid, e.target.value as UserRole)}
                    >
                      <option value="admin">Admin</option>
                      <option value="user">Salesperson</option>
                    </select>
                    {u.uid !== userProfile?.uid && (
                      <button className="btn btn-ghost btn-icon-sm" onClick={() => removeUser(u.uid)} title="Remove user">
                        <Trash2 size={14} color="var(--error)" />
                      </button>
                    )}
                    {saving === u.uid && <RefreshCw size={14} className="animate-spin" style={{ color: 'var(--accent)' }} />}
                  </div>

                  {/* Permissions */}
                  <div className={styles.permissionsSection}>
                    {PERMISSION_GROUPS.map(group => (
                      <div key={group.label}>
                        <div className={styles.permGroupLabel}>{group.label}</div>
                        <div className={styles.permCheckboxGrid}>
                          {group.perms.map(perm => {
                            const checked = u.role === 'admin' || u.permissions.includes(perm);
                            const disabled = u.role === 'admin';
                            return (
                              <label
                                key={perm}
                                className={`${styles.permCheckbox} ${checked ? styles.permChecked : ''} ${disabled ? styles.permDisabled : ''}`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  disabled={disabled}
                                  onChange={() => !disabled && togglePermission(u.uid, perm, u.permissions)}
                                  style={{ display: 'none' }}
                                />
                                <span className={styles.permCheckboxBox}>
                                  {checked && <Check size={10} />}
                                </span>
                                <span>{PERMISSION_LABELS[perm]}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── Integrations ── */}
          {activeTab === 'integrations' && (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Integrations</h2>
                <p className={styles.sectionDesc}>Connect your favourite tools</p>
              </div>
              <div className={styles.integrationsGrid}>
                {INTEGRATIONS.map(intg => (
                  <div key={intg.name} className={styles.integrationCard}>
                    <div className={styles.integrationIcon}>{intg.icon}</div>
                    <div className={styles.integrationInfo}>
                      <div className={styles.integrationName}>{intg.name}</div>
                      <div className={styles.integrationDesc}>{intg.desc}</div>
                    </div>
                    <button className={`btn btn-sm ${intg.connected ? 'btn-secondary' : 'btn-primary'}`}>
                      {intg.connected ? '✓ Connected' : 'Connect'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Billing ── */}
          {activeTab === 'billing' && (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Billing & Plan</h2>
                <p className={styles.sectionDesc}>Manage your subscription</p>
              </div>

              <div className={styles.planCard}>
                <div className={styles.planTop}>
                  <div>
                    <div className={styles.planName}>Pro Plan</div>
                    <div className={styles.planPrice}>$129<span>/month</span></div>
                  </div>
                  <span className="badge badge-blue">Current Plan</span>
                </div>
                <div className={styles.planFeatures}>
                  {['Unlimited leads','Up to 20 team members','Advanced analytics','Priority support','API access'].map(f => (
                    <div key={f} className={styles.planFeature}><Shield size={13} color="#2563eb" /> {f}</div>
                  ))}
                </div>
                <div className={styles.planActions}>
                  <button className="btn btn-secondary btn-sm">Manage Plan</button>
                  <button className="btn btn-primary btn-sm">Upgrade to Enterprise</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
