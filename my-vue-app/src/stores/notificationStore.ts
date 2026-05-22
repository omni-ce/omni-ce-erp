import { ref } from "vue";
import { defineStore } from "pinia";
import type { INotification } from "@/types/notification";
import { notificationService } from "@/services/notification.service";

export const useNotificationStore = defineStore("notification", () => {
  const notifications = ref<INotification[]>([]);
  const hasMore = ref<boolean>(true);
  const isLoadingMore = ref<boolean>(false);

  const setNotifications = (newNotifs: INotification[]) => {
    notifications.value = newNotifs;
    hasMore.value = newNotifs.length >= 10;
  };

  const addNotification = (notification: INotification) => {
    notifications.value = [notification, ...notifications.value];
  };

  const markAllRead = async () => {
    const unreadIds = notifications.value
      .filter((n) => !n.is_read)
      .map((n) => n.id);
    if (unreadIds.length === 0) return;

    try {
      await notificationService.markRead(unreadIds);
      notifications.value = notifications.value.map((n) => ({
        ...n,
        is_read: true,
      }));
    } catch (error) {
      console.error("Failed to mark all read:", error);
    }
  };

  const toggleRead = async (id: number) => {
    try {
      const resp = await notificationService.toggleRead(id);
      const { is_read } = resp.data.data;
      notifications.value = notifications.value.map((n) =>
        n.id === id ? { ...n, is_read } : n,
      );
    } catch (error) {
      console.error("Failed to toggle read:", error);
    }
  };

  const deleteNotification = async (id: number) => {
    try {
      await notificationService.delete(id);
      notifications.value = notifications.value.filter((n) => n.id !== id);
    } catch (error) {
      console.error("Failed to delete notification:", error);
    }
  };

  const clearAll = async () => {
    try {
      await notificationService.clearAll();
      notifications.value = [];
      hasMore.value = false;
    } catch (error) {
      console.error("Failed to clear all:", error);
    }
  };

  const loadMore = async () => {
    if (!hasMore.value || isLoadingMore.value) return;

    isLoadingMore.value = true;
    try {
      const lastId =
        notifications.value.length > 0
          ? notifications.value[notifications.value.length - 1].id
          : 0;
      const resp = await notificationService.nextData(lastId);
      const newNotifs = resp.data.data;
      notifications.value = [...notifications.value, ...newNotifs];
      hasMore.value = newNotifs.length >= 10;
      isLoadingMore.value = false;
    } catch (error) {
      console.error("Failed to load more:", error);
      isLoadingMore.value = false;
    }
  };

  return {
    notifications,
    hasMore,
    isLoadingMore,
    setNotifications,
    addNotification,
    markAllRead,
    toggleRead,
    deleteNotification,
    clearAll,
    loadMore,
  };
});
