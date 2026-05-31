import React, { useState, useMemo } from 'react';
import {
  Search, Plus, LayoutGrid, List, Filter, MoreHorizontal,
  Mail, Phone, Building2, TrendingUp, TrendingDown, ChevronDown, X
} from 'lucide-react';
import styles from './Clients.module.css';

const AVATAR_COLORS = ['av-blue','av-violet','av-rose','av-amber','av-emerald','av-slate','av-black'];
function av(seed: string) { return AVATAR_COLORS[(seed || 'A').charCodeAt(0) % AVATAR_COLORS.length]; }

interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  dealValue: string;
  dealNum: number;
  health: number;
  status: 'active' | 'at-risk' | 'churned';
  since: string;
  industry: string;
  lastContact: string;
}

const CLIENTS: Client[] = [
  { id: '1', name: 'Sarah Chen',    company: 'Acme Corp',       email: 'sarah@acme.com',       phone: '+1 555 0101', dealValue: '$48,000', dealNum: 48000, health: 98, status: 'active',   since: 'Jan 2024', industry: 'Technology',    lastContact: '2 days ago' },
  { id: '2', name: 'James Porter',  company: 'TechFlow Inc',    email: 'james@techflow.io',    phone: '+1 555 0202', dealValue: '$35,500', dealNum: 35500, health: 91, status: 'active',   since: 'Mar 2024', industry: 'SaaS',          lastContact: '1 day ago' },
  { id: '3', name: 'Mia Tanaka',    company: 'NovaStar Ltd',    email: 'mia@novastar.co',      phone: '+1 555 0303', dealValue: '$22,800', dealNum: 22800, health: 76, status: 'at-risk',  since: 'Feb 2024', industry: 'Consulting',    lastContact: '5 days ago' },
  { id: '4', name: 'David Lowe',    company: 'GlobalEdge',      email: 'david@globaledge.com', phone: '+1 555 0404', dealValue: '$19,200', dealNum: 19200, health: 88, status: 'active',   since: 'Apr 2024', industry: 'Finance',       lastContact: '3 days ago' },
  { id: '5', name: 'Priya Nair',    company: 'BluePeak Co',     email: 'priya@bluepeak.co',    phone: '+1 555 0505', dealValue: '$14,750', dealNum: 14750, health: 62, status: 'at-risk',  since: 'May 2024', industry: 'Retail',        lastContact: '8 days ago' },
  { id: '6', name: 'Tom Erikson',   company: 'Zenith Systems',  email: 'tom@zenith.io',        phone: '+1 555 0606', dealValue: '$11,400', dealNum: 11400, health: 44, status: 'churned',  since: 'Nov 2023', industry: 'Manufacturing',  lastContact: '3 weeks ago' },
  { id: '7', name: 'Laura Kim',     company: 'Optix Media',     email: 'laura@optix.com',      phone: '+1 555 0707', dealValue: '$9,850',  dealNum: 9850,  health: 95, status: 'active',   since: 'Jun 2024', industry: 'Media',         lastContact: 'Today' },
  { id: '8', name: 'Carlos Vega',   company: 'SunPath Analytics',email: 'carlos@sunpath.ai',   phone: '+1 555 0808', dealValue: '$7,200',  dealNum: 7200,  health: 80, status: 'active',   since: 'Jul 2024', industry: 'Data / AI',     lastContact: 'Yesterday' },
];

const StatusBadge = ({ status }: { status: string }) => {
  const map: Record<string, string> = { active: 'badge badge-green', 'at-risk': 'badge badge-amber', churned: 'badge badge-red' };
  const labels: Record<string, string> = { active: 'Active', 'at-risk': 'At Risk', churned: 'Churned' };
  return <span className={map[status] || 'badge badge-gray'}>{labels[status] || status}</span>;
};

