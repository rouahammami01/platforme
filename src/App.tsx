import { useState, useEffect } from 'react';
import type { Page, Role, User } from './types';
import { supabase } from './lib/supabase';
import { getProfile, getNotifications } from './lib/db';

import Landing from './pages/Landing';
import Login from './pages/Login';
import DashboardLayout from './components/DashboardLayout';

import StudentDashboard from './pages/student/StudentDashboard';
import StudentNotes from './pages/student/StudentNotes';

import TeacherDashboard from './pages/teacher/TeacherDashboard';
import TeacherReports from './pages/teacher/TeacherReports';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminStudents from './pages/admin/AdminStudents';
import AdminTeachers from './pages/admin/AdminTeachers';
import AdminStats from './pages/admin/AdminStats';

import Subjects from './pages/Subjects';
import ReportUpload from './pages/ReportUpload';
import Soutenance from './pages/Soutenance';
import Notifications from './pages/Notifications';

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-800 to-primary-900 flex items-center justify-center">
      <div className="text-center">
        <img
          src="/assets/images/308058258_540935601169518_1370027259334785841_n.jpg"
          alt="ISI Kef"
          className="h-20 w-20 object-contain mx-auto mb-6 rounded-2xl bg-white/10 p-2"
        />
        <div className="w-8 h-8 border-3 border-white/20 border-t-white rounded-full animate-spin mx-auto" style={{ borderWidth: 3 }} />
        <p className="text-white/60 text-sm mt-4">Chargement...</p>
      </div>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>('landing');
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [notifCount, setNotifCount] = useState(0);

  // Check for existing session on mount
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        loadUserProfile(session.user.id);
      } else {
        setAuthLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        if (session?.user) {
          await loadUserProfile(session.user.id);
        } else {
          setUser(null);
          setPage('landing');
          setAuthLoading(false);
        }
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (userId: string) => {
    try {
      const profile = await getProfile(userId);
      if (profile) {
        const appUser: User = {
          name: profile.name,
          email: profile.email,
          role: profile.role as Role,
          department: profile.department,
          year: profile.year,
        };
        setUser(appUser);

        // Navigate to the right dashboard if not already there
        setPage((current) => {
          if (current === 'landing' || current === 'login') {
            if (profile.role === 'student') return 'student-dashboard';
            if (profile.role === 'teacher') return 'teacher-dashboard';
            return 'admin-dashboard';
          }
          return current;
        });

        // Load notification count
        const notifs = await getNotifications(userId);
        setNotifCount(notifs.filter((n) => !n.read).length);
      }
    } catch (err) {
      console.error('Error loading profile:', err);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error('Logout error:', err);
    }
    setUser(null);
    setPage('landing');
  };

  const navigate = (p: Page) => setPage(p);

  if (authLoading) return <LoadingScreen />;

  if (page === 'landing') return <Landing onNavigate={navigate} />;
  if (page === 'login') return <Login onNavigate={navigate} />;

  if (!user) {
    return <Login onNavigate={navigate} />;
  }

  const role = user.role as Role;

  const dashboardContent = () => {
    switch (page) {
      case 'student-dashboard':
        return <StudentDashboard user={user} onNavigate={navigate} />;
      case 'student-subjects':
        return <Subjects role={role} />;
      case 'student-report':
        return <ReportUpload />;
      case 'student-soutenance':
        return <Soutenance role={role} />;
      case 'student-notes':
        return <StudentNotes />;
      case 'student-notifications':
        return <Notifications onUnreadCountChange={setNotifCount} />;
      case 'student-profile':
        return <StudentDashboard user={user} onNavigate={navigate} />;

      case 'teacher-dashboard':
        return <TeacherDashboard user={user} onNavigate={navigate} />;
      case 'teacher-subjects':
        return <Subjects role={role} />;
      case 'teacher-students':
        return <AdminStudents />;
      case 'teacher-reports':
        return <TeacherReports />;
      case 'teacher-evaluations':
        return <TeacherReports />;
      case 'teacher-notifications':
        return <Notifications onUnreadCountChange={setNotifCount} />;

      case 'admin-dashboard':
        return <AdminDashboard user={user} onNavigate={navigate} />;
      case 'admin-students':
        return <AdminStudents />;
      case 'admin-teachers':
        return <AdminTeachers />;
      case 'admin-subjects':
        return <Subjects role={role} />;
      case 'admin-soutenance':
        return <Soutenance role={role} />;
      case 'admin-stats':
        return <AdminStats />;
      case 'admin-notifications':
        return <Notifications onUnreadCountChange={setNotifCount} />;
      case 'admin-settings':
        return <AdminDashboard user={user} onNavigate={navigate} />;

      default:
        return <StudentDashboard user={user} onNavigate={navigate} />;
    }
  };

  return (
    <DashboardLayout
      role={role}
      currentPage={page}
      user={user}
      onNavigate={navigate}
      onLogout={handleLogout}
      notifCount={notifCount}
    >
      {dashboardContent()}
    </DashboardLayout>
  );
}
