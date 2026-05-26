import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import {
  Dropdown,
  DropdownToggle,
  DropdownMenu,
  Badge,
  Spinner,
  Button,
} from "reactstrap";
import toast from "react-hot-toast";
import socket from "../config/socket";
import { Bell, Check, User, Heart, MessageCircle, Users } from "lucide-react";

const API = "http://localhost:8080/api/notification";

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(API, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications(response.data.notifications || []);
    } catch (error) {
      console.log(error);
      toast.error("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("user"));
    if (currentUser?._id) {
      socket.emit("userOnline", currentUser._id);
    }

    fetchNotifications();

    const handleNewNotification = (notification) => {
      if (!notification?._id) return;

      setNotifications((prev) => {
        const exists = prev.some((n) => n._id === notification._id);
        if (exists) return prev;
        return [notification, ...prev];
      });

      const audio = new Audio("/notification.mp3");
      audio.volume = 0.7;
      audio.play().catch(() => {});

      toast.success(getNotificationMessage(notification));
    };

    socket.on("newNotification", handleNewNotification);

    return () => {
      socket.off("newNotification", handleNewNotification);
    };
  }, [fetchNotifications]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const getNotificationMessage = (notification) => {
    const sender = notification.sender?.username || "Someone";
    switch (notification.type) {
      case "follow":
        return `${sender} started following you`;
      case "message":
        return `${sender} sent you a message`;
      case "like":
        return `${sender} liked your post`;
      case "comment":
        return `${sender} commented on your post`;
      default:
        return notification.content || `${sender} sent a notification`;
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "follow":
        return <Users size={18} className="text-info" />;
      case "like":
        return <Heart size={18} className="text-danger" />;
      case "comment":
        return <MessageCircle size={18} className="text-primary" />;
      case "message":
        return <MessageCircle size={18} className="text-success" />;
      default:
        return <Bell size={18} />;
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(`${API}/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
    } catch (error) {
      console.log(error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(`${API}/read/all`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setNotifications((prev) =>
        prev.map((n) => ({ ...n, isRead: true }))
      );
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <Dropdown isOpen={isOpen} toggle={() => setIsOpen(!isOpen)} direction="down">
      <DropdownToggle
        color="transparent"
        className="notification-toggle p-2 position-relative"
      >
        <Bell size={24} color="white" />
        {unreadCount > 0 && (
          <Badge color="danger" pill className="notification-badge">
            {unreadCount}
          </Badge>
        )}
      </DropdownToggle>

      <DropdownMenu end className="notification-dropdown shadow-lg">
        <div className="notification-header">
          <h6 className="mb-0">Notifications</h6>
          {unreadCount > 0 && (
            <Button
              size="sm"
              color="link"
              className="mark-all-btn"
              onClick={handleMarkAllAsRead}
            >
              <Check size={16} /> Mark all read
            </Button>
          )}
        </div>

        {loading ? (
          <div className="notification-loading">
            <Spinner size="sm" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="notification-empty">
            <Bell size={40} className="mb-3 text-muted" />
            <p>No notifications yet</p>
          </div>
        ) : (
          <div className="notification-list">
            {notifications.map((notification) => (
              <div
                key={notification._id}
                className={`notification-item ${notification.isRead ? "read" : "unread"}`}
              >
                <div className="notification-icon">
                  {getNotificationIcon(notification.type)}
                </div>

                <div className="notification-content">
                  <p className="mb-1">{getNotificationMessage(notification)}</p>
                  <small className="text-muted">
                    {new Date(notification.createdAt).toLocaleString()}
                  </small>
                </div>

                {!notification.isRead && (
                  <Button
                    size="sm"
                    color="primary"
                    outline
                    className="mark-read-btn"
                    onClick={() => handleMarkAsRead(notification._id)}
                  >
                    Read
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </DropdownMenu>

      <style jsx>{`
        .notification-toggle {
          border-radius: 50%;
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
        }

        .notification-toggle:hover {
          background: rgba(255, 255, 255, 0.15) !important;
        }

        .notification-badge {
          position: absolute;
          top: 4px;
          right: 4px;
          font-size: 0.7rem;
          padding: 2px 6px;
        }

        .notification-dropdown {
          width: 360px;
          max-height: 520px;
          overflow: hidden;
          border-radius: 16px;
          border: none;
        }

        .notification-header {
          padding: 16px 20px;
          border-bottom: 1px solid #eee;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #f8f9fa;
        }

        .notification-list {
          max-height: 420px;
          overflow-y: auto;
        }

        .notification-item {
          padding: 14px 20px;
          display: flex;
          gap: 14px;
          border-bottom: 1px solid #f0f0f0;
          transition: background 0.2s;
        }

        .notification-item:hover {
          background: #f8f9ff;
        }

        .notification-item.unread {
          background: #f0f4ff;
        }

        .notification-icon {
          margin-top: 2px;
        }

        .notification-content {
          flex: 1;
        }

        .mark-read-btn {
          font-size: 0.8rem;
          align-self: center;
        }

        .notification-empty {
          text-align: center;
          padding: 40px 20px;
          color: #888;
        }

        .notification-loading {
          text-align: center;
          padding: 30px;
        }
      `}</style>
    </Dropdown>
  );
};

export default NotificationBell;