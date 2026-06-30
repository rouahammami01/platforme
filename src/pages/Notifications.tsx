import { useState, useEffect } from 'react';
import { Bell, CheckCircle, AlertCircle, Info, XCircle, Check, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} from '../lib/db';
import type { Database } from '../lib/supabase';

type Notification = Database['public']['Tables']['notifications']['Row'];

const typeConfig: Record<Notification['type'], { icon: React.ReactNode; bg: string; border: string; iconColor: string }> = {
  success: { icon: <CheckCircle size={18} />, bg: 'bg-emerald-50', border: 'border-emerald-100', iconColor: 'text-emerald-600' },
  warning: { icon: <AlertCircle size={18} />, bg: 'bg-amber-50', border: 'border-amber-100', iconColor: 'text-amber-600' },
  info: { icon: <Info size={18} />, bg: 'bg-blue-50', border: 'border-blue-100', iconColor: 'text-blue-600' },
  error: { icon: <XCircle size={18} />, bg: 'bg-red-50', border: 'border-red-100', iconColor: 'text-red-600' },
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);
  if (days > 0) return `Il y a ${days}j`;
  if (hours > 0) return `Il y a ${hours}h`;
  if (mins > 0) return `Il y a ${mins}min`;
  return 'À l\'instant';
}

interface Props {
  onUnreadCountChange?: (count: number) => void;
}

export default function NotificationsPage({ onUnreadCountChange }: Props) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUserId(data.user.id);
        loadNotifications(data.user.id);
      }
    });
  }, []);

  const loadNotifications = async (uid: string) => {
    try {
      const data = await getNotifications(uid);
      setNotifications(data);
      const unread = data.filter((n) => !n.read).length;
      onUnreadCountChange?.(unread);
    } catch (err) {
      console.error('Error loading notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      await markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
      const newCount = notifications.filter((n) => !n.read && n.id !== id).length;
      onUnreadCountChange?.(newCount);
    } catch (err) {
      console.error('Error marking read:', err);
    }
  };

  const handleMarkAllRead = async () => {
    if (!userId) return;
    try {
      await markAllNotificationsRead(userId);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      onUnreadCountChange?.(0);
    } catch (err) {
      console.error('Error marking all read:', err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteNotification(id);
      const updated = notifications.filter((n) => n.id !== id);
      setNotifications(updated);
      onUnreadCountChange?.(updated.filter((n) => !n.read).length);
    } catch (err) {
      console.error('Error deleting notification:', err);
    }
  };

  const filtered = notifications.filter((n) => {
    if (filter === 'unread') return !n.read;
    if (filter === 'read') return n.read;
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  if (loading) {
    return (
      <div className="flex-1 p-6 lg:p-8 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary-800/30 border-t-primary-800 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 lg:p-8 space-y-6 animate-fade-in max-w-3xl">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="section-title flex items-center gap-3">
            Notifications
            {unreadCount > 0 && (
              <span className="bg-red-500 text-white text-sm font-bold rounded-full w-6 h-6 flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </h1>
          <p className="text-neutral-500 mt-1 text-sm">{notifications.length} notification(s) au total</p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="flex items-center gap-2 text-sm text-primary-800 font-medium hover:underline"
          >
            <Check size={14} />
            Tout marquer comme lu
          </button>
        )}
      </div>

      <div className="flex gap-2">
        {([['all', 'Toutes'], ['unread', 'Non lues'], ['read', 'Lues']] as const).map(([val, label]) => (
          <button
            key={val}
            onClick={() => setFilter(val)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              filter === val
                ? 'bg-primary-800 text-white'
                : 'border border-neutral-200 text-neutral-600 hover:border-primary-400 hover:text-primary-800'
            }`}
          >
            {label}
            {val === 'unread' && unreadCount > 0 && (
              <span className="ml-1.5 bg-red-100 text-red-600 text-xs rounded-full px-1.5 py-0.5">{unreadCount}</span>
            )}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((notif) => {
          const cfg = typeConfig[notif.type];
          return (
            <div
              key={notif.id}
              className={`flex items-start gap-4 p-5 rounded-2xl border transition-all ${
                notif.read ? 'bg-white border-neutral-100' : `${cfg.bg} ${cfg.border}`
              }`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                notif.read ? 'bg-neutral-100 text-neutral-400' : `${cfg.bg} ${cfg.iconColor}`
              }`}>
                {cfg.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className={`text-sm font-semibold ${notif.read ? 'text-neutral-600' : 'text-neutral-900'}`}>
                    {notif.title}
                    {!notif.read && <span className="inline-block w-2 h-2 bg-primary-800 rounded-full ml-2 align-middle" />}
                  </h3>
                  <span className="text-xs text-neutral-400 shrink-0 whitespace-nowrap">{timeAgo(notif.created_at)}</span>
                </div>
                <p className={`text-sm leading-relaxed ${notif.read ? 'text-neutral-400' : 'text-neutral-600'}`}>
                  {notif.message}
                </p>
              </div>
              <div className="flex flex-col gap-1.5 shrink-0">
                {!notif.read && (
                  <button
                    onClick={() => handleMarkRead(notif.id)}
                    className="p-1.5 rounded-lg hover:bg-white/60 text-neutral-500 hover:text-emerald-600 transition-colors"
                    title="Marquer comme lu"
                  >
                    <Check size={14} />
                  </button>
                )}
                <button
                  onClick={() => handleDelete(notif.id)}
                  className="p-1.5 rounded-lg hover:bg-white/60 text-neutral-400 hover:text-red-500 transition-colors"
                  title="Supprimer"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="card text-center py-16">
            <Bell size={48} className="text-neutral-200 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-neutral-500 mb-2">Aucune notification</h3>
            <p className="text-sm text-neutral-400">
              {filter === 'unread' ? 'Vous avez lu toutes vos notifications.' : 'Pas de notifications pour le moment.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
