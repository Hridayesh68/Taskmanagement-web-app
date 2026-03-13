import React, { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { jwtDecode } from "jwt-decode"; 

const NotificationContext = createContext();

export function useNotifications() {
  return useContext(NotificationContext);
}

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    // Decode token to get the username (we stored it in JWT in Node.js backend)
    let username = "";
    try {
      const decoded = jwtDecode(token);
      username = decoded.username;
    } catch (err) {
      console.error("Invalid token:", err);
      return;
    }

    const wsUrl = "https://taskmanagement-web-app.onrender.com";
    const newSocket = io(wsUrl, {
      withCredentials: true,
    });

    newSocket.on("connect", () => {
      setConnected(true);
      // Subscribe to personal notifications
      newSocket.emit("subscribe", username);
    });

    newSocket.on("notifications", (data) => {
      setNotifications((prev) => [
        { ...data, timestamp: new Date().toISOString(), id: Date.now() },
        ...prev,
      ]);
    });

    newSocket.on("disconnect", () => {
      setConnected(false);
    });

    setSocket(newSocket);

    return () => {
      if (newSocket) {
        newSocket.disconnect();
      }
    };
  }, []);

  // Clear all notifications
  function clearNotifications() {
    setNotifications([]);
  }

  // Add a test notification function for debugging
  function addTestNotification(customMessage = null) {
    const testNotification = {
      message: customMessage || "Test notification - " + new Date().toLocaleTimeString(),
      timestamp: new Date().toISOString(),
      id: Date.now(),
    };
    setNotifications((prev) => [testNotification, ...prev]);
  }

  // Add a custom notification
  function addNotification(message, type = "info") {
    const notification = {
      message,
      timestamp: new Date().toISOString(),
      id: Date.now(),
      type
    };
    setNotifications((prev) => [notification, ...prev]);
  }

  // Send test message to backend
  function sendTestMessage() {
    if (socket && connected) {
      const token = localStorage.getItem("token");
      let username = "anonymous";
      if (token) {
        try {
          username = jwtDecode(token).username;
        } catch(e) {}
      }
      
      socket.emit("test", {
        message: 'Test message from frontend - ' + new Date().toLocaleTimeString(),
        username
      });
      addNotification("Test message sent to backend via Socket.io", "info");
    } else {
      addNotification("Cannot send test message - WebSocket not connected", "error");
    }
  }

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        clearNotifications,
        connected,
        addTestNotification,
        addNotification,
        sendTestMessage,
        stompClient: socket, // Map socket to stompClient broadly if any component relies on that name
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}
