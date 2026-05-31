import React, { useState } from 'react';
import {
  DollarSign, TrendingUp, TrendingDown, ArrowUpRight,
  FileText, CheckCircle2, Clock, AlertCircle, Plus, X, Download
} from 'lucide-react';
import styles from './Finance.module.css';

type InvoiceStatus = 'paid' | 'pending' | 'overdue';

interface Invoice {
  id: string;
  client: string;
  amount: string;
  amountNum: number;
  status: InvoiceStatus;
  date: string;
  dueDate: string;
  description: string;
}

const INVOICES: Invoice[] = [
  { id: 'INV-001', client: 'Acme Corp',       amount: '$12,000', amountNum: 12000, status: 'paid',    date: 'May 01', dueDate: 'May 15', description: 'Q2 CRM Dashboard Redesign — Phase 1' },
  { id: 'INV-002', client: 'TechFlow Inc',    amount: '$8,500',  amountNum: 8500,  status: 'pending', date: 'May 10', dueDate: 'Jun 01', description: 'API Integration Suite — Milestone 2' },
  { id: 'INV-003', client: 'NovaStar Ltd',    amount: '$5,800',  amountNum: 5800,  status: 'overdue', date: 'Apr 20', dueDate: 'May 05', description: 'Mobile App Wireframes & Prototype' },
  { id: 'INV-004', client: 'GlobalEdge',      amount: '$9,200',  amountNum: 9200,  status: 'paid',    date: 'May 05', dueDate: 'May 20', description: 'Data Analytics Pipeline — Delivery' },
  { id: 'INV-005', client: 'Optix Media',     amount: '$3,500',  amountNum: 3500,  status: 'pending', date: 'May 15', dueDate: 'Jun 10', description: 'Brand & Marketing Site — Initial Design' },
  { id: 'INV-006', client: 'BluePeak Co',     amount: '$7,200',  amountNum: 7200,  status: 'overdue', date: 'Apr 28', dueDate: 'May 13', description: 'Security Audit Report & Recommendations' },
  { id: 'INV-007', client: 'Acme Corp',       amount: '$6,400',  amountNum: 6400,  status: 'paid',    date: 'May 20', dueDate: 'Jun 05', description: 'Q2 CRM Dashboard — Phase 2' },
  { id: 'INV-008', client: 'SunPath Analytics',amount: '$4,100', amountNum: 4100,  status: 'paid',    date: 'May 22', dueDate: 'Jun 06', description: 'Monthly Retainer — May 2026' },
];

const MONTHLY_REVENUE = [
  { month: 'Nov', value: 82000, max: 130000 },
  { month: 'Dec', value: 95000, max: 130000 },
  { month: 'Jan', value: 88000, max: 130000 },
  { month: 'Feb', value: 104000, max: 130000 },
  { month: 'Mar', value: 115000, max: 130000 },
  { month: 'Apr', value: 108000, max: 130000 },
  { month: 'May', value: 124500, max: 130000 },
];

const EXPENSES = [
  { label: 'Payroll',       pct: 45, color: '#3b82f6' },
  { label: 'Infrastructure',pct: 18, color: '#8b5cf6' },
  { label: 'Marketing',     pct: 14, color: '#06b6d4' },
  { label: 'Operations',    pct: 13, color: '#10b981' },
  { label: 'Other',         pct: 10, color: '#f59e0b' },
];

const STATUS_CFG: Record<InvoiceStatus, { icon: React.ElementType; label: string; cls: string }> = {
  paid:    { icon: CheckCircle2, label: 'Paid',    cls: 'badge badge-green' },
  pending: { icon: Clock,        label: 'Pending', cls: 'badge badge-amber' },
  overdue: { icon: AlertCircle,  label: 'Overdue', cls: 'badge badge-red'   },
};

