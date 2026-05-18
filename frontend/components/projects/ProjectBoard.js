'use client';
import { useState, useEffect, useCallback } from 'react';
import { projectsApi, tasksApi, tagsApi } from '@/lib/api';
import { useWebSocket } from '@/hooks/useWebSocket';
import TaskCard from './TaskCard';
import TaskModal from './TaskModal';
import MembersPanel from './MembersPanel';
import styles from './ProjectBoard.module.css';

const COLUMNS = [
  { key: 'todo',        label: 'To Do',      icon: '○' },
  { key: 'in_progress', label: 'In Progress', icon: '◐' },
  { key: 'review',      label: 'Review',      icon: '◑' },
  { key: 'done',        label: 'Done',        icon: '●' },
];

export default function ProjectBoard({ projectId }) {
  const [project, setProject] = useState(null);
  const [tasks, setTasks]     = useState([]);
  const [tags, setTags]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [filterTag, setFilterTag] = useState('');
  const [showTask, setShowTask]   = useState(null); // null | 'new' | taskObject
  const [showMembers, setShowMembers] = useState(false);
  const [newTaskCol, setNewTaskCol]   = useState('todo');

  // WebSocket real-time updates
  const handleWsMessage = useCallback((msg) => {
    switch (msg.type) {
      case 'task:create':
        setTasks((prev) => {
          if (prev.some(t => t._id === msg.payload.task._id)) return prev;
          return [...prev, msg.payload.task];
        });
        break;
      case 'task:update':
        setTasks((prev) => prev.map((t) => t._id === msg.payload.task._id ? msg.payload.task : t));
        break;
      case 'task:delete':
        setTasks((prev) => prev.filter((t) => t._id !== msg.payload.taskId));
        break;
    }
  }, []);

  useWebSocket({ onMessage: handleWsMessage, projectId });

  useEffect(() => {
    loadProject();
  }, [projectId]);

  const loadProject = async () => {
    try {
      setLoading(true);
      const [{ project }, { tasks }, { tags }] = await Promise.all([
        projectsApi.getById(projectId),
        tasksApi.getAll({ projectId }),
        tagsApi.getByProject(projectId),
      ]);
      setProject(project);
      setTasks(tasks);
      setTags(tags);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const filteredTasks = tasks.filter((t) => {
    const matchSearch = !search || t.title.toLowerCase().includes(search.toLowerCase());
    const matchTag = !filterTag || t.tags?.some((tag) => tag._id === filterTag);
    return matchSearch && matchTag;
  });

  const tasksByStatus = (status) => filteredTasks.filter((t) => t.status === status);

  const handleTaskCreated = (task) => {
    setTasks((prev) => [...prev, task]);
    setShowTask(null);
  };

  const handleTaskUpdated = (task) => {
    setTasks((prev) => prev.map((t) => t._id === task._id ? task : t));
    setShowTask(null);
  };

  const handleTaskDeleted = (taskId) => {
    setTasks((prev) => prev.filter((t) => t._id !== taskId));
    setShowTask(null);
  };

  const handleStatusChange = async (task, newStatus) => {
    try {
      const { task: updated } = await tasksApi.update(task._id, { status: newStatus });
      setTasks((prev) => prev.map((t) => t._id === updated._id ? updated : t));
    } catch (e) {
      alert(e.message);
    }
  };

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={`skeleton ${styles.headerSkeleton}`} />
        <div className={styles.board}>
          {COLUMNS.map(c => <div key={c.key} className={`skeleton ${styles.columnSkeleton}`} />)}
        </div>
      </div>
    );
  }

  if (!project) return <div className={styles.page}><p>Project not found.</p></div>;

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.projectDot} style={{ background: project.color }} />
          <div>
            <h1 className={styles.projectTitle}>{project.title}</h1>
            {project.description && <p className={styles.projectDesc}>{project.description}</p>}
          </div>
        </div>
        <div className={styles.headerActions}>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowMembers(true)}>
            👥 {project.members?.length} members
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => { setNewTaskCol('todo'); setShowTask('new'); }}>
            + Add Task
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        <div className={styles.searchWrap}>
          <input
            className={styles.searchInput}
            placeholder="Search tasks…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {tags.length > 0 && (
          <select
            className="form-input"
            style={{ width: 'auto' }}
            value={filterTag}
            onChange={(e) => setFilterTag(e.target.value)}
          >
            <option value="">All tags</option>
            {tags.map((t) => (
              <option key={t._id} value={t._id}>{t.name}</option>
            ))}
          </select>
        )}
      </div>

      {/* Kanban Board */}
      <div className={styles.board}>
        {COLUMNS.map((col) => {
          const colTasks = tasksByStatus(col.key);
          return (
            <div key={col.key} className={styles.column}>
              <div className={styles.columnHeader}>
                <div className={styles.columnTitle}>
                  <span className={styles.columnIcon}>{col.icon}</span>
                  <span>{col.label}</span>
                </div>
                <div className={styles.columnMeta}>
                  <span className={styles.taskCount}>{colTasks.length}</span>
                  <button
                    className={`btn btn-ghost btn-sm`}
                    onClick={() => { setNewTaskCol(col.key); setShowTask('new'); }}
                    title="Add task"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className={styles.taskList}>
                {colTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onClick={() => setShowTask(task)}
                    onStatusChange={handleStatusChange}
                  />
                ))}
                {colTasks.length === 0 && (
                  <div className={styles.emptyCol} onClick={() => { setNewTaskCol(col.key); setShowTask('new'); }}>
                    <span>Drop tasks here</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Task Modal */}
      {showTask && (
        <TaskModal
          task={showTask === 'new' ? null : showTask}
          projectId={projectId}
          defaultStatus={newTaskCol}
          members={project.members || []}
          tags={tags}
          onCreated={handleTaskCreated}
          onUpdated={handleTaskUpdated}
          onDeleted={handleTaskDeleted}
          onClose={() => setShowTask(null)}
        />
      )}

      {/* Members Panel */}
      {showMembers && (
        <MembersPanel
          project={project}
          onClose={() => setShowMembers(false)}
          onUpdated={(p) => setProject(p)}
        />
      )}
    </div>
  );
}
