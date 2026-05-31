import React, { useState } from 'react';
import {
  Plus, Search, CheckSquare, Clock, Users, ChevronRight,
  AlertTriangle, CheckCircle2, Circle, LayoutGrid, List, X, Filter
} from 'lucide-react';
import styles from './Projects.module.css';

const AVATAR_COLORS = ['av-blue','av-violet','av-rose','av-amber','av-emerald','av-slate'];
function av(s: string) { return AVATAR_COLORS[(s||'A').charCodeAt(0) % AVATAR_COLORS.length]; }

type ProjectStatus = 'on-track' | 'at-risk' | 'completed' | 'planning';

interface Project {
  id: string;
  name: string;
  client: string;
  description: string;
  status: ProjectStatus;
  progress: number;
  dueDate: string;
  team: string[];
  tasks: { done: number; total: number };
  priority: 'high' | 'medium' | 'low';
  budget: string;
}

const PROJECTS: Project[] = [
  { id: '1', name: 'CRM Dashboard Redesign',     client: 'Acme Corp',      description: 'Complete overhaul of the CRM UI with new design system and component library.', status: 'on-track',  progress: 72, dueDate: 'Jun 15, 2026', team: ['Aisha M.','Ryan K.','Priya S.'], tasks: { done: 18, total: 25 }, priority: 'high',   budget: '$24,000' },
  { id: '2', name: 'API Integration Suite',       client: 'TechFlow Inc',   description: "Build REST and GraphQL API integrations for the client's existing ERP system.", status: 'at-risk',   progress: 38, dueDate: 'Jun 01, 2026', team: ['David L.','Ryan K.'],           tasks: { done: 8,  total: 21 }, priority: 'high',   budget: '$18,500' },
  { id: '3', name: 'Mobile App MVP',              client: 'NovaStar Ltd',   description: 'Design and develop the first version of the iOS / Android client app.', status: 'planning',  progress: 12, dueDate: 'Aug 30, 2026', team: ['Aisha M.','Tom E.'],            tasks: { done: 3,  total: 24 }, priority: 'medium', budget: '$32,000' },
  { id: '4', name: 'Data Analytics Pipeline',     client: 'GlobalEdge',     description: 'Automated ETL pipeline feeding into a real-time BI dashboard.', status: 'completed', progress: 100, dueDate: 'May 20, 2026', team: ['David L.','Laura K.'],          tasks: { done: 30, total: 30 }, priority: 'low',    budget: '$12,800' },
  { id: '5', name: 'Brand & Marketing Site',      client: 'Optix Media',    description: 'New marketing website with CMS, SEO optimisation, and analytics.', status: 'on-track',  progress: 55, dueDate: 'Jul 10, 2026', team: ['Priya S.','Laura K.','Tom E.'], tasks: { done: 11, total: 20 }, priority: 'medium', budget: '$9,500'  },
  { id: '6', name: 'Security Audit & Hardening',  client: 'BluePeak Co',    description: 'Full security audit, penetration testing, and infrastructure hardening.', status: 'at-risk',   progress: 60, dueDate: 'Jun 08, 2026', team: ['Ryan K.'],                     tasks: { done: 6,  total: 10 }, priority: 'high',   budget: '$15,000' },
];

const STATUS_CONFIG: Record<ProjectStatus, { label: string; color: string; bg: string; Icon: React.ElementType }> = {
  'on-track':  { label: 'On Track',   color: '#10b981', bg: 'rgba(16,185,129,0.1)',  Icon: CheckCircle2   },
  'at-risk':   { label: 'At Risk',    color: '#f59e0b', bg: 'rgba(245,158,11,0.1)',  Icon: AlertTriangle  },
  'completed': { label: 'Completed',  color: '#3b82f6', bg: 'rgba(59,130,246,0.1)',  Icon: CheckSquare    },
  'planning':  { label: 'Planning',   color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)',  Icon: Circle         },
};

const PRIORITY_MAP: Record<string, string> = { high: 'badge-red', medium: 'badge-amber', low: 'badge-gray' };

