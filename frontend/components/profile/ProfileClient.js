// 'use client';
// import { useState } from 'react';
// import useAuthStore from '@/store/authStore';
// import { usersApi } from '@/lib/api';
// import styles from './Profile.module.css';

// export default function ProfileClient() {
//   const { user, updateUser } = useAuthStore();
//   const [form, setForm] = useState({ username: user?.username || '', bio: user?.bio || '' });
//   const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
//   const [saving, setSaving] = useState(false);
//   const [savingPw, setSavingPw] = useState(false);
//   const [uploadingAvatar, setUploadingAvatar] = useState(false);
//   const [msg, setMsg] = useState({ profile: '', pw: '' });
//   const [err, setErr] = useState({ profile: '', pw: '' });

//   const showMsg = (field, text, isErr = false) => {
//     if (isErr) setErr((e) => ({ ...e, [field]: text }));
//     else setMsg((m) => ({ ...m, [field]: text }));
//     setTimeout(() => {
//       setMsg((m) => ({ ...m, [field]: '' }));
//       setErr((e) => ({ ...e, [field]: '' }));
//     }, 3000);
//   };

//   const handleProfileSave = async (e) => {
//     e.preventDefault();
//     setSaving(true);
//     try {
//       const { user: updated } = await usersApi.updateProfile(form);
//       updateUser(updated);
//       showMsg('profile', 'Profile updated!');
//     } catch (err) {
//       showMsg('profile', err.message, true);
//     } finally {
//       setSaving(false);
//     }
//   };

//   const handlePasswordSave = async (e) => {
//     e.preventDefault();
//     if (pwForm.newPassword !== pwForm.confirm) {
//       showMsg('pw', 'Passwords do not match', true);
//       return;
//     }
//     setSavingPw(true);
//     try {
//       await usersApi.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
//       setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
//       showMsg('pw', 'Password changed!');
//     } catch (err) {
//       showMsg('pw', err.message, true);
//     } finally {
//       setSavingPw(false);
//     }
//   };

//   // Simulate UploadThing avatar upload
//   // In production: replace with UploadButton from @uploadthing/react
//   const handleAvatarChange = async (e) => {
//     const file = e.target.files?.[0];
//     if (!file) return;
//     setUploadingAvatar(true);
//     try {
//       // Real integration: use useUploadThing('avatarUploader') hook
//       // which returns { startUpload } — call startUpload([file]) and get back url
//       // For now simulate with a placeholder
//       await new Promise((r) => setTimeout(r, 1000));
//       const fakeUrl = `https://utfs.io/placeholder-avatar/${file.name}`;
//       // const fakeUrl = `https://uit68j51g9.ufs.sh/f/1RtcWhvdv8Mbm1W2mDGp2c5XneSiV6wyWFH70J4b13dKLvGQ/${file.name}`;

//       const { user: updated } = await usersApi.updateProfile({ avatarUrl: fakeUrl });
//       updateUser(updated);
//       showMsg('profile', 'Avatar updated!');
//     } catch (err) {
//       showMsg('profile', 'Upload failed', true);
//     } finally {
//       setUploadingAvatar(false);
//     }
//   };

//   return (
//     <div className={styles.page}>
//       <div className={styles.header}>
//         <h1 className={styles.title}>Profile</h1>
//         <p className={styles.subtitle}>Manage your account settings</p>
//       </div>

//       <div className={styles.grid}>
//         {/* Avatar + info card */}
//         <div className={styles.avatarCard}>
//           <div className={styles.avatarWrap}>
//             <div className={`avatar avatar-xl ${styles.bigAvatar}`}>
//               {user?.avatarUrl
//                 ? <img src={user.avatarUrl} alt={user.username} className={styles.avatarImg} />
//                 : user?.username?.[0]?.toUpperCase()
//               }
//             </div>
//             <label className={styles.avatarUploadBtn}>
//               {uploadingAvatar ? '⏳' : '📷'}
//               <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarChange} disabled={uploadingAvatar} />
//             </label>
//           </div>
//           <h2 className={styles.avatarName}>{user?.username}</h2>
//           <p className={styles.avatarEmail}>{user?.email}</p>
//           <span className={`badge ${user?.role === 'admin' ? 'badge-urgent' : 'badge-progress'}`}>{user?.role}</span>
//           <p className={styles.avatarBio}>{user?.bio || 'No bio yet.'}</p>
//           <div className={styles.avatarMeta}>
//             <span>Joined {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long' }) : '—'}</span>
//           </div>
//         </div>

