import { useEffect, useState } from 'react';
import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { Film, FolderOpen, Image, Inbox, LayoutDashboard, LogOut, Settings, Users, Layers } from 'lucide-react';
import { isConfigured, supabase } from '../lib/supabase';
import AdminLogin from './AdminLogin';
import { ToastProvider } from '../admin/common';
import Overview from '../admin/Overview';
import CategoriesManager from '../admin/CategoriesManager';
import AlbumsManager from '../admin/AlbumsManager';
import PhotosManager from '../admin/PhotosManager';
import VideosManager from '../admin/VideosManager';
import TeamManager from '../admin/TeamManager';
import InquiriesManager from '../admin/InquiriesManager';
import SettingsManager from '../admin/SettingsManager';
import '../styles/admin.css';

const NAV = [
  ['/admin', 'Overview', LayoutDashboard, true],
  ['/admin/categories', 'Categories', FolderOpen],
  ['/admin/albums', 'Albums', Layers],
  ['/admin/photos', 'Photos', Image],
  ['/admin/videos', 'YouTube Videos', Film],
  ['/admin/team', 'Team Members', Users],
  ['/admin/inquiries', 'Inquiries', Inbox],
  ['/admin/settings', 'Website Settings', Settings],
];

export default function AdminDashboard() {
  // state: loading | out | denied | ok
  const [state, setState] = useState('loading');
  const [user, setUser] = useState(null);

  useEffect(() => {
    document.title = 'Admin | Team Adhigraph';
    let meta = document.head.querySelector('meta[name="robots"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'robots'; document.head.appendChild(meta); }
    meta.content = 'noindex, nofollow';
    return () => meta.remove();
  }, []);

  useEffect(() => {
    if (!isConfigured) return;
    let active = true;
    async function check(session) {
      if (!session) { if (active) { setUser(null); setState('out'); } return; }
      const { data, error } = await supabase.rpc('is_admin');
      if (!active) return;
      setUser(session.user);
      setState(!error && data === true ? 'ok' : 'denied');
    }
    supabase.auth.getSession().then(({ data }) => check(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => { setTimeout(() => check(session), 0); });
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, []);

  if (!isConfigured) {
    return <div className="admin login-screen"><div className="login-card"><h1>Setup needed</h1>
      <p>Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment variables, then rebuild. See the README.</p></div></div>;
  }
  if (state === 'loading') return <div className="admin login-screen"><p className="a-note">Checking your session</p></div>;
  if (state === 'out') return <AdminLogin />;
  if (state === 'denied') {
    return (
      <div className="admin login-screen">
        <div className="login-card">
          <h1>No admin access</h1>
          <p>{user?.email} is signed in but is not on the administrator list. Add this account to <code>admin_users</code> in Supabase (see the README), then sign in again.</p>
          <button className="a-btn" onClick={() => supabase.auth.signOut()}>Sign out</button>
        </div>
      </div>
    );
  }

  return (
    <ToastProvider>
      <div className="admin shell">
        <aside className="sidebar">
          <div className="side-brand">Adhigraph<small>Admin</small></div>
          <nav aria-label="Admin">
            {NAV.map(([to, label, Icon, end]) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'active' : '')}><Icon size={18} aria-hidden="true" /> {label}</NavLink>
            ))}
            <a href="/" target="_blank" rel="noopener noreferrer" className="side-view">View website</a>
            <button onClick={() => supabase.auth.signOut()}><LogOut size={18} aria-hidden="true" /> Logout</button>
          </nav>
        </aside>
        <div className="content">
          <Routes>
            <Route index element={<Overview />} />
            <Route path="categories" element={<CategoriesManager />} />
            <Route path="albums" element={<AlbumsManager />} />
            <Route path="photos" element={<PhotosManager />} />
            <Route path="videos" element={<VideosManager />} />
            <Route path="team" element={<TeamManager />} />
            <Route path="inquiries" element={<InquiriesManager />} />
            <Route path="settings" element={<SettingsManager />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </div>
      </div>
    </ToastProvider>
  );
}
