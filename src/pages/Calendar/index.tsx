import React, { useState, useEffect, useCallback } from 'react';
import {
  ChevronLeft, ChevronRight, Plus, X, Clock, Users, Video, Phone, Activity,
  Calendar as CalendarIcon, List, LayoutGrid, Link as LinkIcon
} from 'lucide-react';
import {
  collection, onSnapshot, doc, setDoc, deleteDoc, query
} from 'firebase/firestore';
import { db, COLLECTIONS } from '../../lib/firebase';
import styles from './Calendar.module.css';

/* ── types ── */
interface Meeting {
  id: string;
  title: string;
  dateKey: string; // YYYY-MM-DD
  time: string;
  endTime: string;
  type: 'video' | 'call' | 'demo' | 'review' | string;
  attendees: string[];
  color: string;
  description?: string;
  meetLink?: string;
}

interface DayMeetings {
  [key: string]: Meeting[];
}

const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAY_NAMES   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const TYPE_ICONS: Record<string, React.ElementType>  = { video: Video, call: Phone, demo: Activity, review: CalendarIcon };
const TYPE_LABELS: Record<string, string> = { video: 'Video Call', call: 'Phone Call', demo: 'Demo', review: 'Review' };

const AVATAR_COLORS = ['av-blue','av-violet','av-rose','av-amber','av-emerald','av-slate'];
function av(s: string) { return AVATAR_COLORS[(s || 'A').charCodeAt(0) % AVATAR_COLORS.length]; }

function makeKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
}