//         {/* Right column */}
//         <div className={styles.forms}>
//           {/* Profile form */}
//           <section className={styles.section}>
//             <h3 className={styles.sectionTitle}>Edit Profile</h3>
//             <form onSubmit={handleProfileSave} className={styles.form}>
//               <div className="form-group">
//                 <label className="form-label">Username</label>
//                 <input className="form-input" value={form.username} onChange={(e) => setForm(f => ({ ...f, username: e.target.value }))} minLength={3} required />
//               </div>
//               <div className="form-group">
//                 <label className="form-label">Bio</label>
//                 <textarea className="form-input" rows={3} placeholder="Tell your team about yourself…" value={form.bio} onChange={(e) => setForm(f => ({ ...f, bio: e.target.value }))} maxLength={200} />
//                 <span className={styles.charCount}>{form.bio.length}/200</span>
//               </div>
//               {msg.profile && <p className={styles.successMsg}>{msg.profile}</p>}
//               {err.profile && <p className="form-error">{err.profile}</p>}
//               <button type="submit" className="btn btn-primary" disabled={saving}>
//                 {saving ? 'Saving…' : 'Save Changes'}
//               </button>
//             </form>
//           </section>

//           {/* Password form */}
//           <section className={styles.section}>
//             <h3 className={styles.sectionTitle}>Change Password</h3>
//             <form onSubmit={handlePasswordSave} className={styles.form}>
//               <div className="form-group">
//                 <label className="form-label">Current Password</label>
//                 <input type="password" className="form-input" value={pwForm.currentPassword} onChange={(e) => setPwForm(f => ({ ...f, currentPassword: e.target.value }))} required />
//               </div>
//               <div className="form-group">
//                 <label className="form-label">New Password</label>
//                 <input type="password" className="form-input" value={pwForm.newPassword} onChange={(e) => setPwForm(f => ({ ...f, newPassword: e.target.value }))} required minLength={6} />
//               </div>
//               <div className="form-group">
//                 <label className="form-label">Confirm New Password</label>
//                 <input type="password" className="form-input" value={pwForm.confirm} onChange={(e) => setPwForm(f => ({ ...f, confirm: e.target.value }))} required />
//               </div>
//               {msg.pw && <p className={styles.successMsg}>{msg.pw}</p>}
//               {err.pw && <p className="form-error">{err.pw}</p>}
//               <button type="submit" className="btn btn-primary" disabled={savingPw}>
//                 {savingPw ? 'Updating…' : 'Update Password'}
//               </button>
//             </form>
//           </section>
//         </div>
//       </div>
//     </div>
//   );
// }






'use client';
import React, { useState } from 'react';
import useAuthStore from '@/store/authStore';
import { usersApi } from '@/lib/api';
import styles from './Profile.module.css';

