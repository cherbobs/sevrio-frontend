// src/utils/notificationUtils.ts
import type { NotificationDTO } from "../realtime/socket";

export function mergeAndSortNotifications(
  realtime: NotificationDTO[],
  backend: NotificationDTO[]
): NotificationDTO[] {
  return [...realtime, ...backend].sort(
    (a, b) =>
      new Date(b.created_at || "").getTime() -
      new Date(a.created_at || "").getTime()
  );
}
