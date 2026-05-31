import React, { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { SortableWidget } from './SortableWidget';
import {
  TrendingUp, TrendingDown, DollarSign, Users, Target, Activity,
  Plus, ArrowRight, Calendar, MessageSquare, UserPlus, FileText,
  Clock, Video, Phone
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import styles from './Dashboard.module.css';

/* ── helpers ── */
function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function formatDate() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
}

const AVATAR_COLORS = ['av-blue','av-violet','av-rose','av-amber','av-emerald','av-slate','av-black'];
function avatarColor(seed: string) {
  return AVATAR_COLORS[(seed || '').charCodeAt(0) % AVATAR_COLORS.length];
}

/* ── data ── */
const KPI_CARDS = [
  {
    id: 'revenue',
    icon: DollarSign,
    label: 'Revenue Today',
    value: '$4,250',
    trend: '+12.4%',
    isUp: true,
    iconBg: 'rgba(59,130,246,0.1)',
    iconColor: '#3b82f6',
    bars: [45, 60, 40, 75, 55, 80, 95],
  },
  {
    id: 'mrr',
    icon: TrendingUp,
    label: 'MRR',
    value: '$124.5K',
    trend: '+5.2%',
    isUp: true,
    iconBg: 'rgba(16,185,129,0.1)',
    iconColor: '#10b981',
    bars: [60, 65, 70, 68, 72, 80, 85],
  },
  {
    id: 'leads',
    icon: Users,
    label: 'Active Leads',
    value: '342',
    trend: '-2.1%',
    isUp: false,
    iconBg: 'rgba(245,158,11,0.1)',
    iconColor: '#f59e0b',
    bars: [80, 75, 82, 78, 70, 65, 60],
  },
  {
    id: 'health',
    icon: Target,
    label: 'Client Health',
    value: '94/100',
    trend: '+1.0%',
    isUp: true,
    iconBg: 'rgba(139,92,246,0.1)',
    iconColor: '#8b5cf6',
    bars: [88, 90, 87, 92, 91, 93, 94],
  },
];

const PIPELINE_DATA = [
  { label: 'Lead Added',     value: 342, max: 342, color: '#94a3b8' },
  { label: 'Contacted',      value: 210, max: 342, color: '#60a5fa' },
  { label: 'Interested',     value: 142, max: 342, color: '#3b82f6' },
  { label: 'Demo Scheduled', value: 87,  max: 342, color: '#06b6d4' },
  { label: 'Won',            value: 48,  max: 342, color: '#10b981' },
];

const ACTIVITIES = [
  { name: 'Aisha M.',   action: 'closed a deal with', target: 'Acme Corp', time: '2m ago',  color: 'av-blue' },
  { name: 'Ryan K.',    action: 'scheduled a demo for', target: 'TechFlow Inc', time: '18m ago', color: 'av-emerald' },
  { name: 'Priya S.',   action: 'added new lead', target: 'NovaStar', time: '1h ago',   color: 'av-rose' },
  { name: 'David L.',   action: 'updated status of', target: 'GlobalEdge', time: '3h ago',  color: 'av-violet' },
  { name: 'System',     action: 'auto-synced', target: '14 contacts', time: '6h ago',  color: 'av-slate' },
];

const TOP_CLIENTS = [
  { name: 'Acme Corp',      health: 98, value: '$48,000',  status: 'active',  initials: 'AC' },
  { name: 'TechFlow Inc',   health: 91, value: '$35,500',  status: 'active',  initials: 'TF' },
  { name: 'NovaStar Ltd',   health: 76, value: '$22,800',  status: 'at-risk', initials: 'NS' },
  { name: 'GlobalEdge',     health: 88, value: '$19,200',  status: 'active',  initials: 'GE' },
  { name: 'BluePeak Co',    health: 62, value: '$14,750',  status: 'at-risk', initials: 'BP' },
];

const MEETINGS = [
  { hour: '09', ampm: 'AM', title: 'Strategy Review — Acme Corp',  type: 'Video Call', attendees: 4, color: '#3b82f6' },
  { hour: '11', ampm: 'AM', title: 'Product Demo — TechFlow',      type: 'Demo',       attendees: 2, color: '#8b5cf6' },
  { hour: '02', ampm: 'PM', title: 'Onboarding Call — NovaStar',   type: 'Call',       attendees: 3, color: '#10b981' },
];

const QUICK_ACTIONS = [
  { icon: UserPlus,      label: 'Add Lead',     color: '#3b82f6', bg: 'rgba(59,130,246,0.1)',   to: '/crm' },
  { icon: Calendar,      label: 'Schedule',     color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)',   to: '/calendar' },
  { icon: FileText,      label: 'New Invoice',  color: '#10b981', bg: 'rgba(16,185,129,0.1)',   to: '/finance' },
  { icon: MessageSquare, label: 'Message',      color: '#f59e0b', bg: 'rgba(245,158,11,0.1)',   to: '/chat' },
];

/* ── component ── */
const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [widgets, setWidgets] = useState(KPI_CARDS.map(k => k.id));

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setWidgets(items => {
        const oldIdx = items.indexOf(active.id as string);
        const newIdx = items.indexOf(over.id as string);
        return arrayMove(items, oldIdx, newIdx);
      });
    }
  };

  const orderedKPIs = widgets.map(id => KPI_CARDS.find(k => k.id === id)!).filter(Boolean);

  const healthBadge = (status: string) => {
    if (status === 'active') return <span className="badge badge-green">Active</span>;
    if (status === 'at-risk') return <span className="badge badge-amber">At Risk</span>;
    return <span className="badge badge-red">Churned</span>;
  };

  const meetingIcon = (type: string) => {
    if (type === 'Video Call') return <Video size={12} />;
    if (type === 'Demo')       return <Activity size={12} />;
    return <Phone size={12} />;
  };

  return (
    <div className={styles.dashboard}>

      {/* Greeting Banner */}
      <div className={styles.greetingBanner}>
        <div className={styles.greetingLeft}>
          <div className={styles.greetingText}>
            {getGreeting()} 👋
          </div>
          <div className={styles.greetingSubtext}>
            <Clock size={13} />
            {formatDate()}
          </div>
        </div>
        <div className={styles.greetingRight}>
          <div className={styles.quickStat}>
            <div className={styles.quickStatValue}>3</div>
            <div className={styles.quickStatLabel}>Meetings Today</div>
          </div>
          <div className={styles.quickStat}>
            <div className={styles.quickStatValue}>12</div>
            <div className={styles.quickStatLabel}>Tasks Due</div>
          </div>
          <div className={styles.quickStat}>
            <div className={styles.quickStatValue}>94%</div>
            <div className={styles.quickStatLabel}>Health Score</div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <section>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionHeaderLeft}>
            <span className={styles.sectionTitle}>Key Metrics</span>
            <span className={styles.sectionSubtitle}>Drag to reorder · Updated just now</span>
          </div>
          <button className="btn btn-secondary btn-sm">
            <Plus size={14} /> Add Widget
          </button>
        </div>

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={widgets} strategy={rectSortingStrategy}>
            <div className={styles.kpiGrid}>
              {orderedKPIs.map(kpi => {
                const Icon = kpi.icon;
                return (
                  <SortableWidget key={kpi.id} id={kpi.id}>
                    <div className={styles.kpiCard}>
                      <div className={styles.kpiCardTop}>
                        <div>
                          <div className={styles.kpiLabel}>{kpi.label}</div>
                          <div className={styles.kpiValue}>{kpi.value}</div>
                        </div>
                        <div
                          className={styles.kpiIcon}
                          style={{ background: kpi.iconBg }}
                        >
                          <Icon size={20} color={kpi.iconColor} />
                        </div>
                      </div>

                      {/* Mini sparkline */}
                      <div className={styles.miniBar}>
                        {kpi.bars.map((h, i) => (
                          <div
                            key={i}
                            className={`${styles.miniBarItem} ${i === kpi.bars.length - 1 ? styles.active : ''}`}
                            style={{ height: `${h}%` }}
                          />
                        ))}
                      </div>

                      <div className={`${styles.kpiTrend} ${kpi.isUp ? styles.trendUp : styles.trendDown}`}>
                        {kpi.isUp ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                        {kpi.trend} vs last month
                      </div>
                    </div>
                  </SortableWidget>
                );
              })}
            </div>
          </SortableContext>
        </DndContext>
      </section>

      {/* Quick Actions */}
      <section>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionHeaderLeft}>
            <span className={styles.sectionTitle}>Quick Actions</span>
          </div>
        </div>
        <div className={styles.quickActions}>
          {QUICK_ACTIONS.map(action => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                className={styles.quickActionBtn}
                onClick={() => navigate(action.to)}
              >
                <div
                  className={styles.quickActionIcon}
                  style={{ background: action.bg }}
                >
                  <Icon size={20} color={action.color} />
                </div>
                <span className={styles.quickActionLabel}>{action.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom grid: Pipeline + Activity */}
      <div className={styles.bottomGrid}>

        {/* Pipeline Chart */}
        <div className={styles.pipelineSection}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionHeaderLeft}>
              <span className={styles.sectionTitle}>Sales Pipeline</span>
              <span className={styles.sectionSubtitle}>342 total leads this month</span>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/crm')}>
              View All <ArrowRight size={13} />
            </button>
          </div>

          <div className={styles.pipelineBars}>
            {PIPELINE_DATA.map(row => (
              <div key={row.label} className={styles.pipelineRow}>
                <span className={styles.pipelineLabel}>{row.label}</span>
                <div className={styles.pipelineTrack}>
                  <div
                    className={styles.pipelineFill}
                    style={{ width: `${(row.value / row.max) * 100}%`, background: row.color }}
                  />
                </div>
                <span className={styles.pipelineValue}>{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Activity Feed */}
        <div className={styles.activitySection}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionHeaderLeft}>
              <span className={styles.sectionTitle}>Recent Activity</span>
              <span className={styles.sectionSubtitle}>Team actions today</span>
            </div>
          </div>

          <div className={styles.activityList}>
            {ACTIVITIES.map((act, i) => (
              <div key={i} className={styles.activityItem}>
                <div className={`avatar avatar-sm ${act.color} ${styles.activityAvatar}`}>
                  {act.name[0]}
                </div>
                <div className={styles.activityContent}>
                  <div className={styles.activityText}>
                    <strong>{act.name}</strong> {act.action}{' '}
                    <strong>{act.target}</strong>
                  </div>
                  <div className={styles.activityTime}>{act.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Second bottom grid: Clients + Meetings */}
      <div className={styles.bottomGrid}>

        {/* Top Clients */}
        <div className={styles.clientsSection}>
          <div className={styles.clientsHeader}>
            <div>
              <div className={styles.sectionTitle}>Top Clients</div>
              <div className={styles.sectionSubtitle}>By deal value · This quarter</div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/clients')}>
              All Clients <ArrowRight size={13} />
            </button>
          </div>

          <div className="table-container" style={{ borderRadius: 0, border: 'none', boxShadow: 'none' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Health</th>
                  <th>Deal Value</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {TOP_CLIENTS.map(client => (
                  <tr key={client.name}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                        <div className={`avatar avatar-sm ${avatarColor(client.initials)}`}>
                          {client.initials}
                        </div>
                        <span style={{ fontWeight: 500 }}>{client.name}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div className="progress-bar" style={{ width: 60 }}>
                          <div
                            className={`progress-fill ${client.health >= 85 ? '' : client.health >= 70 ? 'progress-fill-warning' : 'progress-fill-error'}`}
                            style={{ width: `${client.health}%` }}
                          />
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                          {client.health}
                        </span>
                      </div>
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--accent)' }}>{client.value}</td>
                    <td>{healthBadge(client.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Today's Meetings */}
        <div className={styles.meetingsSection}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionHeaderLeft}>
              <span className={styles.sectionTitle}>Today's Meetings</span>
              <span className={styles.sectionSubtitle}>{MEETINGS.length} scheduled</span>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/calendar')}>
              Calendar <ArrowRight size={13} />
            </button>
          </div>

          {MEETINGS.map((meet, i) => (
            <div key={i} className={styles.meetingCard} onClick={() => navigate('/calendar')}>
              <div className={styles.meetingTime}>
                <span className={styles.meetingHour}>{meet.hour}</span>
                <span className={styles.meetingAmPm}>{meet.ampm}</span>
              </div>
              <div className={styles.meetingInfo}>
                <div className={styles.meetingTitle}>{meet.title}</div>
                <div className={styles.meetingMeta}>
                  <span
                    className={styles.meetingTypeBadge}
                    style={{ background: `${meet.color}15`, color: meet.color }}
                  >
                    {meetingIcon(meet.type)}
                    &nbsp;{meet.type}
                  </span>
                  <span>{meet.attendees} attendees</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
