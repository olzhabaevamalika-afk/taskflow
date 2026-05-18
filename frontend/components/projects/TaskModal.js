'use client';
import { useState, useEffect } from 'react';
import { tasksApi, commentsApi } from '@/lib/api';
import styles from './TaskModal.module.css';

export default function TaskModal({ task, projectId, defaultStatus, members, tags, onCreated, onUpdated, onDeleted, onClose }) {
  const isNew = !task;
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    status: task?.status || defaultStatus || 'todo',
    priority: task?.priority || 'medium',
    assignee: task?.assignee?._id || '',
    dueDate: task?.dueDate ? task.dueDate.split('T')[0] : '',
    selectedTags: task?.tags?.map(t => t._id) || [],
    attachmentUrl: task?.attachmentUrl || '',
    attachmentName: task?.attachmentName || '',
  });
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('details');
  const [uploadingFile, setUploadingFile] = useState(false);

  useEffect(() => {
    if (!isNew && activeTab === 'comments') {
      loadComments();
    }
  }, [activeTab, isNew]);

  const loadComments = async () => {
    try {
      const { comments } = await commentsApi.getByTask(task._id);
      setComments(comments);
    } catch (e) {}
  };

  const handleChange = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const toggleTag = (tagId) => {
    setForm((f) => ({
      ...f,
      selectedTags: f.selectedTags.includes(tagId)
        ? f.selectedTags.filter((t) => t !== tagId)
        : [...f.selectedTags, tagId],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        title: form.title,
        description: form.description,
        status: form.status,
        priority: form.priority,
        assignee: form.assignee || null,
        dueDate: form.dueDate || null,
        tags: form.selectedTags,
        attachmentUrl: form.attachmentUrl || null,
        attachmentName: form.attachmentName || null,
        projectId,
      };

      if (isNew) {
        const { task: created } = await tasksApi.create(payload);
        onCreated(created);
      } else {
        const { task: updated } = await tasksApi.update(task._id, payload);
        onUpdated(updated);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this task?')) return;
    try {
      await tasksApi.delete(task._id);
      onDeleted(task._id);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const { comment } = await commentsApi.create({ content: newComment, taskId: task._id });
      setComments((prev) => [...prev, comment]);
      setNewComment('');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await commentsApi.delete(commentId);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch (err) {}
  };

  // Simulate UploadThing file upload (replace with real UploadButton in production)
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    // In production: use UploadThing's useUploadThing hook here
    // For now we store file name as placeholder
    setTimeout(() => {
      handleChange('attachmentUrl', `https://utfs.io/placeholder/${file.name}`);
      handleChange('attachmentName', file.name);
      setUploadingFile(false);
    }, 800);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className={`modal ${styles.modal}`} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <h2 className="modal-title">{isNew ? 'New Task' : 'Edit Task'}</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            {!isNew && (
              <button className="btn btn-danger btn-sm" onClick={handleDelete}>Delete</button>
            )}
            <button className="modal-close" onClick={onClose}>✕</button>
          </div>
        </div>

        {/* Tabs (only for existing tasks) */}
        {!isNew && (
          <div className={styles.tabs}>
            <button className={`${styles.tab} ${activeTab === 'details' ? styles.tabActive : ''}`} onClick={() => setActiveTab('details')}>Details</button>
            <button className={`${styles.tab} ${activeTab === 'comments' ? styles.tabActive : ''}`} onClick={() => setActiveTab('comments')}>
              Comments {comments.length > 0 && `(${comments.length})`}
            </button>
          </div>
        )}

        {/* Details Tab */}
        {(isNew || activeTab === 'details') && (
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input className="form-input" value={form.title} onChange={(e) => handleChange('title', e.target.value)} required placeholder="Task title" />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-input" value={form.description} onChange={(e) => handleChange('description', e.target.value)} placeholder="Describe the task…" rows={3} />
            </div>

            <div className={styles.row2}>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-input" value={form.status} onChange={(e) => handleChange('status', e.target.value)}>
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="review">Review</option>
                  <option value="done">Done</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select className="form-input" value={form.priority} onChange={(e) => handleChange('priority', e.target.value)}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div className={styles.row2}>
              <div className="form-group">
                <label className="form-label">Assignee</label>
                <select className="form-input" value={form.assignee} onChange={(e) => handleChange('assignee', e.target.value)}>
                  <option value="">Unassigned</option>
                  {members.map((m) => (
                    <option key={m._id} value={m._id}>{m.username}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input type="date" className="form-input" value={form.dueDate} onChange={(e) => handleChange('dueDate', e.target.value)} />
              </div>
            </div>

            {/* Tags (many-to-many) */}
            {tags.length > 0 && (
              <div className="form-group">
                <label className="form-label">Tags</label>
                <div className={styles.tagPicker}>
                  {tags.map((tag) => (
                    <button
                      key={tag._id}
                      type="button"
                      className={`${styles.tagOption} ${form.selectedTags.includes(tag._id) ? styles.tagSelected : ''}`}
                      style={{ '--tag-color': tag.color }}
                      onClick={() => toggleTag(tag._id)}
                    >
                      {tag.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* File Upload (UploadThing) */}
            <div className="form-group">
              <label className="form-label">Attachment (via UploadThing)</label>
              <div className={styles.uploadArea}>
                {form.attachmentUrl ? (
                  <div className={styles.uploadedFile}>
                    <span>📎 {form.attachmentName}</span>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => { handleChange('attachmentUrl',''); handleChange('attachmentName',''); }}>✕</button>
                  </div>
                ) : (
                  <label className={styles.uploadLabel}>
                    {uploadingFile ? 'Uploading…' : '+ Upload file'}
                    <input type="file" style={{ display: 'none' }} onChange={handleFileChange} disabled={uploadingFile} />
                  </label>
                )}
              </div>
            </div>

            {error && <p className="form-error">{error}</p>}

            <div className="flex gap-3">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={saving}>
                {saving ? 'Saving…' : isNew ? 'Create Task' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}

        {/* Comments Tab */}
        {!isNew && activeTab === 'comments' && (
          <div className={styles.commentsPanel}>
            <div className={styles.commentsList}>
              {comments.length === 0 ? (
                <p className={styles.noComments}>No comments yet. Be the first!</p>
              ) : (
                comments.map((c) => (
                  <div key={c._id} className={styles.comment}>
                    <div className="avatar avatar-sm">
                      {c.author.avatarUrl
                        ? <img src={c.author.avatarUrl} alt={c.author.username} style={{width:'100%',height:'100%',borderRadius:'50%',objectFit:'cover'}} />
                        : c.author.username[0].toUpperCase()
                      }
                    </div>
                    <div className={styles.commentBody}>
                      <div className={styles.commentHeader}>
                        <span className={styles.commentAuthor}>{c.author.username}</span>
                        <span className={styles.commentTime}>{new Date(c.createdAt).toLocaleString()}</span>
                        {c.isEdited && <span className={styles.edited}>edited</span>}
                      </div>
                      <p className={styles.commentContent}>{c.content}</p>
                    </div>
                    <button className="btn btn-ghost btn-sm" onClick={() => handleDeleteComment(c._id)} style={{ opacity: 0.5 }}>✕</button>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={handleAddComment} className={styles.commentForm}>
              <textarea
                className="form-input"
                placeholder="Add a comment…"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={2}
              />
              <button type="submit" className="btn btn-primary btn-sm" disabled={!newComment.trim()}>
                Comment
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
