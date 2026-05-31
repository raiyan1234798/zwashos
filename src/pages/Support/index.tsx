import React, { useState } from 'react';
import {
  Plus, Search, AlertCircle, Clock, CheckCircle2, XCircle,
  MessageSquare, ChevronRight, X, Filter, User
} from 'lucide-react';
import styles from './Support.module.css';

type TicketStatus   = 'open' | 'in-progress' | 'resolved' | 'closed';
type TicketPriority = 'critical' | 'high' | 'medium' | 'low';

interface Ticket {
  id: string;
  subject: string;
  client: string;
  priority: TicketPriority;
  status: TicketStatus;
  assignee: string;
  created: string;
  updated: string;
  messages: number;
}

const TICKETS: Ticket[] = [
  { id: 'TKT-001', subject: 'Cannot access CRM dashboard after login',          client: 'Acme Corp',       priority: 'critical', status: 'open',        assignee: 'Ryan K.',   created: 'May 28', updated: '2h ago', messages: 5 },
  { id: 'TKT-002', subject: 'API rate limiting errors on bulk import',          client: 'TechFlow Inc',    priority: 'high',     status: 'in-progress', assignee: 'David L.',  created: 'May 27', updated: '5h ago', messages: 8 },
  { id: 'TKT-003', subject: 'Calendar not syncing with Google Calendar',        client: 'NovaStar Ltd',    priority: 'medium',   status: 'open',        assignee: 'Priya S.',  created: 'May 26', updated: '1d ago', messages: 3 },
  { id: 'TKT-004', subject: 'Report export generates empty PDF',                client: 'GlobalEdge',      priority: 'high',     status: 'in-progress', assignee: 'Ryan K.',   created: 'May 25', updated: '2d ago', messages: 6 },
  { id: 'TKT-005', subject: 'Email notifications not being sent',               client: 'BluePeak Co',     priority: 'medium',   status: 'resolved',    assignee: 'Aisha M.',  created: 'May 22', updated: '3d ago', messages: 12 },
  { id: 'TKT-006', subject: 'Lead card drag-and-drop broken on mobile',         client: 'Optix Media',     priority: 'low',      status: 'resolved',    assignee: 'Laura K.',  created: 'May 20', updated: '5d ago', messages: 4 },
  { id: 'TKT-007', subject: 'Invoice PDF template incorrect company address',   client: 'SunPath Analytics',priority: 'low',     status: 'closed',      assignee: 'Aisha M.',  created: 'May 15', updated: '1w ago', messages: 7 },
  { id: 'TKT-008', subject: 'Two-factor auth emails going to spam folder',      client: 'Acme Corp',       priority: 'critical', status: 'in-progress', assignee: 'David L.',  created: 'May 29', updated: '1h ago', messages: 2 },
];

const PRIORITY_CFG: Record<TicketPriority, { label:string; cls:string; color:string }> = {
  critical: { label:'Critical', cls:'badge badge-red',   color:'#ef4444' },
  high:     { label:'High',     cls:'badge badge-amber', color:'#f59e0b' },
  medium:   { label:'Medium',   cls:'badge badge-blue',  color:'#3b82f6' },
  low:      { label:'Low',      cls:'badge badge-gray',  color:'#9ca3af' },
};

const STATUS_CFG: Record<TicketStatus, { label:string; icon:React.ElementType; color:string }> = {
  'open':        { label:'Open',        icon: AlertCircle,   color:'#f59e0b' },
  'in-progress': { label:'In Progress', icon: Clock,         color:'#3b82f6' },
  'resolved':    { label:'Resolved',    icon: CheckCircle2,  color:'#10b981' },
  'closed':      { label:'Closed',      icon: XCircle,       color:'#9ca3af' },
};

const AVATAR_COLORS = ['av-blue','av-violet','av-rose','av-amber','av-emerald'];
function av(s: string) { return AVATAR_COLORS[(s||'A').charCodeAt(0) % AVATAR_COLORS.length]; }

