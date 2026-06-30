import { useState } from 'react';
import {
  LayoutDashboard, BookOpen, FileText, Calendar, Star, Bell, User, LogOut,
  ChevronLeft, ChevronRight, Users, ClipboardList, BarChart3, Settings,
  BookMarked, MessageSquare, GraduationCap, Briefcase, Award, ChevronDown
} from 'lucide-react';
import type { Page, Role, User as UserType } from '../types';

interface SidebarProps {
  role: Role;
  currentPage: Page;
  user: UserType;
  onNavigate: (page: Page) => void;
  onLogout: () => void;
  notifCount?: number;
}

interface NavItem {
  label: string;
  page: Page;
  icon: React.ReactNode;
}

function getNavItems(role: Role): NavItem[] {
  if (role === 'student') {
    return [
      { label: 'Tableau de bord', page: 'student-dashboard', icon: <LayoutDashboard size={18} /> },
      { label: 'Sujets PFE/PFA', page: 'student-subjects', icon: <BookOpen size={18} /> },
      { label: 'Mon Projet', page: 'student-dashboard', icon: <Briefcase size={18} /> },
      { label: 'Déposer Rapport', page: 'student-report', icon: <FileText size={18} /> },
      { label: 'Planning Soutenance', page: 'student-soutenance', icon: <Calendar size={18} /> },
      { label: 'Notes', page: 'student-notes', icon: <Star size={18} /> },
      { label: 'Notifications', page: 'student-notifications', icon: <Bell size={18} /> },
      { label: 'Profil', page: 'student-profile', icon: <User size={18} /> },
    ];
  }
  if (role === 'teacher') {
    return [
      { label: 'Tableau de bord', page: 'teacher-dashboard', icon: <LayoutDashboard size={18} /> },
      { label: 'Proposer Sujet', page: 'teacher-subjects', icon: <BookMarked size={18} /> },
      { label: 'Demandes', page: 'teacher-subjects', icon: <ClipboardList size={18} /> },
      { label: 'Mes Étudiants', page: 'teacher-students', icon: <GraduationCap size={18} /> },
      { label: 'Rapports', page: 'teacher-reports', icon: <FileText size={18} /> },
      { label: 'Évaluations', page: 'teacher-evaluations', icon: <Award size={18} /> },
      { label: 'Commentaires', page: 'teacher-evaluations', icon: <MessageSquare size={18} /> },
      { label: 'Notifications', page: 'teacher-notifications', icon: <Bell size={18} /> },
    ];
  }
  return [
    { label: 'Tableau de bord', page: 'admin-dashboard', icon: <LayoutDashboard size={18} /> },
    { label: 'Gestion Étudiants', page: 'admin-students', icon: <GraduationCap size={18} /> },
    { label: 'Gestion Enseignants', page: 'admin-teachers', icon: <Users size={18} /> },
    { label: 'Gestion Sujets', page: 'admin-subjects', icon: <BookOpen size={18} /> },
    { label: 'Affectations', page: 'admin-subjects', icon: <ClipboardList size={18} /> },
    { label: 'Planning Soutenances', page: 'admin-soutenance', icon: <Calendar size={18} /> },
    { label: 'Statistiques', page: 'admin-stats', icon: <BarChart3 size={18} /> },
    { label: 'Notifications', page: 'admin-notifications', icon: <Bell size={18} /> },
    { label: 'Paramètres', page: 'admin-settings', icon: <Settings size={18} /> },
  ];
}

const roleLabels: Record<Role, string> = {
  student: 'Étudiant',
  teacher: 'Enseignant',
  admin: 'Administrateur',
};

const roleColors: Record<Role, string> = {
  student: 'bg-blue-100 text-blue-700',
  teacher: 'bg-emerald-100 text-emerald-700',
  admin: 'bg-purple-100 text-purple-700',
};

export default function Sidebar({ role, currentPage, user, onNavigate, onLogout, notifCount = 0 }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navItems = getNavItems(role);

  return (
    <aside
      className={`h-screen sticky top-0 flex flex-col bg-white border-r border-neutral-100 shadow-sm transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      <div className="flex items-center gap-3 px-4 h-16 border-b border-neutral-100">
        <img
          src="/assets/images/308058258_540935601169518_1370027259334785841_n.jpg"
          alt="ISI Kef"
          className="h-9 w-9 object-contain rounded-lg shrink-0"
        />
        {!collapsed && (
          <div className="min-w-0">
            <div className="text-sm font-bold text-primary-800 truncate">ISI Kef</div>
            <div className="text-xs text-neutral-400 truncate">Plateforme PFE/PFA</div>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto p-1.5 rounded-lg text-neutral-400 hover:text-primary-800 hover:bg-neutral-50 transition-colors shrink-0"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto scrollbar-thin py-4 px-3 flex flex-col gap-1">
        {navItems.map((item) => (
          <button
            key={item.label}
            onClick={() => onNavigate(item.page)}
            className={`${currentPage === item.page ? 'sidebar-item-active' : 'sidebar-item-inactive'} w-full text-left relative`}
            title={collapsed ? item.label : undefined}
          >
            <span className="shrink-0">{item.icon}</span>
            {!collapsed && <span className="truncate">{item.label}</span>}
            {!collapsed && item.label === 'Notifications' && notifCount > 0 && (
              <span className="ml-auto bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center shrink-0">
                {notifCount}
              </span>
            )}
            {collapsed && item.label === 'Notifications' && notifCount > 0 && (
              <span className="absolute top-1 right-1 bg-red-500 rounded-full w-2 h-2" />
            )}
          </button>
        ))}
      </nav>

      <div className="border-t border-neutral-100 p-3">
        <button
          onClick={() => setProfileOpen(!profileOpen)}
          className={`w-full flex items-center gap-3 p-2 rounded-xl hover:bg-neutral-50 transition-colors text-left ${collapsed ? 'justify-center' : ''}`}
        >
          <div className="w-8 h-8 rounded-full bg-primary-800 flex items-center justify-center text-white text-sm font-semibold shrink-0">
            {user.name.charAt(0).toUpperCase()}
          </div>
          {!collapsed && (
            <>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-neutral-800 truncate">{user.name}</div>
                <div className={`text-xs px-1.5 py-0.5 rounded-full inline-block mt-0.5 ${roleColors[role]}`}>
                  {roleLabels[role]}
                </div>
              </div>
              <ChevronDown size={14} className={`text-neutral-400 transition-transform shrink-0 ${profileOpen ? 'rotate-180' : ''}`} />
            </>
          )}
        </button>

        {profileOpen && !collapsed && (
          <div className="mt-2 flex flex-col gap-1 animate-fade-in">
            <button
              onClick={onLogout}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors w-full"
            >
              <LogOut size={16} />
              Se déconnecter
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
