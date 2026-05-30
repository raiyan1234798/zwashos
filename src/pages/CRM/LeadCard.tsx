import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Lead } from './index';
import { MoreHorizontal, Mail, Phone } from 'lucide-react';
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
    opacity: isDragging ? 0.4 : 1,
  };

  const getInitials = (name: string) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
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
        <div className={styles.companyInfo}>
          <div className={styles.companyName}>{lead.companyName}</div>
          <span className={styles.dealValueBadge}>{lead.dealValue}</span>
        </div>
        <button className={styles.cardMenu}><MoreHorizontal size={16} /></button>
      </div>

      <div className={styles.contactInfo}>
        <div className={styles.contactItem}>
          <Mail size={12} className={styles.contactIcon} />
          <span>{lead.email || 'No email provided'}</span>
        </div>
      </div>

      <div className={styles.cardFooter}>
        <div className={styles.ownerInfo}>
          <div className={styles.ownerAvatar}>
            {getInitials(lead.ownerName)}
          </div>
          <span className={styles.ownerNameText}>{lead.ownerName || 'Unassigned'}</span>
        </div>
      </div>
    </div>
  );
};

export default LeadCard;