const FinancePage: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);

  const filtered = INVOICES.filter(i => statusFilter === 'all' || i.status === statusFilter);

  const totalRevenue   = INVOICES.filter(i => i.status === 'paid').reduce((s, i) => s + i.amountNum, 0);
  const outstanding    = INVOICES.filter(i => i.status !== 'paid').reduce((s, i) => s + i.amountNum, 0);
  const overdueAmount  = INVOICES.filter(i => i.status === 'overdue').reduce((s, i) => s + i.amountNum, 0);

  // Build donut CSS gradient
  const donutSegments = EXPENSES.reduce((acc, e) => {
    const start = acc.length > 0 ? acc[acc.length - 1].end : 0;
    const end = start + e.pct;
    acc.push({ ...e, start, end });
    return acc;
  }, [] as (typeof EXPENSES[0] & { start: number; end: number })[]);
  const conicGradient = donutSegments
    .map(s => `${s.color} ${s.start}% ${s.end}%`)
    .join(', ');

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Finance & BI</h1>
          <p className={styles.pageSubtitle}>Revenue · Invoices · Expense breakdown</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-secondary"><Download size={15} /> Export</button>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}><Plus size={15} /> New Invoice</button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiLabel}>MRR</span>
            <div className={styles.kpiIcon} style={{ background: 'rgba(59,130,246,0.1)' }}>
              <DollarSign size={18} color="#3b82f6" />
            </div>
          </div>
          <div className={styles.kpiValue}>$124,500</div>
          <div className={styles.kpiTrend} style={{ color: 'var(--success)' }}>
            <TrendingUp size={13} /> +5.2% vs last month
          </div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiLabel}>Collected</span>
            <div className={styles.kpiIcon} style={{ background: 'rgba(16,185,129,0.1)' }}>
              <CheckCircle2 size={18} color="#10b981" />
            </div>
          </div>
          <div className={styles.kpiValue}>${(totalRevenue / 1000).toFixed(1)}K</div>
          <div className={styles.kpiTrend} style={{ color: 'var(--success)' }}>
            <TrendingUp size={13} /> {INVOICES.filter(i => i.status === 'paid').length} invoices paid
          </div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiLabel}>Outstanding</span>
            <div className={styles.kpiIcon} style={{ background: 'rgba(245,158,11,0.1)' }}>
              <Clock size={18} color="#f59e0b" />
            </div>
          </div>
          <div className={styles.kpiValue}>${(outstanding / 1000).toFixed(1)}K</div>
          <div className={styles.kpiTrend} style={{ color: 'var(--warning)' }}>
            <Clock size={13} /> {INVOICES.filter(i => i.status === 'pending').length} pending invoices
          </div>
        </div>
        <div className={styles.kpiCard}>
          <div className={styles.kpiTop}>
            <span className={styles.kpiLabel}>Overdue</span>
            <div className={styles.kpiIcon} style={{ background: 'rgba(239,68,68,0.1)' }}>
              <AlertCircle size={18} color="#ef4444" />
            </div>
          </div>
          <div className={styles.kpiValue} style={{ color: 'var(--error)' }}>${(overdueAmount / 1000).toFixed(1)}K</div>
          <div className={styles.kpiTrend} style={{ color: 'var(--error)' }}>
            <TrendingDown size={13} /> {INVOICES.filter(i => i.status === 'overdue').length} overdue invoices
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className={styles.chartsRow}>
        {/* Revenue Bar Chart */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <div>
              <div className={styles.chartTitle}>Monthly Revenue</div>
              <div className={styles.chartSub}>Last 7 months</div>
            </div>
            <span className="badge badge-blue" style={{ fontSize: '0.75rem' }}>
              <TrendingUp size={11} /> +8.2%
            </span>
          </div>

          <div className={styles.barChart}>
            {MONTHLY_REVENUE.map((item, i) => {
              const heightPct = (item.value / item.max) * 100;
              const isLast    = i === MONTHLY_REVENUE.length - 1;
              return (
                <div key={item.month} className={styles.barGroup} title={`$${(item.value/1000).toFixed(0)}K`}>
                  <div className={styles.barTrack}>
                    <div
                      className={`${styles.barFill} ${isLast ? styles.barFillActive : ''}`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className={styles.barLabel}>{item.month}</span>
                  {isLast && (
                    <span className={styles.barValue}>${(item.value/1000).toFixed(0)}K</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Expense Donut */}
        <div className={styles.chartCard} style={{ flex: '0 0 280px' }}>
          <div className={styles.chartHeader}>
            <div>
              <div className={styles.chartTitle}>Expense Breakdown</div>
              <div className={styles.chartSub}>May 2026</div>
            </div>
          </div>

          <div className={styles.donutWrapper}>
            <div
              className={styles.donut}
              style={{ background: `conic-gradient(${conicGradient})` }}
            >
              <div className={styles.donutHole}>
                <span className={styles.donutVal}>$38K</span>
                <span className={styles.donutLabel}>Total Costs</span>
              </div>
            </div>
          </div>

          <div className={styles.legendList}>
            {EXPENSES.map(e => (
              <div key={e.label} className={styles.legendItem}>
                <span className={styles.legendDot} style={{ background: e.color }} />
                <span className={styles.legendLabel}>{e.label}</span>
                <span className={styles.legendPct}>{e.pct}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Invoices Table */}
      <div className={styles.invoicesSection}>
        <div className={styles.invoicesHeader}>
          <div>
            <div className={styles.chartTitle}>Invoices</div>
            <div className={styles.chartSub}>{filtered.length} of {INVOICES.length} shown</div>
          </div>
          <div style={{ display:'flex', gap:'0.375rem' }}>
            {(['all','paid','pending','overdue'] as const).map(s => (
              <button key={s} className={`${styles.filterBtn} ${statusFilter === s ? styles.filterBtnActive : ''}`} onClick={() => setStatusFilter(s)}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="table-container" style={{ borderRadius: 0, border: 'none', boxShadow: 'none' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Client</th>
                <th>Description</th>
                <th>Date</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Amount</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(inv => {
                const cfg = STATUS_CFG[inv.status];
                const Icon = cfg.icon;
                return (
                  <tr key={inv.id}>
                    <td style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: '0.8125rem', color: 'var(--accent)' }}>
                      {inv.id}
                    </td>
                    <td style={{ fontWeight: 600 }}>{inv.client}</td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem', maxWidth: 220 }}>
                      <span style={{ display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {inv.description}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-tertiary)', fontSize: '0.8125rem' }}>{inv.date}</td>
                    <td style={{ color: inv.status === 'overdue' ? 'var(--error)' : 'var(--text-tertiary)', fontSize: '0.8125rem', fontWeight: inv.status === 'overdue' ? 600 : 400 }}>
                      {inv.dueDate}
                    </td>
                    <td>
                      <span className={cfg.cls} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Icon size={11} /> {cfg.label}
                      </span>
                    </td>
                    <td style={{ fontWeight: 700, color: inv.status === 'paid' ? 'var(--success)' : inv.status === 'overdue' ? 'var(--error)' : 'var(--text-primary)' }}>
                      {inv.amount}
                    </td>
                    <td>
                      <button className="btn btn-ghost btn-sm"><FileText size={13} /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Invoice Modal */}
      {showForm && (
        <div className={styles.modalOverlay} onClick={() => setShowForm(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <span className={styles.modalTitle}>New Invoice</span>
              <button className={styles.modalClose} onClick={() => setShowForm(false)}><X size={18} /></button>
            </div>
            <div className={styles.modalBody}>
              {['Client','Description','Amount','Due Date'].map(f => (
                <div key={f} className={styles.formGroup}>
                  <label className={styles.formLabel}>{f}</label>
                  <input className="input" placeholder={`Enter ${f.toLowerCase()}...`} type={f === 'Due Date' ? 'date' : 'text'} />
                </div>
              ))}
              <div className={styles.modalActions}>
                <button className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={() => setShowForm(false)}><Plus size={14} /> Create Invoice</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FinancePage;
