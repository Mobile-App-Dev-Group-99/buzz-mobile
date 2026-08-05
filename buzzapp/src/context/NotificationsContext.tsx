import React, { createContext, useContext, useCallback, useEffect, useRef, useState } from 'react';
import * as Notifications from 'expo-notifications';
import { notificationApi } from '../services/api';
import { resolveRecipient } from '../services/notifications';

interface NotificationsContextValue {
  unreadCount: number;
  refresh: () => Promise<void>;
  markAllRead: () => Promise<void>;
  refreshRecipient: () => Promise<void>;
  recipient: { role: string; recipientId: string } | null;
}

const NotificationsContext = createContext<NotificationsContextValue>({
  unreadCount: 0,
  refresh: async () => {},
  markAllRead: async () => {},
  refreshRecipient: async () => {},
  recipient: null,
});

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const [unreadCount, setUnreadCount] = useState(0);
  const [recipient, setRecipient] = useState<{ role: string; recipientId: string } | null>(null);
  const recipientRef = useRef<{ role: string; recipientId: string } | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const refresh = useCallback(async () => {
    const r = recipientRef.current;
    if (!r) return;
    try {
      const res = await notificationApi.getUnreadCount(r.role, r.recipientId);
      setUnreadCount(res.data?.count ?? 0);
    } catch (e) {
      console.warn('Failed to refresh unread count:', e);
    }
  }, []);

  const markAllRead = useCallback(async () => {
    const r = recipientRef.current;
    if (!r) return;
    try {
      await notificationApi.markAllRead(r.role, r.recipientId);
      setUnreadCount(0);
    } catch (e) {
      console.warn('Failed to mark all read:', e);
    }
  }, []);

  const refreshRecipient = useCallback(async () => {
    const r = await resolveRecipient();
    if (!r) return;
    const prev = recipientRef.current;
    recipientRef.current = r;
    setRecipient(r);
    if (!prev || prev.role !== r.role || prev.recipientId !== r.recipientId) {
      await refresh();
    }
  }, [refresh]);

  useEffect(() => {
    (async () => {
      await refreshRecipient();
    })();
  }, [refreshRecipient]);

  useEffect(() => {
    if (!recipientRef.current) return;
    const sub = Notifications.addNotificationReceivedListener(() => {
      refresh();
    });
    timerRef.current = setInterval(() => { refresh(); }, 30000);
    return () => {
      sub.remove();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [refresh]);

  return (
    <NotificationsContext.Provider value={{ unreadCount, refresh, markAllRead, refreshRecipient, recipient }}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationsContext);
}
