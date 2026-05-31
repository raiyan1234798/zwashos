import React, { useState, useRef, useEffect } from 'react';
import { Send, Search, MoreHorizontal, Phone, Video, Smile } from 'lucide-react';
import styles from './Chat.module.css';

const AVATAR_COLORS = ['av-blue','av-violet','av-rose','av-amber','av-emerald','av-slate'];
function av(s: string) { return AVATAR_COLORS[(s||'A').charCodeAt(0) % AVATAR_COLORS.length]; }

interface Message { id: string; sender: string; text: string; time: string; isMine: boolean; }
interface Contact { id: string; name: string; role: string; status: 'online' | 'offline' | 'away'; lastMsg: string; lastTime: string; unread?: number; messages: Message[]; }

const CONTACTS: Contact[] = [
  {
    id: '1', name: 'Aisha Mensah', role: 'Sales Lead', status: 'online', lastMsg: 'Let me check the pipeline...', lastTime: '2m', unread: 3,
    messages: [
      { id: 'm1', sender: 'Aisha Mensah', text: 'Hey! Did you see the new lead from Acme Corp?', time: '10:12 AM', isMine: false },
      { id: 'm2', sender: 'Me', text: 'Yes! I just moved them to "Interested". Looking good 🎉', time: '10:14 AM', isMine: true },
      { id: 'm3', sender: 'Aisha Mensah', text: 'Let me check the pipeline real quick...', time: '10:15 AM', isMine: false },
      { id: 'm4', sender: 'Aisha Mensah', text: 'We\'re at 48 leads this month. Killing it! 💪', time: '10:16 AM', isMine: false },
    ]
  },
  {
    id: '2', name: 'Ryan Kumar', role: 'Product Manager', status: 'away', lastMsg: 'Demo call at 11 AM confirmed', lastTime: '18m',
    messages: [
      { id: 'm1', sender: 'Ryan Kumar', text: 'Demo call at 11 AM is confirmed with TechFlow.', time: '09:42 AM', isMine: false },
      { id: 'm2', sender: 'Me', text: 'Perfect. I\'ll prep the deck now.', time: '09:44 AM', isMine: true },
    ]
  },
  {
    id: '3', name: 'Priya Singh', role: 'Account Manager', status: 'online', lastMsg: 'NovaStar onboarding tomorrow', lastTime: '1h',
    messages: [
      { id: 'm1', sender: 'Priya Singh', text: 'The NovaStar onboarding call is tomorrow at 2 PM.', time: 'Yesterday', isMine: false },
      { id: 'm2', sender: 'Me', text: 'Got it, I\'ll send the agenda tonight.', time: 'Yesterday', isMine: true },
    ]
  },
  {
    id: '4', name: 'David Lowe', role: 'Tech Lead', status: 'offline', lastMsg: 'API docs are ready', lastTime: '3h',
    messages: [
      { id: 'm1', sender: 'David Lowe', text: 'API documentation is ready for review.', time: 'Yesterday', isMine: false },
    ]
  },
  {
    id: '5', name: 'Laura Kim', role: 'Designer', status: 'online', lastMsg: 'New mockups uploaded!', lastTime: '5h',
    messages: [
      { id: 'm1', sender: 'Laura Kim', text: 'New mockups are uploaded in Figma! 🎨', time: 'Yesterday', isMine: false },
    ]
  },
];

const STATUS_DOT: Record<string, string> = { online: '#10b981', away: '#f59e0b', offline: '#9ca3af' };

