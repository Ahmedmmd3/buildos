import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, ShoppingCart, Wrench, CheckCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNotifications, type AppNotification } from "@/lib/useNotifications";
import { useI18n } from "@/lib/i18n";
import { formatTimeAgo } from "@/lib/format";

export function NotificationsBell() {
  const { lang, t } = useI18n();
  const { notifications, unreadCount, markAsRead, markAllRead, isRead } = useNotifications();
  const [open, setOpen] = useState(false);

  const handleOpen = () => {
    setOpen((v) => !v);
  };

  const handleRead = (n: AppNotification) => {
    markAsRead(n.id);
  };

  const handleMarkAll = () => {
    markAllRead();
    setOpen(false);
  };

  return (
    <div className="relative">
      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          onClick={handleOpen}
          aria-label={t("notifications")}
        >
          <Bell className="w-5 h-5" />
          <AnimatePresence>
            {unreadCount > 0 && (
              <motion.span
                key={unreadCount}
                initial={{ scale: 0.3, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.3, opacity: 0 }}
                className="absolute -top-1 -end-1 w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-[9px] font-bold flex items-center justify-center"
              >
                {unreadCount > 9 ? "9+" : unreadCount}
              </motion.span>
            )}
          </AnimatePresence>
        </Button>
      </motion.div>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
            <motion.div
              key="notif-panel"
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.18 }}
              className={`absolute top-full mt-2 z-40 w-80 rounded-xl border border-border bg-card shadow-2xl overflow-hidden ${lang === "ar" ? "left-0" : "right-0"}`}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card/80">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-primary" />
                  <span className="font-semibold text-sm">{t("notifications")}</span>
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-primary text-primary-foreground text-[10px] font-bold px-1.5 py-0.5">
                      {unreadCount}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {unreadCount > 0 && (
                    <Button variant="ghost" size="sm" className="text-xs gap-1 h-7" onClick={handleMarkAll}>
                      <CheckCheck className="w-3 h-3" />
                      {t("markAllRead")}
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setOpen(false)}>
                    <X className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

              {/* List */}
              <div className="max-h-96 overflow-y-auto divide-y divide-border">
                {notifications.length === 0 ? (
                  <div className="py-10 text-center text-muted-foreground text-sm">
                    <Bell className="w-8 h-8 mx-auto mb-2 opacity-20" />
                    {t("noNotifications")}
                  </div>
                ) : (
                  notifications.map((n) => {
                    const read = isRead(n.id);
                    const Icon = n.icon === "order" ? ShoppingCart : Wrench;
                    return (
                      <motion.button
                        key={n.id}
                        layout
                        className={`w-full text-start flex gap-3 px-4 py-3 hover:bg-secondary/50 transition-colors ${read ? "opacity-60" : ""}`}
                        onClick={() => handleRead(n)}
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${read ? "bg-secondary" : "bg-primary/10"}`}
                        >
                          <Icon className={`w-4 h-4 ${read ? "text-muted-foreground" : "text-primary"}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className={`text-sm font-medium leading-snug ${read ? "" : "text-foreground"}`}>
                              {lang === "ar" ? n.titleAr : n.titleEn}
                            </p>
                            {!read && (
                              <span className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1.5" />
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {lang === "ar" ? n.bodyAr : n.bodyEn}
                          </p>
                          <p className="text-[11px] text-muted-foreground mt-1">
                            {formatTimeAgo(n.timestamp, lang)}
                          </p>
                        </div>
                      </motion.button>
                    );
                  })
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