const ClientsPage: React.FC = () => {
  const [query,     setQuery]    = useState('');
  const [viewMode,  setViewMode] = useState<'grid' | 'list'>('list');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [expanded,  setExpanded] = useState<string | null>(null);
  const [showForm,  setShowForm] = useState(false);

  const filtered = useMemo(() => {
    return CLIENTS
      .filter(c => statusFilter === 'all' || c.status === statusFilter)
      .filter(c =>
        c.name.toLowerCase().includes(query.toLowerCase()) ||
        c.company.toLowerCase().includes(query.toLowerCase()) ||
        c.email.toLowerCase().includes(query.toLowerCase())
      );
  }, [query, statusFilter]);

  const stats = {
    total:   CLIENTS.length,
    active:  CLIENTS.filter(c => c.status === 'active').length,
    atRisk:  CLIENTS.filter(c => c.status === 'at-risk').length,
    revenue: CLIENTS.reduce((s, c) => s + c.dealNum, 0),
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Clients</h1>
          <p className={styles.pageSubtitle}>{filtered.length} of {CLIENTS.length} clients shown</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> Add Client
        </button>
      </div>

      {/* Stats Row */}
      <div className={styles.statsRow}>
        <div className={styles.miniStat}>
          <span className={styles.miniStatVal}>{stats.total}</span>
          <span className={styles.miniStatLabel}>Total Clients</span>
        </div>
        <div className={styles.miniStat}>
          <span className={styles.miniStatVal} style={{ color: 'var(--success)' }}>{stats.active}</span>
          <span className={styles.miniStatLabel}>Active</span>
        </div>
        <div className={styles.miniStat}>
          <span className={styles.miniStatVal} style={{ color: 'var(--warning)' }}>{stats.atRisk}</span>
          <span className={styles.miniStatLabel}>At Risk</span>
        </div>
        <div className={styles.miniStat}>
          <span className={styles.miniStatVal} style={{ color: 'var(--accent)' }}>
            ${(stats.revenue / 1000).toFixed(0)}K
          </span>
          <span className={styles.miniStatLabel}>Total Revenue</span>
        </div>
      </div>

      {/* Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.searchWrap}>
          <Search size={15} className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            placeholder="Search clients..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          {query && (
            <button className={styles.clearBtn} onClick={() => setQuery('')}><X size={14} /></button>
          )}
        </div>

        <div className={styles.toolbarRight}>
          {/* Status filter */}
          {(['all','active','at-risk','churned'] as const).map(s => (
            <button
              key={s}
              className={`${styles.filterBtn} ${statusFilter === s ? styles.filterBtnActive : ''}`}
              onClick={() => setStatusFilter(s)}
            >
              {s === 'all' ? 'All' : s === 'at-risk' ? 'At Risk' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}

          {/* View toggle */}
          <div className={styles.viewToggle}>
            <button className={`${styles.viewBtn} ${viewMode === 'list' ? styles.viewBtnActive : ''}`} onClick={() => setViewMode('list')}>
              <List size={14} />
            </button>
            <button className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.viewBtnActive : ''}`} onClick={() => setViewMode('grid')}>
              <LayoutGrid size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* List View */}
      {viewMode === 'list' && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Client</th>
                <th>Industry</th>
                <th>Deal Value</th>
                <th>Health</th>
                <th>Status</th>
                <th>Last Contact</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(client => (
                <React.Fragment key={client.id}>
                  <tr
                    className={`${styles.tableRow} ${expanded === client.id ? styles.tableRowExpanded : ''}`}
                    onClick={() => setExpanded(expanded === client.id ? null : client.id)}
                  >
                    <td>
                      <div className={styles.clientCell}>
                        <div className={`avatar avatar-md ${av(client.name)}`}>{client.name[0]}</div>
                        <div>
                          <div className={styles.clientName}>{client.name}</div>
                          <div className={styles.clientCompany}>
                            <Building2 size={11} />{client.company}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td><span className="badge badge-gray">{client.industry}</span></td>
                    <td className={styles.dealValue}>{client.dealValue}</td>
                    <td>
                      <div className={styles.healthCell}>
                        <div className="progress-bar" style={{ width: 70 }}>
                          <div
                            className={`progress-fill ${client.health >= 85 ? '' : client.health >= 70 ? 'progress-fill-warning' : 'progress-fill-error'}`}
                            style={{ width: `${client.health}%` }}
                          />
                        </div>
                        <span className={styles.healthNum}>{client.health}</span>
                      </div>
                    </td>
                    <td><StatusBadge status={client.status} /></td>
                    <td className={styles.lastContact}>{client.lastContact}</td>
                    <td>
                      <ChevronDown
                        size={16}
                        className={styles.expandIcon}
                        style={{ transform: expanded === client.id ? 'rotate(180deg)' : 'none' }}
                      />
                    </td>
                  </tr>

                  {/* Expanded row */}
                  {expanded === client.id && (
                    <tr className={styles.expandedRow}>
                      <td colSpan={7}>
                        <div className={styles.expandedContent}>
                          <div className={styles.expandedGrid}>
                            <div className={styles.expandedItem}>
                              <Mail size={13} className={styles.expandedIcon} />
                              <div>
                                <div className={styles.expandedLabel}>Email</div>
                                <a href={`mailto:${client.email}`} className={styles.expandedValue} style={{ color: 'var(--accent)' }}>
                                  {client.email}
                                </a>
                              </div>
                            </div>
                            <div className={styles.expandedItem}>
                              <Phone size={13} className={styles.expandedIcon} />
                              <div>
                                <div className={styles.expandedLabel}>Phone</div>
                                <div className={styles.expandedValue}>{client.phone}</div>
                              </div>
                            </div>
                            <div className={styles.expandedItem}>
                              <Building2 size={13} className={styles.expandedIcon} />
                              <div>
                                <div className={styles.expandedLabel}>Customer Since</div>
                                <div className={styles.expandedValue}>{client.since}</div>
                              </div>
                            </div>
                            <div className={styles.expandedItem}>
                              <TrendingUp size={13} className={styles.expandedIcon} />
                              <div>
                                <div className={styles.expandedLabel}>Health Score</div>
                                <div className={styles.expandedValue}>{client.health}/100</div>
                              </div>
                            </div>
                          </div>
                          <div className={styles.expandedActions}>
                            <button className="btn btn-secondary btn-sm"><Mail size={13} /> Send Email</button>
                            <button className="btn btn-secondary btn-sm"><Phone size={13} /> Call</button>
                            <button className="btn btn-primary btn-sm"><Plus size={13} /> Log Activity</button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="empty-state" style={{ padding: '3rem' }}>
              <Building2 className="empty-state-icon" />
              <div className="empty-state-title">No clients found</div>
              <div className="empty-state-desc">Try adjusting your search or filter criteria.</div>
            </div>
          )}
        </div>
      )}

      {/* Grid View */}
      {viewMode === 'grid' && (
        <div className={styles.clientGrid}>
          {filtered.map((client, i) => (
            <div
              key={client.id}
              className={styles.clientCard}
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <div className={styles.cardTop}>
                <div className={`avatar avatar-lg ${av(client.name)}`}>{client.name[0]}</div>
                <StatusBadge status={client.status} />
              </div>
              <div className={styles.cardName}>{client.name}</div>
              <div className={styles.cardCompany}><Building2 size={12} />{client.company}</div>
              <div className={styles.cardDeal}>{client.dealValue}</div>
              <div className={styles.cardHealth}>
                <div className="progress-bar">
                  <div
                    className={`progress-fill ${client.health >= 85 ? '' : client.health >= 70 ? 'progress-fill-warning' : 'progress-fill-error'}`}
                    style={{ width: `${client.health}%` }}
                  />
                </div>
                <span className={styles.healthNum}>{client.health}/100</span>
              </div>
              <div className={styles.cardMeta}>{client.industry} · Since {client.since}</div>
              <div className={styles.cardActions}>
                <button className="btn btn-ghost btn-sm" style={{ flex: 1 }}><Mail size={13} /></button>
                <button className="btn btn-ghost btn-sm" style={{ flex: 1 }}><Phone size={13} /></button>
                <button className="btn btn-ghost btn-sm" style={{ flex: 1 }}><MoreHorizontal size={13} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Client Modal */}
      {showForm && (
        <div className={styles.modalOverlay} onClick={() => setShowForm(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <span className={styles.modalTitle}>Add New Client</span>
              <button className={styles.modalClose} onClick={() => setShowForm(false)}><X size={18} /></button>
            </div>
            <div className={styles.modalBody}>
              {[
                { label: 'Full Name', placeholder: 'e.g. Sarah Chen', type: 'text' },
                { label: 'Company',   placeholder: 'e.g. Acme Corp',  type: 'text' },
                { label: 'Email',     placeholder: 'email@company.com', type: 'email' },
                { label: 'Phone',     placeholder: '+1 555 0000', type: 'tel' },
                { label: 'Deal Value',placeholder: '$0', type: 'text' },
              ].map(f => (
                <div key={f.label} className={styles.formGroup}>
                  <label className={styles.formLabel}>{f.label}</label>
                  <input className="input" type={f.type} placeholder={f.placeholder} />
                </div>
              ))}
              <div className={styles.modalActions}>
                <button className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={() => setShowForm(false)}>
                  <Plus size={14} /> Add Client
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientsPage;
