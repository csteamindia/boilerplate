import { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '../context/AuthContext.js';
import api from '../api/axios.js';

interface Contact {
  id: number;
  name: string;
  email: string;
  role?: {
    name: string;
  } | null;
}

interface Message {
  id: number;
  senderId: number;
  receiverId: number;
  content: string;
  createdAt: string;
}

export default function Chat() {
  const { user } = useAuth();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [activeContact, setActiveContact] = useState<Contact | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState<string>('');

  // Real-time tracking
  const [onlineUsers, setOnlineUsers] = useState<Set<number>>(new Set());
  const [unreadCounts, setUnreadCounts] = useState<{ [userId: number]: number }>({});
  const [loadingContacts, setLoadingContacts] = useState<boolean>(true);
  const [loadingMessages, setLoadingMessages] = useState<boolean>(false);

  const socketRef = useRef<Socket | null>(null);
  const messageEndRef = useRef<HTMLDivElement | null>(null);

  const getSocketUrl = () => {
    const apiBase = api.defaults.baseURL || 'http://localhost:5000/api';
    return apiBase.replace(/\/api\/?$/, '');
  };

  useEffect(() => {
    async function loadContacts() {
      try {
        const response = await api.get('/users/contacts');
        setContacts(response.data.contacts || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingContacts(false);
      }
    }
    loadContacts();
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const socketUrl = getSocketUrl();
    const socket = io(socketUrl, { auth: { token } });
    socketRef.current = socket;

    socket.on('user_status', (data: { userId: number; status: 'online' | 'offline' }) => {
      setOnlineUsers((prev) => {
        const updated = new Set(prev);
        if (data.status === 'online') {
          updated.add(data.userId);
        } else {
          updated.delete(data.userId);
        }
        return updated;
      });
    });

    socket.on('receive_message', (message: Message) => {
      if (activeContact && message.senderId === activeContact.id) {
        setMessages((prev) => [...prev, message]);
      } else {
        setUnreadCounts((prev) => ({
          ...prev,
          [message.senderId]: (prev[message.senderId] || 0) + 1,
        }));
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [activeContact]);

  useEffect(() => {
    if (!activeContact) return;
    const activeId = activeContact.id;

    async function loadHistory() {
      setLoadingMessages(true);
      try {
        const response = await api.get(`/chat/history/${activeId}`);
        setMessages(response.data.messages || []);
        setUnreadCounts((prev) => ({ ...prev, [activeId]: 0 }));
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingMessages(false);
      }
    }

    loadHistory();
  }, [activeContact]);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'auto' });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeContact || !socketRef.current) return;

    const messageData = {
      receiverId: activeContact.id,
      content: inputText.trim(),
    };

    socketRef.current.emit('send_message', messageData, (response: any) => {
      if (response && response.success && response.message) {
        setMessages((prev) => [...prev, response.message]);
      }
    });

    setInputText('');
  };

  return (
    <div style={{
      display: 'flex',
      height: '65vh',
      border: '1px solid var(--border-color)',
      borderRadius: 'var(--radius-sm)',
      overflow: 'hidden',
      background: 'var(--bg-secondary)',
    }}>
      {/* Contact list side */}
      <div style={{
        width: '260px',
        borderRight: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        background: 'rgba(0,0,0,0.1)'
      }}>
        <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', fontWeight: 'bold' }}>
          Contacts
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '0.5rem' }}>
          {loadingContacts ? (
            <div style={{ padding: '1rem', textAlign: 'center', fontSize: '0.85rem' }}>Loading...</div>
          ) : contacts.length === 0 ? (
            <div style={{ padding: '1rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No contacts</div>
          ) : (
            contacts.map((c) => {
              const isSelected = activeContact?.id === c.id;
              const isOnline = onlineUsers.has(c.id);
              const unread = unreadCounts[c.id] || 0;

              return (
                <div
                  key={c.id}
                  onClick={() => setActiveContact(c)}
                  style={{
                    padding: '0.75rem',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    background: isSelected ? 'rgba(255,255,255,0.05)' : 'transparent',
                    border: isSelected ? '1px solid var(--border-color)' : '1px solid transparent',
                    marginBottom: '0.25rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {c.name}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {c.role?.name || 'User'} • <span style={{ color: isOnline ? 'var(--accent)' : 'var(--text-muted)' }}>{isOnline ? 'Online' : 'Offline'}</span>
                    </div>
                  </div>
                  {unread > 0 && (
                    <span style={{
                      background: 'var(--primary)', color: 'white', fontSize: '0.75rem',
                      padding: '0.1rem 0.4rem', borderRadius: '10px', fontWeight: 'bold'
                    }}>
                      {unread}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Message window side */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {activeContact ? (
          <>
            {/* Header */}
            <div style={{
              padding: '0.75rem 1rem', borderBottom: '1px solid var(--border-color)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.05)'
            }}>
              <div>
                <strong style={{ fontSize: '0.95rem' }}>{activeContact.name}</strong>
                <span style={{ fontSize: '0.75rem', marginLeft: '0.5rem', color: 'var(--text-secondary)' }}>({activeContact.role?.name || 'User'})</span>
              </div>
              <span style={{ fontSize: '0.8rem', color: onlineUsers.has(activeContact.id) ? 'var(--accent)' : 'var(--text-muted)' }}>
                {onlineUsers.has(activeContact.id) ? '● Online' : '○ Offline'}
              </span>
            </div>

            {/* Log */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {loadingMessages ? (
                <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Loading history...</div>
              ) : messages.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem', fontSize: '0.85rem' }}>No messages yet.</div>
              ) : (
                messages.map((m) => {
                  const mine = m.senderId === user?.id;
                  return (
                    <div
                      key={m.id}
                      style={{
                        alignSelf: mine ? 'flex-end' : 'flex-start',
                        maxWidth: '70%',
                        background: mine ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                        border: mine ? 'none' : '1px solid var(--border-color)',
                        padding: '0.6rem 0.8rem',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.9rem',
                        wordBreak: 'break-word',
                      }}
                    >
                      <div>{m.content}</div>
                      <div style={{
                        fontSize: '0.7rem', color: mine ? 'rgba(255,255,255,0.6)' : 'var(--text-muted)',
                        textAlign: 'right', marginTop: '0.2rem'
                      }}>
                        {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messageEndRef} />
            </div>

            {/* Input bar */}
            <form onSubmit={handleSendMessage} style={{
              padding: '0.75rem', borderTop: '1px solid var(--border-color)',
              display: 'flex', gap: '0.5rem', background: 'rgba(0,0,0,0.05)'
            }}>
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type a message..."
                className="form-input"
                style={{ flex: 1, padding: '0.5rem 0.75rem', fontSize: '0.9rem' }}
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
                Send
              </button>
            </form>
          </>
        ) : (
          <div style={{ display: 'flex', flex: 1, justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Select a contact to start chatting.
          </div>
        )}
      </div>
    </div>
  );
}
