'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { projectsApi } from '@/lib/api';
import styles from './Projects.module.css';

const COLORS = ['#f5a623','#4f8ef7','#34c77b','#f25c5c','#a78bfa','#f29b5c','#38bdf8','#fb7185'];

export default function ProjectsClient() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', color: COLORS[0], dueDate: '' });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { loadProjects(); }, []);

  const loadProjects = async (q = '') => {
    try {
      setLoading(true);
      const params = {};
      if (q) params.search = q;
      const { projects } = await projectsApi.getAll(params);
      setProjects(projects);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    const timeout = setTimeout(() => loadProjects(e.target.value), 400);
    return () => clearTimeout(timeout);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    setError('');
    try {
      const { project } = await projectsApi.create(form);
      setProjects((prev) => [project, ...prev]);
      setShowCreate(false);
      setForm({ title: '', description: '', color: COLORS[0], dueDate: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm('Delete this project and all its tasks?')) return;
    try {
      await projectsApi.delete(id);
      setProjects((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Projects</h1>
          <p className={styles.subtitle}>{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          + New Project
        </button>
      </div>

      {/* Search */}
      <div className={styles.searchBar}>
        <span className={styles.searchIcon}>⌕</span>
        <input
          className={styles.searchInput}
          placeholder="Search projects…"
          value={search}
          onChange={handleSearch}
        />
      </div>

      {/* Grid */}
      {loading ? (
        <div className={styles.grid}>
          {[1,2,3,4].map(i => <div key={i} className={`skeleton ${styles.skeletonCard}`} />)}
        </div>
      ) : projects.length === 0 ? (
        <div className={styles.empty}>
          <p className={styles.emptyIcon}>◈</p>
          <p>No projects found.</p>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
            Create your first project
          </button>
        </div>
      ) : (
        <div className={styles.grid}>
          {projects.map((p) => (
            <Link key={p._id} href={`/dashboard/projects/${p._id}`} className={styles.card}>
              <div className={styles.cardTop} style={{ background: `linear-gradient(135deg, ${p.color}22, ${p.color}08)`, borderBottom: `2px solid ${p.color}40` }}>
                <div className={styles.projectDot} style={{ background: p.color }} />
                <button
                  className={`btn btn-ghost btn-sm ${styles.deleteBtn}`}
                  onClick={(e) => handleDelete(p._id, e)}
                  title="Delete project"
                >
                  ✕
                </button>
              </div>
              <div className={styles.cardBody}>
                <h3 className={styles.cardTitle}>{p.title}</h3>
                <p className={styles.cardDesc}>{p.description || 'No description'}</p>
                <div className={styles.cardMeta}>
                  <div className={styles.memberAvatars}>
                    {p.members?.slice(0, 4).map((m) => (
                      <div key={m._id} className={`avatar avatar-sm ${styles.memberAvatar}`} title={m.username}>
                        {m.avatarUrl
                          ? <img src={m.avatarUrl} alt={m.username} style={{width:'100%',height:'100%',borderRadius:'50%',objectFit:'cover'}} />
                          : m?.username?.[0]?.toUpperCase() || '?'
                        }
                      </div>
                    ))}
                    {p.members?.length > 4 && (
                      <div className={`avatar avatar-sm ${styles.memberAvatar}`}>+{p.members.length - 4}</div>
                    )}
                  </div>
                  <span className={`badge ${p.status === 'active' ? 'badge-progress' : p.status === 'completed' ? 'badge-done' : 'badge-todo'}`}>
                    {p.status}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showCreate && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">New Project</h2>
              <button className="modal-close" onClick={() => setShowCreate(false)}>✕</button>
            </div>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="form-group">
                <label className="form-label">Project Name *</label>
                <input
                  className="form-input"
                  placeholder="My awesome project"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-input"
                  placeholder="What is this project about?"
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={form.dueDate}
                  onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Color</label>
                <div className={styles.colorPicker}>
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`${styles.colorSwatch} ${form.color === c ? styles.colorSelected : ''}`}
                      style={{ background: c }}
                      onClick={() => setForm((f) => ({ ...f, color: c }))}
                    />
                  ))}
                </div>
              </div>
              {error && <p className="form-error">{error}</p>}
              <div className="flex gap-3">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={creating} style={{ flex: 1 }}>
                  {creating ? 'Creating…' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
