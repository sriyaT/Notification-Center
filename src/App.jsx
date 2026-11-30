import { useEffect, useState, useRef, useCallback } from "react";

import { getNotifications, markAsRead } from "./services/notificationDB";

function App() {
  const channelRef = useRef(null);

  const [notifications, setNotifications] = useState([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Fetch notifications from IndexedDB
  const loadNotifications = useCallback(async () => {
    try {
      const data = await getNotifications();

      data.sort((a, b) => b.timestamp - a.timestamp);

      setNotifications(data);
    } catch (error) {
      console.error("Failed to load notifications:", error);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  // Cross-tab and Service Worker communication
  useEffect(() => {
    const channel = new BroadcastChannel("notifications");

    channelRef.current = channel;

    // Receive messages from other tabs
    channel.onmessage = (event) => {
      if (
        event.data?.type === "NEW_NOTIFICATION" ||
        event.data?.type === "NOTIFICATION_READ"
      ) {
        loadNotifications();
      }
    };

    // Receive messages from Service Worker
    function handleServiceWorkerMessage(event) {
      if (event.data?.type === "NEW_NOTIFICATION") {
        loadNotifications();

        // Notify other tabs
        channel.postMessage({
          type: "NEW_NOTIFICATION",
        });
      }
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener(
        "message",
        handleServiceWorkerMessage
      );
    }

    return () => {
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.removeEventListener(
          "message",
          handleServiceWorkerMessage
        );
      }

      channel.close();
      channelRef.current = null;
    };
  }, [loadNotifications]);

  // Online / Offline handling
  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
      loadNotifications();
    }

    function handleOffline() {
      setIsOnline(false);
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [loadNotifications]);

  // Mark notification as read
  async function handleNotificationClick(id) {
    try {
      await markAsRead(id);

      // Notify other tabs
      channelRef.current?.postMessage({
        type: "NOTIFICATION_READ",
        id,
      });

      // Update current tab
      setNotifications((previousNotifications) =>
        previousNotifications.map((notification) =>
          notification.id === id
            ? { ...notification, isRead: true }
            : notification
        )
      );
    } catch (error) {
      console.error("Failed to mark as read:", error);
    }
  }

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  return (
    <div style={{ maxWidth: "650px", margin: "40px auto" }}>
      <h1>Notification Center</h1>

      <p>Unread: {unreadCount}</p>

      <p>Status: {isOnline ? "Online 🟢" : "Offline 🔴"}</p>

      {notifications.length === 0 ? (
        <p>No notifications yet.</p>
      ) : (
        notifications.map((notification) => (
          <div
            key={notification.id}
            onClick={() => handleNotificationClick(notification.id)}
            style={{
              padding: "16px",
              marginBottom: "12px",
              border: "1px solid #ddd",
              borderRadius: "8px",
              cursor: "pointer",
              background: notification.isRead ? "#fff" : "#eaf3ff",
            }}
          >
            <h3>{notification.title}</h3>
            <p>{notification.message}</p>

            <small>{new Date(notification.timestamp).toLocaleString()}</small>

            <p>{notification.isRead ? "Read" : "Unread"}</p>
          </div>
        ))
      )}
    </div>
  );
}

export default App;
