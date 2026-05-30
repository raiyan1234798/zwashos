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
import { Settings2, Plus, TrendingUp, TrendingDown } from 'lucide-react';
import styles from './Dashboard.module.css';

const initialWidgets = [
  { id: '1', title: 'Revenue Today', value: '$4,250', trend: '+12%', isUp: true },
  { id: '2', title: 'MRR', value: '$124,500', trend: '+5%', isUp: true },
  { id: '3', title: 'Active Leads', value: '342', trend: '-2%', isUp: false },
  { id: '4', title: 'Client Health Score', value: '94/100', trend: '+1%', isUp: true },
];

const Dashboard: React.FC = () => {
  const [widgets, setWidgets] = useState(initialWidgets);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setWidgets((items) => {
        const oldIndex = items.findIndex(i => i.id === active.id);
        const newIndex = items.findIndex(i => i.id === over.id);
        
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  return (
    <div className={styles.dashboard}>
      <div className={styles.header}>
        <h1 className={styles.title}>Executive Overview</h1>
        <div className={styles.actions}>
          <button className="btn btn-secondary">
            <Settings2 size={16} /> Customize
          </button>
          <button className="btn btn-primary">
            <Plus size={16} /> Add Widget
          </button>
        </div>
      </div>

      <DndContext 
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <div className={styles.grid}>
          <SortableContext 
            items={widgets.map(w => w.id)}
            strategy={rectSortingStrategy}
          >
            {widgets.map(widget => (
              <SortableWidget key={widget.id} id={widget.id}>
                <div className={styles.widgetHeader}>
                  <span className={styles.widgetTitle}>{widget.title}</span>
                </div>
                <div className={styles.widgetValue}>{widget.value}</div>
                <div className={`${styles.widgetTrend} ${widget.isUp ? styles.trendUp : styles.trendDown}`}>
                  {widget.isUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                  {widget.trend} from last month
                </div>
              </SortableWidget>
            ))}
          </SortableContext>
        </div>
      </DndContext>
    </div>
  );
};

export default Dashboard;
