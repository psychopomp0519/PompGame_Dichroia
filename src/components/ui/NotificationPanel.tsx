import { useEffect } from 'react';
import { useUIStore } from '../../stores/useUIStore';

const AUTO_DISMISS_MS = 5000;
const MAX_VISIBLE = 5;

export function NotificationPanel() {
  const notifications = useUIStore((s) => s.notifications);
  const dismissNotification = useUIStore((s) => s.dismissNotification);

  // Auto-dismiss notifications after 5 seconds
  useEffect(() => {
    if (notifications.length === 0) return;

    const timers: ReturnType<typeof setTimeout>[] = [];
    for (const notif of notifications) {
      const age = Date.now() - notif.timestamp;
      const remaining = AUTO_DISMISS_MS - age;
      if (remaining <= 0) {
        dismissNotification(notif.id);
      } else {
        const timer = setTimeout(() => {
          dismissNotification(notif.id);
        }, remaining);
        timers.push(timer);
      }
    }

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [notifications, dismissNotification]);

  const visible = notifications.slice(-MAX_VISIBLE);

  if (visible.length === 0) return null;

  return (
    <div className="absolute bottom-16 right-3 z-20 flex flex-col gap-2 max-w-xs">
      {visible.map((notif, index) => (
        <div
          key={notif.id}
          className="relative flex items-stretch bg-gray-950/75 backdrop-blur-md text-gray-100 text-xs rounded-lg border border-gray-700/30 shadow-lg shadow-black/20 overflow-hidden"
          style={{
            animation: 'notif-in 0.35s ease-out',
            animationDelay: `${index * 0.05}s`,
            animationFillMode: 'backwards',
          }}
        >
          {/* Left accent bar */}
          <div className="w-1 bg-gradient-to-b from-indigo-400 to-purple-500 flex-shrink-0" />

          {/* Content */}
          <div className="px-3 py-2.5 leading-relaxed">
            {notif.message}
          </div>

          {/* Dismiss button */}
          <button
            onClick={() => dismissNotification(notif.id)}
            className="absolute top-1 right-1.5 text-gray-600 hover:text-gray-300 transition-colors text-[10px] leading-none p-0.5"
            aria-label="Dismiss"
          >
            x
          </button>
        </div>
      ))}
    </div>
  );
}