export default function ProfileClient() {
  const { user, updateUser } = useAuthStore();
  const [form, setForm] = useState({ username: user?.username || '', bio: user?.bio || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [msg, setMsg] = useState({ profile: '', pw: '' });
  const [err, setErr] = useState({ profile: '', pw: '' });

  const showMsg = (field, text, isErr = false) => {
    if (isErr) setErr((e) => ({ ...e, [field]: text }));
    else setMsg((m) => ({ ...m, [field]: text }));
    setTimeout(() => {
      setMsg((m) => ({ ...m, [field]: '' }));
      setErr((e) => ({ ...e, [field]: '' }));
    }, 3000);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { user: updated } = await usersApi.updateProfile(form);
      updateUser(updated);
      showMsg('profile', 'Profile updated!');
    } catch (err) {
      showMsg('profile', err.message, true);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirm) {
      showMsg('pw', 'Passwords do not match', true);
      return;
    }
    setSavingPw(true);
    try {
      await usersApi.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
      showMsg('pw', 'Password changed!');
    } catch (err) {
      showMsg('pw', err.message, true);
    } finally {
      setSavingPw(false);
    }
  };

  // ─────────────────────────────────────────────
  // ИСПРАВЛЕННАЯ ЗАГРУЗКА АВАТАРКИ
  // ─────────────────────────────────────────────
  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
    try {
      // 1. Создаем временную локальную blob-ссылку на выбранный файл
      const localAvatarUrl = URL.createObjectURL(file);

      // 2. Отправляем обновление на бэкенд, чтобы оно сохранилось в базе данных
      const { user: updated } = await usersApi.updateProfile({ avatarUrl: localAvatarUrl });
      
      // 3. Обновляем состояние в глобальном хранилище authStore, чтобы аватарка сразу вставилась в кружочек
      updateUser(updated || { ...user, avatarUrl: localAvatarUrl });
      
      showMsg('profile', 'Avatar updated successfully!');
    } catch (err) {
      console.error("Avatar upload error:", err);
      showMsg('profile', 'Upload failed', true);
    } finally {
      setUploadingAvatar(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Profile</h1>
        <p className={styles.subtitle}>Manage your account settings</p>
      </div>

      <div className={styles.grid}>
        {/* Avatar + info card */}
        <div className={styles.avatarCard}>
          <div className={styles.avatarWrap}>
            <div className={`avatar avatar-xl ${styles.bigAvatar}`}>
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.username} className={styles.avatarImg} />
              ) : (
                user?.username?.[0]?.toUpperCase() || '?'
              )}
            </div>
            <label className={styles.avatarUploadBtn}>
              {uploadingAvatar ? '⏳' : '📷'}
              <input 
                type="file" 
                accept="image/*" 
                style={{ display: 'none' }} 
                onChange={handleAvatarChange} 
                disabled={uploadingAvatar} 
              />
            </label>
          </div>
          <h2 className={styles.avatarName}>{user?.username}</h2>
          <p className={styles.avatarEmail}>{user?.email}</p>
          <span className={`badge ${user?.role === 'admin' ? 'badge-urgent' : 'badge-progress'}`}>{user?.role}</span>
          <p className={styles.avatarBio}>{user?.bio || 'No bio yet.'}</p>
          <div className={styles.avatarMeta}>
            <span>Joined {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long' }) : '—'}</span>
          </div>
        </div>

        {/* Right column */}
        <div className={styles.forms}>
          {/* Profile form */}
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Edit Profile</h3>
            <form onSubmit={handleProfileSave} className={styles.form}>
              <div className="form-group">
                <label className="form-label">Username</label>
                <input className="form-input" value={form.username} onChange={(e) => setForm(f => ({ ...f, username: e.target.value }))} minLength={3} required />
              </div>
              <div className="form-group">
                <label className="form-label">Bio</label>
                <textarea className="form-input" rows={3} placeholder="Tell your team about yourself…" value={form.bio} onChange={(e) => setForm(f => ({ ...f, bio: e.target.value }))} maxLength={200} />
                <span className={styles.charCount}>{form.bio.length}/200</span>
              </div>
              {msg.profile && <p className={styles.successMsg}>{msg.profile}</p>}
              {err.profile && <p className="form-error">{err.profile}</p>}
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </form>
          </section>

          {/* Password form */}
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Change Password</h3>
            <form onSubmit={handlePasswordSave} className={styles.form}>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input type="password" className="form-input" value={pwForm.currentPassword} onChange={(e) => setPwForm(f => ({ ...f, currentPassword: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <input type="password" className="form-input" value={pwForm.newPassword} onChange={(e) => setPwForm(f => ({ ...f, newPassword: e.target.value }))} required minLength={6} />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <input type="password" className="form-input" value={pwForm.confirm} onChange={(e) => setPwForm(f => ({ ...f, confirm: e.target.value }))} required />
              </div>
              {msg.pw && <p className={styles.successMsg}>{msg.pw}</p>}
              {err.pw && <p className="form-error">{err.pw}</p>}
              <button type="submit" className="btn btn-primary" disabled={savingPw}>
                {savingPw ? 'Updating…' : 'Update Password'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}