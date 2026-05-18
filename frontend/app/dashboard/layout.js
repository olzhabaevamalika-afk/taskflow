'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import useAuthStore from '@/store/authStore';
import OnlineUsers from '@/components/realtime/OnlineUsers';
import styles from './dashboard.module.css';

export default function DashboardLayout({ children }) {
  const { user, isAuthenticated, isLoading, logout, init } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    init();
  }, []);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/auth/login');
    }
  }, [isLoading, isAuthenticated]);

  if (isLoading) {
    return (
      <div className={styles.loadingScreen}>
        <div className={styles.loadingSpinner}>⬡</div>
        <p>Loading TaskFlow…</p>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  const handleLogout = async () => {
    await logout();
    router.push('/auth/login');
  };

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: '⊞' },
    { href: '/dashboard/projects', label: 'Projects', icon: '◈' },
    { href: '/dashboard/profile', label: 'Profile', icon: '○' },
  ];

  return (
    <div className={styles.layout}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>⬡</span>
            <span className={styles.logoText}>TaskFlow</span>
          </div>
        </div>

        <nav className={styles.nav}>
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className={styles.navItem}>
              <span className={styles.navIcon}>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <OnlineUsers />
          <hr className="divider" />
          <div className={styles.userArea}>
            <Link href="/dashboard/profile" className={styles.userInfo}>
              <div className="avatar">
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.username} className="avatar" />
                ) : (
                  user?.username?.[0]?.toUpperCase()
                )}
              </div>
              <div className={styles.userMeta}>
                <span className={styles.userName}>{user?.username}</span>
                <span className={styles.userRole}>{user?.role}</span>
              </div>
            </Link>
            <button onClick={handleLogout} className={`btn btn-ghost btn-sm ${styles.logoutBtn}`} title="Logout">
              ↪
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className={styles.main}>
        {children}
      </main>
    </div>
  );
}
