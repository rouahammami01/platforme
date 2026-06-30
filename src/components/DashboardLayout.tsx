import Sidebar from './Sidebar';
import type { Page, Role, User } from '../types';

interface Props {
  children: React.ReactNode;
  role: Role;
  currentPage: Page;
  user: User;
  onNavigate: (page: Page) => void;
  onLogout: () => void;
  notifCount?: number;
}

export default function DashboardLayout({ children, role, currentPage, user, onNavigate, onLogout, notifCount }: Props) {
  return (
    <div className="flex h-screen bg-neutral-50 overflow-hidden">
      <Sidebar
        role={role}
        currentPage={currentPage}
        user={user}
        onNavigate={onNavigate}
        onLogout={onLogout}
        notifCount={notifCount}
      />
      <main className="flex-1 overflow-y-auto scrollbar-thin">
        {children}
      </main>
    </div>
  );
}