const SupportPage: React.FC = () => {
  const [query,          setQuery]          = useState('');
  const [statusFilter,   setStatusFilter]   = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [showForm,       setShowForm]       = useState(false);

  const filtered = TICKETS
    .filter(t => statusFilter   === 'all' || t.status   === statusFilter)
    .filter(t => priorityFilter === 'all' || t.priority === priorityFilter)
    .filter(t =>
      t.subject.toLowerCase().includes(query.toLowerCase()) ||
      t.client.toLowerCase().includes(query.toLowerCase()) ||
      t.id.toLowerCase().includes(query.toLowerCase())
    );

  const stats = {
    open:       TICKETS.filter(t => t.status === 'open').length,
    inProgress: TICKETS.filter(t => t.status === 'in-progress').length,
    resolved:   TICKETS.filter(t => t.status === 'resolved').length,
    critical:   TICKETS.filter(t => t.priority === 'critical').length,
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Support</h1>
          <p className={styles.pageSubtitle}>{TICKETS.length} tickets · {stats.critical} critical</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> New Ticket
        </button>
      </div>

      {/* Stats */}
      <div className={styles.statsGrid}>
        {[
          { label:'Open',        value: stats.open,       color:'#f59e0b', icon: AlertCircle  },
          { label:'In Progress', value: stats.inProgress, color:'#3b82f6', icon: Clock        },
          { label:'Resolved',    value: stats.resolved,   color:'#10b981', icon: CheckCircle2 },
          { label:'Critical',    value: stats.critical,   color:'#ef4444', icon: AlertCircle  },
        ].map(s => {
          const Icon = s.icon;
          return (
            <div key={s.label} className={styles.statCard}>
              <div className={styles.statIcon} style={{ background: `${s.color}15` }}>
                <Icon size={18} color={s.color} />
              </div>
              <div>
                <div className={styles.statValue} style={{ color: s.color }}>{s.value}</div>
                <div className={styles.statLabel}>{s.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.searchWrap}>
          <Search size={15} className={styles.searchIcon} />
          <input className={styles.searchInput} placeholder="Search tickets..." value={query} onChange={e => setQuery(e.target.value)} />
        </div>
        <div className={styles.toolbarRight}>
          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}><Filter size={12} /> Status:</span>
            {(['all','open','in-progress','resolved','closed'] as const).map(s => (
              <button key={s} className={`${styles.filterBtn} ${statusFilter === s ? styles.filterBtnActive : ''}`} onClick={() => setStatusFilter(s)}>
                {s === 'all' ? 'All' : STATUS_CFG[s as TicketStatus]?.label || s}
              </button>
            ))}
          </div>
          <div className={styles.filterGroup}>
            <span className={styles.filterLabel}>Priority:</span>
            {(['all','critical','high','medium','low'] as const).map(p => (
              <button key={p} className={`${styles.filterBtn} ${priorityFilter === p ? styles.filterBtnActive : ''}`} onClick={() => setPriorityFilter(p)}>
                {p === 'all' ? 'All' : PRIORITY_CFG[p as TicketPriority]?.label || p}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tickets Table */}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Ticket ID</th>
              <th>Subject</th>
              <th>Client</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Assignee</th>
              <th>Updated</th>
              <th>Msgs</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((ticket, i) => {
              const pCfg = PRIORITY_CFG[ticket.priority];
              const sCfg = STATUS_CFG[ticket.status];
              const SIcon = sCfg.icon;
              return (
                <tr key={ticket.id} className={styles.tableRow} style={{ animationDelay: `${i * 0.03}s` }}>
                  <td style={{ fontFamily:'monospace', fontSize:'0.8125rem', color:'var(--accent)', fontWeight:700 }}>
                    {ticket.id}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, maxWidth: 280 }}>{ticket.subject}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: 2 }}>
                      Created {ticket.created}
                    </div>
                  </td>
                  <td style={{ fontWeight:500 }}>{ticket.client}</td>
                  <td><span className={pCfg.cls}>{pCfg.label}</span></td>
                  <td>
                    <span style={{ display:'inline-flex', alignItems:'center', gap:4, color:sCfg.color, fontWeight:600, fontSize:'0.8125rem' }}>
                      <SIcon size={13} /> {sCfg.label}
                    </span>
                  </td>
                  <td>
                    <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                      <div className={`avatar avatar-sm ${av(ticket.assignee)}`}>{ticket.assignee[0]}</div>
                      <span style={{ fontSize:'0.8125rem', fontWeight:500 }}>{ticket.assignee}</span>
                    </div>
                  </td>
                  <td style={{ fontSize:'0.8125rem', color:'var(--text-tertiary)', whiteSpace:'nowrap' }}>{ticket.updated}</td>
                  <td>
                    <span style={{ display:'inline-flex', alignItems:'center', gap:3, fontSize:'0.8125rem', color:'var(--text-secondary)' }}>
                      <MessageSquare size={12} /> {ticket.messages}
                    </span>
                  </td>
                  <td><ChevronRight size={15} style={{ color:'var(--text-tertiary)' }} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="empty-state" style={{ padding: '3rem' }}>
            <CheckCircle2 className="empty-state-icon" />
            <div className="empty-state-title">No tickets found</div>
            <div className="empty-state-desc">Adjust your filters or all tickets may be resolved!</div>
          </div>
        )}
      </div>

      {/* New Ticket Modal */}
      {showForm && (
        <div className={styles.modalOverlay} onClick={() => setShowForm(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <span className={styles.modalTitle}>New Support Ticket</span>
              <button className={styles.modalClose} onClick={() => setShowForm(false)}><X size={18} /></button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Subject</label>
                <input className="input" placeholder="Briefly describe the issue..." />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Client</label>
                <input className="input" placeholder="Client name..." />
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem' }}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Priority</label>
                  <select className="input">
                    <option>Critical</option><option>High</option><option>Medium</option><option>Low</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Assigned To</label>
                  <select className="input">
                    <option>Ryan K.</option><option>Aisha M.</option><option>David L.</option><option>Priya S.</option>
                  </select>
                </div>
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Description</label>
                <textarea className="input" rows={4} placeholder="Detailed description of the issue..." style={{ resize:'vertical' }} />
              </div>
              <div className={styles.modalActions}>
                <button className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={() => setShowForm(false)}><Plus size={14} /> Create Ticket</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupportPage;
