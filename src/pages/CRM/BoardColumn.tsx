import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { Lead } from './index';
import LeadCard from './LeadCard';
import { Plus } from 'lucide-react';
import styles from './CRM.module.css';

interface BoardColumnProps {
  column: { id: string; title: string; color: string };
  leads: Lead[];
  onAdd: () => void;
}

const BoardColumn: React.FC<BoardColumnProps> = ({ column, leads, onAdd }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });

  return (
    <div className={styles.columnWrapper}>
      <div className={styles.columnHeader}>
        <div className={styles.columnTitle}>
          <span className={styles.columnColorDot} style={{ background: column.color }} />
          {column.title}
          <span className={styles.leadCount}>{leads.length}</span>
        </div>
        <button className={styles.addBtn} onClick={onAdd}><Plus size={13} /></button>
      </div>
      
      <div 
        ref={setNodeRef} 
        className={`${styles.columnContent} ${isOver ? styles.columnOver : ''}`}
      >
        <SortableContext items={leads.map(l => l.id)} strategy={verticalListSortingStrategy}>
          {leads.map(lead => (
            <LeadCard key={lead.id} lead={lead} />
          ))}
        </SortableContext>
        {leads.length === 0 && (
          <div className={styles.emptyColumn}>Drop here</div>
        )}
      </div>
    </div>
  );
};

export default BoardColumn;
