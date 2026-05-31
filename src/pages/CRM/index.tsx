import React, { useState, useEffect } from 'react';
import { 
  DndContext, 
  DragOverlay, 
  closestCorners, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors
} from '@dnd-kit/core';
import type {
  DragStartEvent,
  DragOverEvent,
  DragEndEvent
} from '@dnd-kit/core';
import { SortableContext, arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { collection, onSnapshot, doc, updateDoc, addDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Plus, Search, X, TrendingUp, DollarSign, Trophy } from 'lucide-react';
import BoardColumn from './BoardColumn';
import LeadCard from './LeadCard';
import styles from './CRM.module.css';

const COLUMNS = [
  { id: 'added',          title: 'Added / Messages',           color: '#94a3b8' },
  { id: 'negotiated',     title: 'Negotiated',                 color: '#60a5fa' },
  { id: 'demo_given',     title: 'Demo Given',                 color: '#8b5cf6' },
  { id: 'closed_payment', title: 'Closed / Initial Payment',   color: '#f59e0b' },
  { id: 'completed',      title: 'Successfully Completed',     color: '#10b981' },
  { id: 'cancelled',      title: 'Cancelled / Client Cancel',  color: '#ef4444' },
];

export interface Lead {
  id: string;
  companyName: string;
  ownerName: string;
  email: string;
  dealValue: string;
  status: string;
  priority?: 'high' | 'medium' | 'low';
}

const CRMPage: React.FC = () => {
  const [leads,     setLeads]     = useState<Lead[]>([]);
  const [activeId,  setActiveId]  = useState<string | null>(null);
  const [query,     setQuery]     = useState('');
  const [showForm,  setShowForm]  = useState(false);
  const [formStatus,setFormStatus]= useState('added');

  const [newLead, setNewLead] = useState({
    companyName: '', ownerName: '', email: '', dealValue: '', priority: 'medium' as Lead['priority'],
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'leads'), (snapshot) => {
      const leadsData: Lead[] = [];
      snapshot.forEach((doc) => {
        leadsData.push({ id: doc.id, ...doc.data() } as Lead);
      });
      setLeads(leadsData);
    }, (error) => {
      console.error('Error fetching leads:', error);
    });
    return () => unsubscribe();
  }, []);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragOver = (_event: DragOverEvent) => {};

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const activeLeadId = active.id as string;
    const overId       = over.id as string;
    const lead         = leads.find(l => l.id === activeLeadId);
    if (!lead) return;

    const isOverColumn = COLUMNS.some(col => col.id === overId);
    let newStatus = lead.status;
    if (isOverColumn) {
      newStatus = overId;
    } else {
      const overLead = leads.find(l => l.id === overId);
      if (overLead) newStatus = overLead.status;
    }

    if (newStatus !== lead.status) {
      setLeads(prev => prev.map(l => l.id === activeLeadId ? { ...l, status: newStatus } : l));
      try {
        const leadRef = doc(db, 'leads', activeLeadId);
        await updateDoc(leadRef, { status: newStatus });
      } catch (error) {
        console.error('Error updating lead status:', error);
      }
    }
  };

  const handleAddLead = async () => {
    if (!newLead.companyName.trim()) return;
    try {
      await addDoc(collection(db, 'leads'), {
        companyName: newLead.companyName,
        ownerName:   newLead.ownerName || 'Unassigned',
        email:       newLead.email || `info@${newLead.companyName.toLowerCase().replace(/\s/g,'')}.com`,
        dealValue:   newLead.dealValue || '$0',
        priority:    newLead.priority,
        status:      formStatus,
        createdAt:   new Date().toISOString(),
      });
      setNewLead({ companyName:'', ownerName:'', email:'', dealValue:'', priority:'medium' });
      setShowForm(false);
    } catch (error) {
      console.error('Error adding lead:', error);
    }
  };

  const filteredLeads = leads.filter(l =>
    l.companyName.toLowerCase().includes(query.toLowerCase()) ||
    l.ownerName.toLowerCase().includes(query.toLowerCase())
  );

  const totalValue   = leads.reduce((s, l) => s + (parseFloat(l.dealValue?.replace(/[^0-9.]/g,'') || '0')), 0);
  const wonLeads     = leads.filter(l => l.status === 'completed');
  const winRate      = leads.length > 0 ? Math.round((wonLeads.length / leads.length) * 100) : 0;

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.headerTitle}>CRM & Leads Pipeline</h1>
          <span className={styles.headerSub}>{leads.length} total leads · Drag cards to update status</span>
        </div>
        <div className={styles.headerRight}>
          <button className="btn btn-secondary btn-sm" onClick={() => { setFormStatus('added'); setShowForm(true); }}>
            <Plus size={14} /> New Lead
          </button>
        </div>
      </div>

      {/* Pipeline Stats */}
      <div className={styles.pipelineSummary}>
        <div className={styles.pipelineStat}>
          <span className={styles.pipelineStatValue}>{leads.length}</span>
          <span className={styles.pipelineStatLabel}>Total Leads</span>
        </div>
        <div className={styles.pipelineStat}>
          <span className={styles.pipelineStatValue} style={{ color: 'var(--accent)' }}>
            ${(totalValue / 1000).toFixed(0)}K
          </span>
          <span className={styles.pipelineStatLabel}>Pipeline Value</span>
        </div>
        <div className={styles.pipelineStat}>
          <span className={styles.pipelineStatValue} style={{ color: 'var(--success)' }}>
            {winRate}%
          </span>
          <span className={styles.pipelineStatLabel}>Win Rate</span>
        </div>
        <div className={styles.pipelineStat}>
          <span className={styles.pipelineStatValue} style={{ color: '#8b5cf6' }}>
            {leads.filter(l => l.status === 'demo_given').length}
          </span>
          <span className={styles.pipelineStatLabel}>Demos Given</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className={styles.filterBar}>
        <div className={styles.searchWrap}>
          <Search size={14} className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            placeholder="Search leads..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Board */}
      <div className={styles.boardContainer}>
        <DndContext 
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className={styles.board}>
            {COLUMNS.map((col) => (
              <BoardColumn 
                key={col.id} 
                column={col} 
                leads={filteredLeads.filter(l => l.status === col.id)} 
                onAdd={() => { setFormStatus(col.id); setShowForm(true); }}
              />
            ))}
          </div>
          
          <DragOverlay>
            {activeId ? (
              <LeadCard lead={leads.find(l => l.id === activeId)!} isOverlay />
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Add Lead Modal */}
      {showForm && (
        <div className={styles.modalOverlay} onClick={() => setShowForm(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <span className={styles.modalTitle}>Add New Lead</span>
              <button className={styles.modalClose} onClick={() => setShowForm(false)}><X size={18} /></button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Company Name *</label>
                <input className="input" placeholder="e.g. Acme Corp" value={newLead.companyName} onChange={e => setNewLead(p => ({ ...p, companyName: e.target.value }))} />
              </div>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Owner Name</label>
                  <input className="input" placeholder="Full name" value={newLead.ownerName} onChange={e => setNewLead(p => ({ ...p, ownerName: e.target.value }))} />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Deal Value</label>
                  <input className="input" placeholder="$0" value={newLead.dealValue} onChange={e => setNewLead(p => ({ ...p, dealValue: e.target.value }))} />
                </div>
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Email</label>
                <input className="input" type="email" placeholder="email@company.com" value={newLead.email} onChange={e => setNewLead(p => ({ ...p, email: e.target.value }))} />
              </div>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Pipeline Stage</label>
                  <select className="input" value={formStatus} onChange={e => setFormStatus(e.target.value)}>
                    {COLUMNS.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Priority</label>
                  <select className="input" value={newLead.priority} onChange={e => setNewLead(p => ({ ...p, priority: e.target.value as Lead['priority'] }))}>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>
              <div className={styles.modalActions}>
                <button className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleAddLead}>
                  <Plus size={14} /> Add Lead
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CRMPage;
