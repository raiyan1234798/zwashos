import React, { useState } from 'react';
import { Search, BookOpen, ChevronRight, Clock, Tag, ArrowLeft } from 'lucide-react';
import styles from './Wiki.module.css';

interface Article { id: string; title: string; excerpt: string; category: string; lastEdited: string; readTime: string; }

const CATEGORIES = [
  { id: 'all',       label: 'All Articles',    count: 16 },
  { id: 'sales',     label: 'Sales Playbook',  count: 5  },
  { id: 'onboarding',label: 'Onboarding',      count: 4  },
  { id: 'product',   label: 'Product Docs',    count: 4  },
  { id: 'hr',        label: 'HR & Culture',    count: 3  },
];

const ARTICLES: Article[] = [
  { id: '1', title: 'How to Qualify a Lead Effectively',         excerpt: 'Learn our BANT framework for evaluating and prioritising inbound leads before spending time on demos.', category: 'sales',      lastEdited: '2 days ago',  readTime: '5 min' },
  { id: '2', title: 'CRM Pipeline Best Practices',              excerpt: 'A step-by-step guide to managing your pipeline stages, follow-up cadences, and win/loss analysis.', category: 'sales',      lastEdited: '1 week ago',  readTime: '8 min' },
  { id: '3', title: 'Writing the Perfect Cold Email',           excerpt: 'Templates, tone guidelines, and A/B testing strategies for cold outbound campaigns.', category: 'sales',      lastEdited: '3 days ago',  readTime: '6 min' },
  { id: '4', title: 'New Employee Welcome Guide',               excerpt: 'Everything a new team member needs on their first day — tools, access, culture, and key contacts.', category: 'onboarding',  lastEdited: '5 days ago',  readTime: '12 min' },
  { id: '5', title: 'Setting Up Your Workspace',                excerpt: 'Step-by-step instructions for getting your CRM, Slack, and project tools configured correctly.', category: 'onboarding',  lastEdited: '1 week ago',  readTime: '7 min' },
  { id: '6', title: 'Client Onboarding Checklist',             excerpt: 'The canonical 30-point checklist to use when onboarding a new enterprise client.', category: 'onboarding',  lastEdited: 'Yesterday',   readTime: '4 min' },
  { id: '7', title: 'API Reference — CRM Endpoints',           excerpt: 'Complete REST API documentation for integrating with the ZwashOS CRM platform.', category: 'product',     lastEdited: '3 days ago',  readTime: '15 min' },
  { id: '8', title: 'Dashboard Widgets Guide',                  excerpt: 'How to add, configure, and customise the dashboard widgets for your team\'s needs.', category: 'product',     lastEdited: '4 days ago',  readTime: '6 min' },
  { id: '9', title: 'Firestore Data Model Overview',            excerpt: 'Technical documentation of our Firestore collections, document structures, and security rules.', category: 'product',     lastEdited: '1 week ago',  readTime: '10 min' },
  { id: '10',title: 'Leave & Time-Off Policy',                  excerpt: 'Our flexible leave policy, how to request time off, and public holiday schedule.', category: 'hr',          lastEdited: '2 weeks ago', readTime: '5 min' },
  { id: '11',title: 'Performance Review Process',               excerpt: 'Quarterly review cadence, self-assessment templates, and manager feedback guidelines.', category: 'hr',          lastEdited: '1 month ago', readTime: '9 min' },
  { id: '12',title: 'Objection Handling Masterclass',          excerpt: 'Tested responses to the 12 most common sales objections, with role-play scripts.', category: 'sales',      lastEdited: 'Today',       readTime: '11 min' },
];

const CATEGORY_COLORS: Record<string, { bg: string; color: string }> = {
  sales:      { bg: 'rgba(59,130,246,0.1)',   color: '#3b82f6' },
  onboarding: { bg: 'rgba(16,185,129,0.1)',   color: '#10b981' },
  product:    { bg: 'rgba(139,92,246,0.1)',   color: '#8b5cf6' },
  hr:         { bg: 'rgba(245,158,11,0.1)',   color: '#f59e0b' },
};

const WikiPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Article | null>(null);

  const filtered = ARTICLES
    .filter(a => activeCategory === 'all' || a.category === activeCategory)
    .filter(a =>
      a.title.toLowerCase().includes(query.toLowerCase()) ||
      a.excerpt.toLowerCase().includes(query.toLowerCase())
    );

  if (selected) {
    const clr = CATEGORY_COLORS[selected.category];
    return (
      <div className={styles.articleView}>
        <button className={styles.backBtn} onClick={() => setSelected(null)}>
          <ArrowLeft size={16} /> Back to Knowledge Hub
        </button>
        <div className={styles.articleHeader}>
          <span className={styles.articleCat} style={{ background: clr.bg, color: clr.color }}>
            <Tag size={11} /> {CATEGORIES.find(c => c.id === selected.category)?.label}
          </span>
          <h1 className={styles.articleTitle}>{selected.title}</h1>
          <div className={styles.articleMeta}>
            <span><Clock size={12} /> {selected.readTime} read</span>
            <span>Last edited {selected.lastEdited}</span>
          </div>
        </div>
        <div className={styles.articleBody}>
          <p>{selected.excerpt}</p>
          <p>This is a placeholder for the full article content. In a real application, this would contain the complete markdown-rendered article with headings, code blocks, images, and callouts.</p>
          <h2>Section 1: Introduction</h2>
          <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation.</p>
          <h2>Section 2: Key Concepts</h2>
          <p>Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident.</p>
          <h2>Section 3: Best Practices</h2>
          <p>Sunt in culpa qui officia deserunt mollit anim id est laborum. Curabitur pretium tincidunt lacus. Nulla gravida orci a odio.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.heroSection}>
        <h1 className={styles.heroTitle}>Knowledge Hub</h1>
        <p className={styles.heroSub}>Your team's central repository of guides, docs, and playbooks.</p>
        <div className={styles.heroSearch}>
          <Search size={16} className={styles.heroSearchIcon} />
          <input
            className={styles.heroSearchInput}
            placeholder="Search articles, guides, docs..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className={styles.layout}>
        {/* Category Sidebar */}
        <div className={styles.categorySidebar}>
          <div className="section-title">Categories</div>
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              className={`${styles.catBtn} ${activeCategory === cat.id ? styles.catBtnActive : ''}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              <span className={styles.catLabel}>{cat.label}</span>
              <span className={styles.catCount}>{cat.count}</span>
            </button>
          ))}
        </div>

        {/* Articles */}
        <div className={styles.articlesList}>
          <div className={styles.articlesHeader}>
            <span className={styles.articlesCount}>
              {filtered.length} article{filtered.length !== 1 ? 's' : ''}
              {activeCategory !== 'all' && ` in ${CATEGORIES.find(c => c.id === activeCategory)?.label}`}
            </span>
          </div>

          {filtered.length === 0 ? (
            <div className="empty-state">
              <BookOpen className="empty-state-icon" />
              <div className="empty-state-title">No articles found</div>
              <div className="empty-state-desc">Try different keywords or browse a category.</div>
            </div>
          ) : (
            <div className={styles.articlesGrid}>
              {filtered.map((article, i) => {
                const clr = CATEGORY_COLORS[article.category];
                return (
                  <div
                    key={article.id}
                    className={styles.articleCard}
                    onClick={() => setSelected(article)}
                    style={{ animationDelay: `${i * 0.04}s` }}
                  >
                    <div className={styles.articleCardTop}>
                      <span className={styles.articleCategory} style={{ background: clr.bg, color: clr.color }}>
                        <Tag size={10} /> {CATEGORIES.find(c => c.id === article.category)?.label}
                      </span>
                      <ChevronRight size={15} style={{ color: 'var(--text-tertiary)' }} />
                    </div>
                    <div className={styles.articleCardTitle}>{article.title}</div>
                    <div className={styles.articleCardExcerpt}>{article.excerpt}</div>
                    <div className={styles.articleCardFooter}>
                      <span><Clock size={11} /> {article.readTime} read</span>
                      <span>Edited {article.lastEdited}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WikiPage;