const ChatPage: React.FC = () => {
  const [activeId,     setActiveId]     = useState('1');
  const [inputText,    setInputText]    = useState('');
  const [conversations, setConversations] = useState(CONTACTS);
  const [query, setQuery] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const active = conversations.find(c => c.id === activeId)!;
  const filtered = conversations.filter(c =>
    c.name.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeId, active?.messages]);

  const sendMessage = () => {
    if (!inputText.trim()) return;
    const newMsg: Message = {
      id: Date.now().toString(),
      sender: 'Me',
      text: inputText.trim(),
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      isMine: true,
    };
    setConversations(prev =>
      prev.map(c => c.id === activeId
        ? { ...c, messages: [...c.messages, newMsg], lastMsg: newMsg.text, lastTime: 'now', unread: 0 }
        : c
      )
    );
    setInputText('');
  };

  return (
    <div className={styles.chatPage}>
      {/* Contacts Sidebar */}
      <div className={styles.contactsPanel}>
        <div className={styles.contactsHeader}>
          <h2 className={styles.contactsTitle}>Team Chat</h2>
        </div>
        <div className={styles.contactsSearch}>
          <Search size={14} className={styles.searchIcon} />
          <input className={styles.searchInput} placeholder="Search people..." value={query} onChange={e => setQuery(e.target.value)} />
        </div>
        <div className={styles.contactsList}>
          {filtered.map(contact => (
            <div
              key={contact.id}
              className={`${styles.contactItem} ${contact.id === activeId ? styles.contactActive : ''}`}
              onClick={() => { setActiveId(contact.id); setConversations(p => p.map(c => c.id === contact.id ? {...c, unread: 0} : c)); }}
            >
              <div className={styles.contactAvatarWrap}>
                <div className={`avatar avatar-md ${av(contact.name)}`}>{contact.name[0]}</div>
                <span className={styles.statusDot} style={{ background: STATUS_DOT[contact.status] }} />
              </div>
              <div className={styles.contactInfo}>
                <div className={styles.contactName}>{contact.name}</div>
                <div className={styles.contactPreview}>{contact.lastMsg}</div>
              </div>
              <div className={styles.contactMeta}>
                <span className={styles.contactTime}>{contact.lastTime}</span>
                {contact.unread ? <span className={styles.unreadBadge}>{contact.unread}</span> : null}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Message Pane */}
      <div className={styles.messagePane}>
        {/* Chat Header */}
        <div className={styles.chatHeader}>
          <div className={styles.chatHeaderLeft}>
            <div className={styles.chatAvatarWrap}>
              <div className={`avatar avatar-md ${av(active.name)}`}>{active.name[0]}</div>
              <span className={styles.statusDot} style={{ background: STATUS_DOT[active.status] }} />
            </div>
            <div>
              <div className={styles.chatName}>{active.name}</div>
              <div className={styles.chatStatus} style={{ color: STATUS_DOT[active.status] }}>
                {active.status.charAt(0).toUpperCase() + active.status.slice(1)} · {active.role}
              </div>
            </div>
          </div>
          <div className={styles.chatActions}>
            <button className="btn btn-ghost btn-sm btn-icon"><Phone size={16} /></button>
            <button className="btn btn-ghost btn-sm btn-icon"><Video size={16} /></button>
            <button className="btn btn-ghost btn-sm btn-icon"><MoreHorizontal size={16} /></button>
          </div>
        </div>

        {/* Messages */}
        <div className={styles.messages}>
          <div className={styles.dateSeparator}>Today</div>
          {active.messages.map((msg, i) => (
            <div key={msg.id} className={`${styles.messageRow} ${msg.isMine ? styles.messageRowMine : ''}`}>
              {!msg.isMine && (
                <div className={`avatar avatar-sm ${av(msg.sender)}`} style={{ flexShrink: 0 }}>{msg.sender[0]}</div>
              )}
              <div className={`${styles.bubble} ${msg.isMine ? styles.bubbleMine : styles.bubbleOther}`}>
                {msg.text}
                <span className={styles.bubbleTime}>{msg.time}</span>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className={styles.inputArea}>
          <button className={styles.emojiBtn}><Smile size={18} /></button>
          <input
            className={styles.messageInput}
            placeholder={`Message ${active.name}...`}
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
          />
          <button
            className={`btn btn-primary btn-sm ${styles.sendBtn}`}
            onClick={sendMessage}
            disabled={!inputText.trim()}
          >
            <Send size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
