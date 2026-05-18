'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import useAuthStore from '@/store/authStore';
import { projectsApi, tasksApi } from '@/lib/api';
import styles from './DashboardHome.module.css';

export default function DashboardHome() {
  const { user } = useAuthStore();
  const [projects, setProjects] = useState([]);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { projects: p } = await projectsApi.getAll();
      setProjects(p.slice(0, 6));
      if (p.length > 0) {
        const { tasks } = await tasksApi.getAll({ projectId: p[0]._id });
        setRecentTasks(tasks.slice(0, 5));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const statusColors = { todo: 'badge-todo', in_progress: 'badge-progress', review: 'badge-review', done: 'badge-done' };

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.skeletonHeader} />
        <div className={styles.statsRow}>
          {[1,2,3,4].map(i => <div key={i} className={`skeleton ${styles.statCard}`} />)}
        </div>
      </div>
    );
  }

  const totalTasks = recentTasks.length;
  const doneTasks = recentTasks.filter(t => t.status === 'done').length;
  const inProgressTasks = recentTasks.filter(t => t.status === 'in_progress').length;

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <p className={styles.greeting}>{greeting()},</p>
          <h1 className={styles.name}>{user?.username} 👋</h1>
        </div>
        <Link href="/dashboard/projects" className="btn btn-primary">
          + New Project
        </Link>
      </div>

      {/* Stats */}
      <div className={styles.statsRow}>
        <div className={styles.statCard}>
          <span className={styles.statNum}>{projects.length}</span>
          <span className={styles.statLabel}>Projects</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statNum}>{totalTasks}</span>
          <span className={styles.statLabel}>Tasks</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statNum}>{inProgressTasks}</span>
          <span className={styles.statLabel}>In Progress</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statNum}>{doneTasks}</span>
          <span className={styles.statLabel}>Completed</span>
        </div>
      </div>

      {/* Content grid */}
      <div className={styles.grid}>
        {/* Recent Projects */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Recent Projects</h2>
            <Link href="/dashboard/projects" className={styles.seeAll}>See all →</Link>
          </div>
          {projects.length === 0 ? (
            <div className={styles.empty}>
              <p>No projects yet.</p>
              <Link href="/dashboard/projects" className="btn btn-primary btn-sm">Create first project</Link>
            </div>
          ) : (
            <div className={styles.projectsList}>
              {projects.map((p) => (
                <Link key={p._id} href={`/dashboard/projects/${p._id}`} className={styles.projectItem}>
                  <div className={styles.projectColor} style={{ background: p.color }} />
                  <div className={styles.projectInfo}>
                    <span className={styles.projectName}>{p.title}</span>
                    <span className={styles.projectMeta}>{p.members?.length || 0} members</span>
                  </div>
                  <span className={`badge ${p.status === 'active' ? 'badge-progress' : 'badge-todo'}`}>
                    {p.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Recent Tasks */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Recent Tasks</h2>
          </div>
          {recentTasks.length === 0 ? (
            <div className={styles.empty}>
              <p>No tasks yet. Open a project and add tasks!</p>
            </div>
          ) : (
            <div className={styles.tasksList}>
              {recentTasks.map((t) => (
                <div key={t._id} className={styles.taskItem}>
                  <span className={`badge ${statusColors[t.status]}`}>{t.status.replace('_', ' ')}</span>
                  <span className={styles.taskTitle}>{t.title}</span>
                  <span className={`badge badge-${t.priority}`}>{t.priority}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
