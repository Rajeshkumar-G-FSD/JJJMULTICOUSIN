import React from "react";
import { useRestaurant } from "../context/RestaurantContext";
import { CheckCircle, AlertTriangle, Info, X } from "lucide-react";

export const NotificationBanner: React.FC = () => {
  const { notifications, removeNotification } = useRestaurant();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-3 max-w-sm w-full" id="jj_notification_container">
      {notifications.map((n) => (
        <div
          key={n.id}
          id={`notif_${n.id}`}
          className={`flex items-start gap-3 p-4 rounded-xl shadow-lg border backdrop-blur-md transition-all duration-300 transform translate-y-0 ${
            n.type === 'success'
              ? 'bg-white/95 border-emerald-500/20 text-emerald-800'
              : n.type === 'error'
              ? 'bg-white/95 border-rose-500/20 text-rose-800'
              : 'bg-white/95 border-amber-500/20 text-amber-800'
          }`}
        >
          {n.type === 'success' ? (
            <CheckCircle className="w-5  h-5 text-emerald-600 shrink-0" />
          ) : n.type === 'error' ? (
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
          ) : (
            <Info className="w-5 h-5 text-amber-600 shrink-0" />
          )}
          <div className="flex-1 text-sm font-medium pr-2">{n.message}</div>
          <button
            onClick={() => removeNotification(n.id)}
            className="text-gray-400 hover:text-gray-600 transition-colors shrink-0"
            aria-label="Close notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
