'use client';
import styles from './TaskCard.module.css';

const priorityColors = {
  low: 'badge-low',
  medium: 'badge-medium',
  high: 'badge-high',
  urgent: 'badge-urgent',
};

export default function TaskCard({ task, onClick, onStatusChange }) {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';

  return (
    <div className={styles.card} onClick={onClick}>
      {/* Tags */}
      {task.tags?.length > 0 && (
        <div className={styles.tags}>
          {task.tags.map((tag) => (
            <span key={tag._id} className={styles.tag} style={{ background: tag.color + '22', color: tag.color, borderColor: tag.color + '44' }}>
              {tag.name}
            </span>
          ))}
        </div>
      )}

      <p className={styles.title}>{task.title}</p>

      {task.description && (
        <p className={styles.desc}>{task.description}</p>
      )}

      {task.attachmentUrl && (
        <div className={styles.attachment}>
          📎 {task.attachmentName || 'Attachment'}
        </div>
      )}

      <div className={styles.footer}>
        <div className={styles.footerLeft}>
          <span className={`badge ${priorityColors[task.priority]}`}>{task.priority}</span>
          {isOverdue && <span className="badge badge-urgent">overdue</span>}
        </div>
        <div className={styles.footerRight}>
          {task.dueDate && (
            <span className={`${styles.dueDate} ${isOverdue ? styles.overdue : ''}`}>
              {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          )}
          {task.assignee && (
            <div className="avatar avatar-sm" title={task.assignee.username}>
              {task.assignee.avatarUrl
                ? <img src={task.assignee.avatarUrl} alt={task.assignee.username} style={{width:'100%',height:'100%',borderRadius:'50%',objectFit:'cover'}} />
                : task.assignee.username[0].toUpperCase()
              }
            </div>
          )}
        </div>
      </div>

      {/* Quick status change */}
      <div className={styles.statusRow} onClick={(e) => e.stopPropagation()}>
        {['todo', 'in_progress', 'review', 'done'].map((s) => (
          <button
            key={s}
            className={`${styles.statusBtn} ${task.status === s ? styles.statusActive : ''}`}
            onClick={() => task.status !== s && onStatusChange(task, s)}
            title={s.replace('_', ' ')}
          />
        ))}
      </div>
    </div>
  );
}
