"use client";
import { useLanguage } from "./languageContext";

type NotificationType = "error" | "success" | "warning" | "info";

interface NotificationProps {
  type: NotificationType;
  message: string;
  onClose?: () => void;
}

export default function Notification({ type, message, onClose }: NotificationProps) {
  const { t } = useLanguage();

  return (
    <div className={`notification notification-${type}`} role="alert">
      <span>{message}</span>
      {onClose && (
        <button className="notification-close" onClick={onClose} aria-label={t("common.close")}>×</button>
      )}
    </div>
  );
}