const CalendarPage: React.FC = () => {
  const today = new Date();
  const y = today.getFullYear();
  const m = today.getMonth();

  const [currentDate, setCurrentDate]   = useState(new Date(y, m, 1));
  const [selectedDate, setSelectedDate] = useState<Date | null>(today);
  const [view, setView]                 = useState<'month' | 'list'>('month');
  
  const [meetingsData, setMeetingsData] = useState<DayMeetings>({});
  const [allMeetingsList, setAllMeetingsList] = useState<Meeting[]>([]);

  // Modals state
  const [showModal, setShowModal]       = useState(false);
  const [detailOpen, setDetailOpen]     = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);

  // New Meeting Form state
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate]   = useState(makeKey(y, m, today.getDate()));
  const [newTime, setNewTime]   = useState('09:00');
  const [newEndTime, setNewEndTime] = useState('10:00');
  const [newType, setNewType]   = useState('video');
  const [newAttendees, setNewAttendees] = useState('');
  const [newDesc, setNewDesc]   = useState('');
  const [addMeet, setAddMeet]   = useState(false);
  const [saving, setSaving]     = useState(false);

  // Load meetings from Firestore
  useEffect(() => {
    const q = query(collection(db, COLLECTIONS.MEETINGS));
    const unsub = onSnapshot(q, snap => {
      const byDay: DayMeetings = {};
      const all: Meeting[] = [];
      snap.docs.forEach(docSnap => {
        const data = docSnap.data() as Meeting;
        const key = data.dateKey;
        if (!byDay[key]) byDay[key] = [];
        byDay[key].push(data);
        all.push(data);
      });
      
      // Sort meetings within each day by time
      Object.keys(byDay).forEach(k => {
        byDay[k].sort((a, b) => a.time.localeCompare(b.time));
      });
      all.sort((a, b) => `${a.dateKey} ${a.time}`.localeCompare(`${b.dateKey} ${b.time}`));

      setMeetingsData(byDay);
      setAllMeetingsList(all);
    });
    return () => unsub();
  }, []);

  const curY = currentDate.getFullYear();
  const curM = currentDate.getMonth();

  const daysInMonth  = new Date(curY, curM + 1, 0).getDate();
  const firstWeekday = new Date(curY, curM, 1).getDay();

  const prevMonth = () => setCurrentDate(new Date(curY, curM - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(curY, curM + 1, 1));
  const goToday   = () => { setCurrentDate(new Date(y, m, 1)); setSelectedDate(today); };

  const getMeetings = useCallback((year: number, month: number, day: number): Meeting[] => {
    return meetingsData[makeKey(year, month, day)] || [];
  }, [meetingsData]);

  const selectedKey     = selectedDate ? makeKey(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate()) : '';
  const selectedMeetings: Meeting[] = meetingsData[selectedKey] || [];

  const isToday = (d: number) => curY === y && curM === m && d === today.getDate();
  const isSelected = (d: number) =>
    selectedDate &&
    selectedDate.getFullYear() === curY &&
    selectedDate.getMonth() === curM &&
    selectedDate.getDate() === d;

  // Handle Save
  const handleSaveMeeting = async () => {
    if (!newTitle.trim()) return;
    setSaving(true);
    
    const id = Date.now().toString();
    const colorMap: Record<string, string> = { video: '#3b82f6', call: '#10b981', demo: '#8b5cf6', review: '#ef4444' };
    
    let meetLink = '';
    if (addMeet) {
      // Auto-generate a meet link that redirects to start a new meeting
      meetLink = 'https://meet.google.com/new?hs=181&authuser=0';
    }

    const meeting: Meeting = {
      id,
      title: newTitle.trim(),
      dateKey: newDate,
      time: newTime,
      endTime: newEndTime,
      type: newType,
      attendees: newAttendees.split(',').map(s => s.trim()).filter(Boolean),
      description: newDesc.trim(),
      color: colorMap[newType] || '#3b82f6',
      meetLink,
    };

    try {
      await setDoc(doc(db, COLLECTIONS.MEETINGS, id), meeting);
      setShowModal(false);
      // Reset form
      setNewTitle(''); setNewDesc(''); setNewAttendees(''); setAddMeet(false);
    } catch (err) {
      console.error('Failed to save meeting', err);
    }
    setSaving(false);
  };

  const handleDeleteMeeting = async (id: string) => {
    if (!confirm('Delete this meeting?')) return;
    try {
      await deleteDoc(doc(db, COLLECTIONS.MEETINGS, id));
      setDetailOpen(false);
    } catch (err) {
      console.error('Failed to delete', err);
    }
  };

  return (
    <div className={styles.calendarPage}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Calendar</h1>
          <p className={styles.pageSubtitle}>
            {MONTH_NAMES[curM]} {curY} · {allMeetingsList.length} meetings scheduled
          </p>
        </div>
        <div className={styles.headerActions}>
          {/* View Toggle */}
          <div className={styles.viewToggle}>
            <button
              className={`${styles.viewBtn} ${view === 'month' ? styles.viewBtnActive : ''}`}
              onClick={() => setView('month')}
            >
              <LayoutGrid size={14} /> Month
            </button>
            <button
              className={`${styles.viewBtn} ${view === 'list' ? styles.viewBtnActive : ''}`}
              onClick={() => setView('list')}
            >
              <List size={14} /> List
            </button>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={goToday}>Today</button>
          <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
            <Plus size={14} /> New Meeting
          </button>
        </div>
      </div>

      <div className={styles.calendarLayout}>

        {view === 'month' ? (
          /* ── Month Grid ── */
          <div className={styles.monthView}>
            {/* Nav */}
            <div className={styles.monthNav}>
              <button className={styles.navArrow} onClick={prevMonth}><ChevronLeft size={18} /></button>
              <h2 className={styles.monthLabel}>{MONTH_NAMES[curM]} {curY}</h2>
              <button className={styles.navArrow} onClick={nextMonth}><ChevronRight size={18} /></button>
            </div>

            {/* Day headers */}
            <div className={styles.dayHeaders}>
              {DAY_NAMES.map(d => (
                <div key={d} className={styles.dayHeader}>{d}</div>
              ))}
            </div>

            {/* Day cells */}
            <div className={styles.daysGrid}>
              {/* Empty leading cells */}
              {Array.from({ length: firstWeekday }).map((_, i) => (
                <div key={`empty-${i}`} className={`${styles.dayCell} ${styles.dayCellEmpty}`} />
              ))}

              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day    = i + 1;
                const dayMeetings = getMeetings(curY, curM, day);
                const todayCell  = isToday(day);
                const selCell    = isSelected(day);
                const isPast     = !todayCell && new Date(curY, curM, day) < new Date(y, m, today.getDate());

                return (
                  <div
                    key={day}
                    className={`${styles.dayCell}
                      ${todayCell ? styles.dayCellToday : ''}
                      ${selCell   ? styles.dayCellSelected : ''}
                      ${isPast    ? styles.dayCellPast : ''}
                    `}
                    onClick={() => setSelectedDate(new Date(curY, curM, day))}
                  >
                    <span className={`${styles.dayNumber} ${todayCell ? styles.dayNumberToday : ''}`}>
                      {day}
                    </span>

                    {/* Meeting pills — up to 2 visible */}
                    <div className={styles.meetingPills}>
                      {dayMeetings.slice(0, 2).map(meet => (
                        <div
                          key={meet.id}
                          className={styles.meetingPill}
                          style={{ background: `${meet.color}18`, borderLeft: `3px solid ${meet.color}`, color: meet.color }}
                          onClick={e => { e.stopPropagation(); setSelectedMeeting(meet); setDetailOpen(true); }}
                        >
                          {meet.title.split(' ')[0]}
                        </div>
                      ))}
                      {dayMeetings.length > 2 && (
                        <div className={styles.morePill}>+{dayMeetings.length - 2} more</div>
                      )}
                    </div>

                    {/* Dots indicator */}
                    {dayMeetings.length > 0 && (
                      <div className={styles.meetingDots}>
                        {dayMeetings.slice(0, 3).map(meet => (
                          <span key={meet.id} className={styles.dot} style={{ background: meet.color }} />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* ── List View ── */
          <div className={styles.listView}>
            {allMeetingsList.map((meet, i) => {
              const Icon = TYPE_ICONS[meet.type] || CalendarIcon;
              return (
                <div
                  key={meet.id}
                  className={styles.listMeetingCard}
                  onClick={() => { setSelectedMeeting(meet); setDetailOpen(true); }}
                  style={{ animationDelay: `${i * 0.05}s` }}
                >
                  <div className={styles.listDateBadge}>
                    <span>{meet.dateKey.split('-')[2]}</span>
                    <span>{MONTH_NAMES[parseInt(meet.dateKey.split('-')[1]) - 1].substring(0, 3)}</span>
                  </div>
                  <div className={styles.listColorBar} style={{ background: meet.color }} />
                  <div className={styles.listMeetingInfo}>
                    <div className={styles.listMeetingTitle}>{meet.title}</div>
                    <div className={styles.listMeetingMeta}>
                      <span><Clock size={11} /> {meet.time} – {meet.endTime}</span>
                      <span
                        style={{ color: meet.color, background: `${meet.color}15`, padding: '1px 6px', borderRadius: 99, fontWeight: 600 }}
                      >
                        <Icon size={10} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 3 }} />
                        {TYPE_LABELS[meet.type] || 'Meeting'}
                      </span>
                      <span><Users size={11} /> {meet.attendees.length} attendees</span>
                    </div>
                  </div>
                  <ChevronRight size={16} style={{ color: 'var(--text-tertiary)', flexShrink: 0 }} />
                </div>
              );
            })}
            {allMeetingsList.length === 0 && (
              <div className="empty-state">
                <CalendarIcon className="empty-state-icon" />
                <div className="empty-state-title">No meetings scheduled</div>
                <div className="empty-state-desc">Click "New Meeting" to schedule your first meeting.</div>
              </div>
            )}
          </div>
        )}

        {/* ── Selected Day Panel ── */}
        {view === 'month' && (
          <div className={styles.dayPanel}>
            <div className={styles.dayPanelHeader}>
              <div>
                <div className={styles.dayPanelDate}>
                  {selectedDate
                    ? selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
                    : 'Select a day'}
                </div>
                <div className={styles.dayPanelCount}>
                  {selectedMeetings.length} meeting{selectedMeetings.length !== 1 ? 's' : ''}
                </div>
              </div>
              <button className="btn btn-primary btn-sm" onClick={() => {
                if (selectedDate) {
                  setNewDate(makeKey(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate()));
                }
                setShowModal(true);
              }}>
                <Plus size={13} />
              </button>
            </div>

            <div className={styles.dayPanelMeetings}>
              {selectedMeetings.length === 0 ? (
                <div className={styles.noMeetings}>
                  <CalendarIcon size={28} style={{ color: 'var(--text-tertiary)', opacity: 0.5 }} />
                  <p>No meetings on this day</p>
                </div>
              ) : (
                selectedMeetings.map(meet => {
                  const Icon = TYPE_ICONS[meet.type] || CalendarIcon;
                  return (
                    <div
                      key={meet.id}
                      className={styles.dayMeetingCard}
                      style={{ borderLeft: `4px solid ${meet.color}` }}
                      onClick={() => { setSelectedMeeting(meet); setDetailOpen(true); }}
                    >
                      <div className={styles.dayMeetingTop}>
                        <div className={styles.dayMeetingTitle}>{meet.title}</div>
                        <span
                          className={styles.dayMeetingType}
                          style={{ background: `${meet.color}15`, color: meet.color }}
                        >
                          <Icon size={10} />
                          {TYPE_LABELS[meet.type] || 'Meeting'}
                        </span>
                      </div>
                      <div className={styles.dayMeetingMeta}>
                        <span><Clock size={11} /> {meet.time} – {meet.endTime}</span>
                        <span><Users size={11} /> {meet.attendees.length} attendees</span>
                      </div>
                      <div className={styles.dayMeetingAttendees}>
                        {meet.attendees.slice(0, 4).map(name => (
                          <div
                            key={name}
                            className={`avatar avatar-sm ${av(name)}`}
                            title={name}
                            style={{ marginLeft: '-6px', border: '2px solid white', fontSize: '0.6rem' }}
                          >
                            {name[0]}
                          </div>
                        ))}
                        {meet.attendees.length > 4 && (
                          <div className={`avatar avatar-sm av-slate`} style={{ marginLeft: '-6px', border: '2px solid white', fontSize: '0.6rem' }}>
                            +{meet.attendees.length - 4}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Meeting Detail Modal ── */}
      {detailOpen && selectedMeeting && (
        <div className={styles.modalOverlay} onClick={() => setDetailOpen(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader} style={{ borderLeft: `5px solid ${selectedMeeting.color}` }}>
              <div>
                <div className={styles.modalTitle}>{selectedMeeting.title}</div>
                <div className={styles.modalSubtitle}>
                  {TYPE_LABELS[selectedMeeting.type] || 'Meeting'} · {selectedMeeting.time} – {selectedMeeting.endTime}
                </div>
              </div>
              <button className={styles.modalClose} onClick={() => setDetailOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <div className={styles.modalBody}>
              {selectedMeeting.description && (
                <div className={styles.modalSection}>
                  <div className="section-title">Description</div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {selectedMeeting.description}
                  </p>
                </div>
              )}

              <div className={styles.modalSection}>
                <div className="section-title">Attendees ({selectedMeeting.attendees.length})</div>
                <div className={styles.attendeeList}>
                  {selectedMeeting.attendees.length > 0 ? selectedMeeting.attendees.map(name => (
                    <div key={name} className={styles.attendeeItem}>
                      <div className={`avatar avatar-sm ${av(name)}`}>{name[0]}</div>
                      <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{name}</span>
                    </div>
                  )) : (
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)' }}>No attendees specified</span>
                  )}
                </div>
              </div>

              <div className={styles.modalActions}>
                {selectedMeeting.meetLink ? (
                  <a href={selectedMeeting.meetLink} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ textDecoration: 'none' }}>
                    <Video size={14} /> Join Google Meet
                  </a>
                ) : (
                  <button className="btn btn-primary">
                    <Video size={14} /> Join Meeting
                  </button>
                )}
                <button className="btn btn-secondary" onClick={() => handleDeleteMeeting(selectedMeeting.id)}>
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Add Meeting Modal ── */}
      {showModal && (
        <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div className={styles.modalTitle}>New Meeting</div>
              <button className={styles.modalClose} onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Meeting Title</label>
                <input className="input" placeholder="e.g. Q3 Strategy Review" value={newTitle} onChange={e => setNewTitle(e.target.value)} />
              </div>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Date</label>
                  <input className="input" type="date" value={newDate} onChange={e => setNewDate(e.target.value)} />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Time</label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input className="input" type="time" value={newTime} onChange={e => setNewTime(e.target.value)} style={{ flex: 1 }} />
                    <span style={{ alignSelf: 'center', color: 'var(--text-tertiary)' }}>to</span>
                    <input className="input" type="time" value={newEndTime} onChange={e => setNewEndTime(e.target.value)} style={{ flex: 1 }} />
                  </div>
                </div>
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Meeting Type</label>
                <select className="input" value={newType} onChange={e => setNewType(e.target.value)}>
                  <option value="video">Video Call</option>
                  <option value="call">Phone Call</option>
                  <option value="demo">Demo</option>
                  <option value="review">Review</option>
                </select>
              </div>
              
              {/* Google Meet Toggle */}
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', padding: '0.5rem 0', marginTop: '-0.25rem' }}>
                <input type="checkbox" checked={addMeet} onChange={e => setAddMeet(e.target.checked)} style={{ width: 16, height: 16, accentColor: 'var(--accent)' }} />
                <Video size={16} color="var(--text-secondary)" />
                <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)' }}>Add Google Meet link</span>
              </label>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Attendees (comma separated)</label>
                <input className="input" placeholder="Aisha M, Ryan K..." value={newAttendees} onChange={e => setNewAttendees(e.target.value)} />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Notes</label>
                <textarea className="input" rows={3} placeholder="Meeting agenda or notes..." style={{ resize: 'vertical' }} value={newDesc} onChange={e => setNewDesc(e.target.value)} />
              </div>

              <div className={styles.modalActions}>
                <button className="btn btn-secondary" onClick={() => setShowModal(false)} disabled={saving}>Cancel</button>
                <button className="btn btn-primary" onClick={handleSaveMeeting} disabled={saving || !newTitle.trim()}>
                  <Plus size={14} /> {saving ? 'Saving...' : 'Create Meeting'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarPage;
