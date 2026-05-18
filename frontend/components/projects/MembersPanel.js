'use client';
import React from 'react'; 
import { useState } from 'react';
import { projectsApi, usersApi } from '@/lib/api';
import useAuthStore from '@/store/authStore';
import styles from './MembersPanel.module.css';

export default function MembersPanel({ project, onClose, onUpdated }) {
  const { user } = useAuthStore();
  const [searchQ, setSearchQ] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const isOwner = project?.owner?._id === user?._id || project?.owner === user?._id;

  const handleSearch = async (e) => {
    const q = e.target.value;
    setSearchQ(q);
    if (q.length < 2) { setSearchResults([]); return; }
    setLoading(true);
    try {
      const { users } = await usersApi.search(q);
      setSearchResults(users.filter(u => !project?.members?.some(m => (m?._id || m) === u._id)));
    } catch {}
    finally { setLoading(false); }
  };

  const handleAdd = async (userId) => {
    try {
      const { project: updated } = await projectsApi.addMember(project._id, userId);
      onUpdated(updated);
      setSearchResults((prev) => prev.filter(u => u._id !== userId));
    } catch (err) { alert(err.message); }
  };

  const handleRemove = async (userId) => {
    if (!confirm('Remove this member?')) return;
    try {
      await projectsApi.removeMember(project._id, userId);
      onUpdated({ ...project, members: project.members.filter(m => (m?._id || m) !== userId) });
    } catch (err) { alert(err.message); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Team Members</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Current members */}
        <div className={styles.memberList}>
          {project?.members?.map((m) => {
            const isMe = (m?._id || m) === user?._id;
            const isProjectOwner = (m?._id || m) === (project?.owner?._id || project?.owner);
            
            
            let firstLetter = 'U';
            if (m && typeof m !== 'string' && m.username) {
              firstLetter = m.username[0].toUpperCase();
            }

            return (
              <div key={m?._id || m} className={styles.memberRow}>
                <div className="avatar">
                  {m?.avatarUrl
                    ? <img src={m.avatarUrl} alt={m?.username || 'Member'} style={{width:'100%',height:'100%',borderRadius:'50%',objectFit:'cover'}} />
                    : firstLetter
                  }
                </div>
                <div className={styles.memberInfo}>
                  <span className={styles.memberName}>
                    {typeof m === 'string' ? 'Member ID: ' + m : (m?.username || 'Member')}
                  </span>
                  {isProjectOwner && <span className={`badge badge-progress`}>owner</span>}
                  {m?.isOnline && <div className="online-dot" />}
                </div>
                {isOwner && !isMe && !isProjectOwner && (
                  <button className="btn btn-danger btn-sm" onClick={() => handleRemove(m?._id || m)}>
                    Remove
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Add members (owner only) */}
        {isOwner && (
          <>
            <hr className="divider" />
            <div className="form-group">
              <label className="form-label">Add Members</label>
              <input
                className="form-input"
                placeholder="Search by username or email…"
                value={searchQ}
                onChange={handleSearch}
              />
            </div>
            {loading && <p className={styles.searching}>Searching…</p>}
            {searchResults.length > 0 && (
              <div className={styles.searchResults}>
                {searchResults.map((u) => (
                  <div key={u._id} className={styles.resultRow}>
                    <div className="avatar avatar-sm">
                      {u?.avatarUrl 
                        ? <img src={u.avatarUrl} alt={u?.username} style={{width:'100%',height:'100%',borderRadius:'50%',objectFit:'cover'}} /> 
                        : (u?.username ? u.username[0].toUpperCase() : 'U')
                      }
                    </div>
                    <div className={styles.memberInfo} style={{ flex: 1 }}>
                      <span className={styles.memberName}>{u?.username || 'User'}</span>
                      <span className={styles.memberEmail}>{u?.email || ''}</span>
                    </div>
                    <button className="btn btn-primary btn-sm" onClick={() => handleAdd(u._id)}>Add</button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}