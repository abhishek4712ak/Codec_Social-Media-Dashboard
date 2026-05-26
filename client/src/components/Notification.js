import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Card,
  CardBody,
  Alert,
  Button,
} from "reactstrap";
import socket from "../config/socket";

const Notifications = () => {

  const [notifications, setNotifications] = useState([]);


  useEffect(() => {

    const currentUser = JSON.parse(
      localStorage.getItem("user")
    );


    // REGISTER USER WITH SOCKET
    socket.emit(
      "userOnline",
      currentUser._id
    );


    // FETCH OLD NOTIFICATIONS
    const fetchNotifications = async () => {

      try {

        const token = localStorage.getItem(
          "token"
        );


        const response = await axios.get(
          "http://localhost:8080/api/notification",
           {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );


        setNotifications(
          response.data.notifications
        );

      } catch (error) {

        console.log(error);
      }
    };


    fetchNotifications();


    // LISTEN FOR REALTIME NOTIFICATIONS
    const handleNewNotification = (notification) => {
      if (!notification || !notification._id) return;
      setNotifications((prev) => {
        const exists = prev.some((notif) => notif._id === notification._id);
        if (exists) return prev;
        return [notification, ...prev];
      });
    };

    socket.on("newNotification", handleNewNotification);

    return () => {
      socket.off("newNotification", handleNewNotification);
    };

  }, []);

  const handleMarkAsRead = async (notificationId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:8080/api/notification/${notificationId}/read`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setNotifications((prev) =>
        prev.map((notif) =>
          notif._id === notificationId
            ? { ...notif, isRead: true }
            : notif
        )
      );
    } catch (error) {
      console.log(error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        "http://localhost:8080/api/notification/read/all",
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setNotifications((prev) => prev.map((notif) => ({ ...notif, isRead: true })));
    } catch (error) {
      console.log(error);
    }
  };

  const getNotificationMessage = (notification) => {
    const sender = notification.sender?.username || "Someone";
    if (notification.type === "follow") {
      return `${sender} started following you`;
    }
    if (notification.type === "message") {
      return `${sender} sent you a message`;
    }
    if (notification.type === "like") {
      return `${sender} liked your post`;
    }
    if (notification.type === "comment") {
      return `${sender} commented on your post`;
    }
    return notification.content || `${sender} sent you a notification`;
  };

  const unreadCount = notifications.filter((notif) => !notif.isRead).length;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="mb-0">Notifications</h3>
        {unreadCount > 0 && (
          <Button size="sm" color="primary" onClick={handleMarkAllAsRead}>
            Mark all as read
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <Alert color="warning">No notifications</Alert>
      ) : (
        notifications.map((notification) => (

          <Card
            key={notification._id}
            className="mb-3"
            style={{
              backgroundColor: notification.isRead ? "#f8f9fa" : "#e3f2fd",
              borderLeft: notification.isRead ? "none" : "4px solid #2196F3"
            }}
          >

            <CardBody>

              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <p className="mb-2">{getNotificationMessage(notification)}</p>
                  {notification.content && (
                    <p className="mb-1">{notification.content}</p>
                  )}

                  <small className="text-muted">
                    {new Date(
                      notification.createdAt
                    ).toLocaleString()}
                  </small>
                </div>
                
                {!notification.isRead && (
                  <Button size="sm" outline color="primary" onClick={() => handleMarkAsRead(notification._id)}>
                    Mark as read
                  </Button>
                )}
              </div>

            </CardBody>

          </Card>
        ))
      )}

    </div>
  );
};

export default Notifications;