import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Zap, TrendingUp, Users, Calendar, MessageSquare, BarChart2,
  BookOpen, Shield, ArrowRight, Check, Star, Globe
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import styles from './Landing.module.css';

const FEATURES = [
  { icon: TrendingUp,    color: '#2563eb', bg: '#eff6ff', title: 'CRM Pipeline',      desc: 'Drag-and-drop Kanban board to track leads from first contact to closed deal.' },
  { icon: Users,         color: '#8b5cf6', bg: '#f5f3ff', title: 'Client Management', desc: 'Full client profiles, health scores, and communication history in one place.' },
  { icon: Calendar,      color: '#10b981', bg: '#ecfdf5', title: 'Smart Calendar',     desc: 'Team calendar with Google Meet integration — schedule meetings in seconds.' },
  { icon: MessageSquare, color: '#f59e0b', bg: '#fffbeb', title: 'Team Chat',          desc: 'Real-time messaging with file sharing, unread counts, and room channels.' },
  { icon: BarChart2,     color: '#ef4444', bg: '#fef2f2', title: 'Finance & BI',       desc: 'Revenue charts, invoice management, and business intelligence dashboards.' },
  { icon: Shield,        color: '#06b6d4', bg: '#ecfeff', title: 'Role-Based Access',  desc: 'Admin and salesperson roles with granular permission controls per user.' },
];

const STEPS = [
  { num: '01', title: 'Open Dashboard', desc: 'No sign up required. Jump right into the application.' },
  { num: '02', title: 'Set your role',        desc: 'Admins assign roles (Admin / Salesperson) and customize permissions per user.' },
  { num: '03', title: 'Start working',        desc: 'Manage leads, clients, projects, and meetings — all connected in real time.' },
];

const TESTIMONIALS = [
  { name: 'Aisha Mensah', role: 'Sales Lead', text: 'ZwashOS transformed our sales process. The Kanban board is incredibly intuitive.', stars: 5 },
  { name: 'David Lowe',   role: 'Tech Lead',   text: 'The role-based access is exactly what we needed. Salespersons see only what they need.', stars: 5 },
  { name: 'Priya Singh',  role: 'Account Manager', text: 'Google Meet integration in the calendar saves us so much time every week.', stars: 5 },
];