const ProjectsPage: React.FC = () => {
  const [query,       setQuery]       = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [viewMode,    setViewMode]    = useState<'grid' | 'list'>('grid');
  const [showForm,    setShowForm]    = useState(false);

  const filtered = PROJECTS
    .filter(p => statusFilter === 'all' || p.status === statusFilter)
    .filter(p =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.client.toLowerCase().includes(query.toLowerCase())
    );

  const stats = {
    total:     PROJECTS.length,
    onTrack:   PROJECTS.filter(p => p.status === 'on-track').length,
    atRisk:    PROJECTS.filter(p => p.status === 'at-risk').length,
    completed: PROJECTS.filter(p => p.status === 'completed').length,
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Projects</h1>
          <p className={styles.pageSubtitle}>{filtered.length} projects · {stats.completed} completed</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> New Project
        </button>
      </div>

      {/* Stats */}
      <div className={styles.statsRow}>
        {[
          { label: 'Total', value: stats.total,     color: 'var(--text-primary)' },
          { label: 'On Track', value: stats.onTrack, color: 'var(--success)' },
          { label: 'At Risk', value: stats.atRisk,  color: 'var(--warning)' },
          { label: 'Completed', value: stats.completed, color: 'var(--accent)' },
        ].map(s => (
          <div key={s.label} className={styles.miniStat}>
            <span className={styles.miniStatVal} style={{ color: s.color }}>{s.value}</span>
            <span className={styles.miniStatLabel}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.searchWrap}>
          <Search size={15} className={styles.searchIcon} />
          <input className={styles.searchInput} placeholder="Search projects..." value={query} onChange={e => setQuery(e.target.value)} />
        </div>
        <div className={styles.toolbarRight}>
          {(['all','on-track','at-risk','completed','planning'] as const).map(s => (
            <button key={s} className={`${styles.filterBtn} ${statusFilter === s ? styles.filterBtnActive : ''}`} onClick={() => setStatusFilter(s)}>
              {s === 'all' ? 'All' : STATUS_CONFIG[s as ProjectStatus]?.label || s}
            </button>
          ))}
          <div className={styles.viewToggle}>
            <button className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.viewBtnActive : ''}`} onClick={() => setViewMode('grid')}><LayoutGrid size={14} /></button>
            <button className={`${styles.viewBtn} ${viewMode === 'list' ? styles.viewBtnActive : ''}`} onClick={() => setViewMode('list')}><List size={14} /></button>
          </div>
        </div>
      </div>

      {/* Grid View */}
      {viewMode === 'grid' && (
        <div className={styles.projectGrid}>
          {filtered.map((p, i) => {
            const cfg = STATUS_CONFIG[p.status];
            const StatusIcon = cfg.Icon;
            return (
              <div key={p.id} className={styles.projectCard} style={{ animationDelay: `${i * 0.06}s` }}>
                {/* Top color bar */}
                <div className={styles.cardBar} style={{ background: cfg.color }} />

                <div className={styles.cardHeader}>
                  <span className={styles.cardPriority}>
                    <span className={`badge ${PRIORITY_MAP[p.priority]}`}>{p.priority} priority</span>
                  </span>
                  <span
                    className={styles.cardStatus}
                    style={{ background: cfg.bg, color: cfg.color }}
                  >
                    <StatusIcon size={11} />
                    {cfg.label}
                  </span>
                </div>

                <div className={styles.cardName}>{p.name}</div>
                <div className={styles.cardClient}>{p.client}</div>
                <div className={styles.cardDesc}>{p.description}</div>

                {/* Progress */}
                <div className={styles.cardProgress}>
                  <div className={styles.progressHeader}>
                    <span className={styles.progressLabel}>Progress</span>
                    <span className={styles.progressPct}>{p.progress}%</span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className={`progress-fill ${p.status === 'at-risk' ? 'progress-fill-warning' : p.status === 'completed' ? 'progress-fill-success' : ''}`}
                      style={{ width: `${p.progress}%` }}
                    />
                  </div>
                </div>

                {/* Footer */}
                <div className={styles.cardFooter}>
                  <div className={styles.teamAvatars}>
                    {p.team.slice(0, 3).map(name => (
                      <div key={name} className={`avatar avatar-sm ${av(name)}`} title={name}
                        style={{ marginLeft: '-6px', border: '2px solid white', fontSize: '0.6rem' }}>
                        {name[0]}
                      </div>
                    ))}
                    {p.team.length > 3 && (
                      <div className="avatar avatar-sm av-slate" style={{ marginLeft: '-6px', border: '2px solid white', fontSize: '0.6rem' }}>
                        +{p.team.length - 3}
                      </div>
                    )}
                  </div>
                  <div className={styles.cardMeta}>
                    <span><CheckSquare size={11} />{p.tasks.done}/{p.tasks.total}</span>
                    <span><Clock size={11} />{p.dueDate}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Project</th>
                <th>Client</th>
                <th>Status</th>
                <th>Progress</th>
                <th>Team</th>
                <th>Due Date</th>
                <th>Budget</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => {
                const cfg = STATUS_CONFIG[p.status];
                const StatusIcon = cfg.Icon;
                return (
                  <tr key={p.id} className={styles.tableRow}>
                    <td>
                      <div>
                        <div style={{ fontWeight: 600 }}>{p.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{p.description.slice(0, 50)}...</div>
                      </div>
                    </td>
                    <td style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>{p.client}</td>
                    <td>
                      <span style={{ display:'inline-flex', alignItems:'center', gap:4, background: cfg.bg, color: cfg.color, padding: '2px 8px', borderRadius: 99, fontWeight:700, fontSize:'0.75rem' }}>
                        <StatusIcon size={11} />{cfg.label}
                      </span>
                    </td>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:8, minWidth: 120 }}>
                        <div className="progress-bar" style={{ flex: 1 }}>
                          <div className={`progress-fill ${p.status === 'at-risk' ? 'progress-fill-warning' : ''}`} style={{ width: `${p.progress}%` }} />
                        </div>
                        <span style={{ fontSize:'0.75rem', fontWeight:700, color:'var(--text-secondary)' }}>{p.progress}%</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display:'flex', paddingLeft:6 }}>
                        {p.team.slice(0,3).map(name => (
                          <div key={name} className={`avatar avatar-sm ${av(name)}`} title={name} style={{ marginLeft:'-6px', border:'2px solid white', fontSize:'0.6rem' }}>{name[0]}</div>
                        ))}
                      </div>
                    </td>
                    <td style={{ fontSize:'0.8125rem', color:'var(--text-secondary)', whiteSpace:'nowrap' }}>{p.dueDate}</td>
                    <td style={{ fontWeight:700, color:'var(--accent)' }}>{p.budget}</td>
                    <td><ChevronRight size={15} style={{ color:'var(--text-tertiary)' }} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="empty-state">
          <CheckSquare className="empty-state-icon" />
          <div className="empty-state-title">No projects found</div>
          <div className="empty-state-desc">Try changing your search or filters.</div>
        </div>
      )}

      {/* Add Project Modal */}
      {showForm && (
        <div className={styles.modalOverlay} onClick={() => setShowForm(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <span className={styles.modalTitle}>New Project</span>
              <button className={styles.modalClose} onClick={() => setShowForm(false)}><X size={18} /></button>
            </div>
            <div className={styles.modalBody}>
              {['Project Name','Client','Budget','Due Date'].map(f => (
                <div key={f} className={styles.formGroup}>
                  <label className={styles.formLabel}>{f}</label>
                  <input className="input" placeholder={`Enter ${f.toLowerCase()}...`} type={f === 'Due Date' ? 'date' : 'text'} />
                </div>
              ))}
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Description</label>
                <textarea className="input" rows={3} placeholder="Project description..." style={{ resize: 'vertical' }} />
              </div>
              <div className={styles.modalActions}>
                <button className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={() => setShowForm(false)}><Plus size={14} /> Create Project</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectsPage;
