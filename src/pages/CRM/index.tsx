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
import { Plus } from 'lucide-react';
import BoardColumn from './BoardColumn';
import LeadCard from './LeadCard';
import styles from './CRM.module.css';

const COLUMNS = [
  { id: 'lead_added', title: 'Lead Added' },
  { id: 'contacted', title: 'Contacted' },
  { id: 'interested', title: 'Interested' },
  { id: 'demo_scheduled', title: 'Demo Scheduled' },
  { id: 'won', title: 'Won' },
  { id: 'lost', title: 'Lost' }
];

export interface Lead {
  id: string;
  companyName: string;
  ownerName: string;
  email: string;
  dealValue: string;
  status: string;
}

const CRMPage: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    // Listen to Firestore leads collection
    const unsubscribe = onSnapshot(collection(db, 'leads'), (snapshot) => {
      const leadsData: Lead[] = [];
      snapshot.forEach((doc) => {
        leadsData.push({ id: doc.id, ...doc.data() } as Lead);
      });
      setLeads(leadsData);
    }, (error) => {
      console.error("Error fetching leads:", error);
    });

    return () => unsubscribe();
  }, []);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;
    
    const activeId = active.id;
    const overId = over.id;
    
    if (activeId === overId) return;

    // We handle moving between columns visually here if needed
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    
    if (!over) return;

    const activeLeadId = active.id as string;
    const overId = over.id as string;
    
    // Find the lead
    const lead = leads.find(l => l.id === activeLeadId);
    if (!lead) return;

    // Check if dropped on a column or another item
    const isOverColumn = COLUMNS.some(col => col.id === overId);
    let newStatus = lead.status;
    
    if (isOverColumn) {
      newStatus = overId;
    } else {
      const overLead = leads.find(l => l.id === overId);
      if (overLead) {
        newStatus = overLead.status;
      }
    }

    if (newStatus !== lead.status) {
      // Optimistic UI update
      setLeads(prev => prev.map(l => l.id === activeLeadId ? { ...l, status: newStatus } : l));
      
      // Update in Firestore
      try {
        const leadRef = doc(db, 'leads', activeLeadId);
        await updateDoc(leadRef, { status: newStatus });
      } catch (error) {
        console.error("Error updating lead status:", error);
      }
    }
  };

  const handleAddLead = async (statusId: string) => {
    const company = prompt('Enter Company Name:');
    if (!company) return;
    
    try {
      await addDoc(collection(db, 'leads'), {
        companyName: company,
        ownerName: 'Unassigned',
        email: 'info@' + company.toLowerCase().replace(/\s/g, '') + '.com',
        dealValue: '$0',
        status: statusId,
        createdAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error adding lead:", error);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className="h2">CRM & Leads Pipeline</h1>
        <button className="btn btn-primary" onClick={() => handleAddLead('lead_added')}>
          <Plus size={16} /> New Lead
        </button>
      </div>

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
                leads={leads.filter(l => l.status === col.id)} 
                onAdd={() => handleAddLead(col.id)}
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
    </div>
  );
};

export default CRMPage;
