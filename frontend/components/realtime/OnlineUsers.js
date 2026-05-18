'use client';
import { useState, useEffect } from 'react';
import { useWebSocket } from '@/hooks/useWebSocket';
import styles from './OnlineUsers.module.css';

export default function OnlineUsers() {
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [count, setCount] = useState(0);

  useWebSocket({
    onMessage: (msg) => {
      if (msg.type === 'users:online') {
        setOnlineUsers(msg.payload.users || []);
        setCount(msg.payload.count || 0);
      }
    },
  });

  if (count === 0) return null;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.dot} />
        <span className={styles.label}>{count} online</span>
      </div>
      <div className={styles.avatars}>
        {onlineUsers.slice(0, 5).map((u) => (
          <div key={u.userId} className={`avatar avatar-sm ${styles.avatar}`} title={u.username}>
            {(u.username || '?')[0].toUpperCase()}
          </div>
        ))}
        {count > 5 && (
          <div className={`avatar avatar-sm ${styles.avatar}`}>+{count - 5}</div>
        )}
      </div>
    </div>
  );
}