const LandingPage: React.FC = () => {
  const { user, userProfile, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user && userProfile) {
      navigate('/app', { replace: true });
    }
  }, [user, userProfile, loading, navigate]);

  return (
    <div className={styles.page}>
      {/* ── NAVBAR ── */}
      <nav className={styles.navbar}>
        <div className={styles.navInner}>
          <div className={styles.navLogo}>
            <div className={styles.navLogoIcon}><Zap size={18} color="#fff" fill="#fff" /></div>
            <span className={styles.navLogoText}>ZwashOS</span>
          </div>
          <div className={styles.navLinks}>
            <a href="#features" className={styles.navLink}>Features</a>
            <a href="#how" className={styles.navLink}>How it works</a>
            <a href="#testimonials" className={styles.navLink}>Testimonials</a>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/app')}>
            Open App <ArrowRight size={15} />
          </button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroBadge}>
            <span className={styles.heroBadgeDot} />
            Now with Google Meet integration
          </div>
          <h1 className={styles.heroTitle}>
            The CRM built for<br />
            <span className={styles.heroAccent}>modern teams</span>
          </h1>
          <p className={styles.heroSub}>
            Manage your entire business in one place — leads, clients, projects, meetings, finance, and team collaboration. Role-based access for every team member.
          </p>
          <div className={styles.heroCTAs}>
            <button className={`btn btn-primary ${styles.heroCTAPrimary}`} onClick={() => navigate('/app')}>
              Open App <ArrowRight size={16} />
            </button>
            <a href="#features" className={`btn btn-secondary ${styles.heroCTASecondary}`}>
              See features
            </a>
          </div>
          <div className={styles.heroTrust}>
            <div className={styles.heroAvatars}>
              {['A','R','P','D','L'].map((l, i) => (
                <div key={i} className={`${styles.heroAvatar} avatar avatar-sm ${['av-blue','av-violet','av-rose','av-emerald','av-amber'][i]}`}>
                  {l}
                </div>
              ))}
            </div>
            <span className={styles.heroTrustText}>Trusted by teams at 50+ companies</span>
          </div>
        </div>
        {/* Hero visual — mini dashboard preview */}
        <div className={styles.heroVisual}>
          <div className={styles.heroDashPreview}>
            <div className={styles.previewTopBar}>
              <span className={styles.previewDot} style={{ background: '#ef4444' }} />
              <span className={styles.previewDot} style={{ background: '#f59e0b' }} />
              <span className={styles.previewDot} style={{ background: '#10b981' }} />
              <span style={{ fontSize: '0.6875rem', color: '#94a3b8', marginLeft: 'auto' }}>ZwashOS CRM</span>
            </div>
            <div className={styles.previewKPIs}>
              {[
                { label: 'Revenue', value: '$124K', color: '#2563eb' },
                { label: 'Leads',   value: '342',    color: '#8b5cf6' },
                { label: 'Won',     value: '48',     color: '#10b981' },
              ].map(k => (
                <div key={k.label} className={styles.previewKPI}>
                  <div className={styles.previewKPIValue} style={{ color: k.color }}>{k.value}</div>
                  <div className={styles.previewKPILabel}>{k.label}</div>
                </div>
              ))}
            </div>
            <div className={styles.previewBar}>
              {[40, 65, 45, 80, 55, 90, 70].map((h, i) => (
                <div key={i} className={styles.previewBarItem} style={{ height: `${h}%`, opacity: 0.7 + i * 0.04 }} />
              ))}
            </div>
            <div className={styles.previewPipeline}>
              {['Lead Added','Contacted','Interested','Won'].map((s, i) => (
                <div key={s} className={styles.previewStage}>
                  <div className={styles.previewStageLabel}>{s}</div>
                  <div className={styles.previewStageCount}>{[12, 8, 5, 3][i]}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.heroDecor1} />
        <div className={styles.heroDecor2} />
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className={styles.section}>
        <div className={styles.sectionInner}>
          <div className={styles.sectionLabel}>Features</div>
          <h2 className={styles.sectionTitle}>Everything your team needs</h2>
          <p className={styles.sectionSub}>Six powerful modules, all connected with live data.</p>

          <div className={styles.featuresGrid}>
            {FEATURES.map(f => {
              const Icon = f.icon;
              return (
                <div key={f.title} className={styles.featureCard}>
                  <div className={styles.featureCardIcon} style={{ background: f.bg, color: f.color }}>
                    <Icon size={22} />
                  </div>
                  <h3 className={styles.featureCardTitle}>{f.title}</h3>
                  <p className={styles.featureCardDesc}>{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how" className={`${styles.section} ${styles.sectionAlt}`}>
        <div className={styles.sectionInner}>
          <div className={styles.sectionLabel}>Process</div>
          <h2 className={styles.sectionTitle}>Up and running in minutes</h2>

          <div className={styles.stepsGrid}>
            {STEPS.map(step => (
              <div key={step.num} className={styles.stepCard}>
                <div className={styles.stepNum}>{step.num}</div>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.stepDesc}>{step.desc}</p>
              </div>
            ))}
          </div>

          <div className={styles.permissionsPreview}>
            <div className={styles.permTitle}>Role Permissions — Admin can configure</div>
            <div className={styles.permGrid}>
              {['View Dashboard','View CRM','View Finance','Create Leads','Manage Users','Edit Clients'].map((p, i) => (
                <div key={p} className={styles.permItem}>
                  <Check size={13} color={i < 4 ? '#10b981' : '#94a3b8'} />
                  <span style={{ color: i < 4 ? 'var(--text-primary)' : 'var(--text-tertiary)', textDecoration: i >= 4 ? 'line-through' : 'none' }}>
                    {p}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section id="testimonials" className={styles.section}>
        <div className={styles.sectionInner}>
          <div className={styles.sectionLabel}>Testimonials</div>
          <h2 className={styles.sectionTitle}>Loved by teams</h2>

          <div className={styles.testimonialsGrid}>
            {TESTIMONIALS.map(t => (
              <div key={t.name} className={styles.testimonialCard}>
                <div className={styles.testimonialStars}>
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <Star key={i} size={14} fill="#f59e0b" color="#f59e0b" />
                  ))}
                </div>
                <p className={styles.testimonialText}>"{t.text}"</p>
                <div className={styles.testimonialAuthor}>
                  <div className={`avatar avatar-sm av-blue`}>{t.name[0]}</div>
                  <div>
                    <div className={styles.testimonialName}>{t.name}</div>
                    <div className={styles.testimonialRole}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className={`${styles.section} ${styles.ctaSection}`}>
        <div className={styles.sectionInner} style={{ textAlign: 'center' }}>
          <h2 className={styles.ctaTitle}>Ready to transform your workflow?</h2>
          <p className={styles.ctaSub}>No sign up required. Jump right into the app.</p>
          <button className={`btn btn-primary ${styles.ctaBtn}`} onClick={() => navigate('/app')}>
            Open App <ArrowRight size={16} />
          </button>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerLogo}>
            <div className={styles.navLogoIcon} style={{ width: 28, height: 28 }}>
              <Zap size={14} color="#fff" fill="#fff" />
            </div>
            <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
              ZwashOS
            </span>
          </div>
          <p className={styles.footerCopy}>© 2026 ZwashOS. Built with ❤️ for modern teams.</p>
          <div className={styles.footerLinks}>
            <a href="/app" className={styles.footerLink}>Open App</a>
            <a href="mailto:admin@zwash.co" className={styles.footerLink}>Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
