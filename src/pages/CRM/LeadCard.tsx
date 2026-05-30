import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Lead } from './index';
import { MoreHorizontal } from 'lucide-react';
import styles from './CRM.module.css';

interface LeadCardProps {
  lead: Lead;
  isOverlay?: boolean;
}

const LeadCard: React.FC<LeadCardProps> = ({ lead, isOverlay }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: lead.id, data: { type: 'Lead', lead } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      {...attributes} 
      {...listeners}
      className={`${styles.leadCard} ${isOverlay ? styles.overlayCard : ''}`}
    >
      <div className={styles.cardHeader}>
        <div className={styles.companyName}>{lead.companyName}</div>
        <button className={styles.cardMenu}><MoreHorizontal size={14} /></button>
      </div>
      <div className={styles.ownerName}>{lead.ownerName}</div>
      <div className={styles.cardFooter}>
        <span className={styles.dealValue}>{lead.dealValue}</span>
      </div>
    </div>
  );
};

export default LeadCard;
