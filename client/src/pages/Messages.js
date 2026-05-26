import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import socket from "../config/socket";
import {
  Card,
  CardBody,
  Button,
  Input,
  Spinner,
} from "reactstrap";
import { Send, Image, ArrowLeft, Users, MessageCircle } from "lucide-react";

const Messages = () => {
  const [conversations, setConversations] = useState([]);
  const [followedUsers, setFollowedUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [messageImage, setMessageImage] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);

  const messagesEndRef = useRef(null);
  const currentUser = JSON.parse(localStorage.getItem("user") || "null");
  const token = localStorage.getItem("token");

  // Fetch data
  useEffect(() => {
    if (currentUser?._id) socket.emit("userOnline", currentUser._id);
    fetchConversations();
    fetchFollowedUsers();
  }, []);

  // Socket listeners
  useEffect(() => {
    const handleReceiveMessage = (data) => {
      if (selectedUser && String(data.sender?._id) === String(selectedUser._id)) {
        addMessageIfNew(data);
      }
      fetchConversations();
    };

    const handleMessageSent = (payload) => {
      const data = payload?.message;
      if (selectedUser && data?.receiver?._id === selectedUser._id) {
        addMessageIfNew(data);
      }
      fetchConversations();
    };

    const handleOnlineUsers = (users) => {
      setOnlineUsers(Array.isArray(users) ? users.map(id => String(id)) : []);
    };

    socket.on("receiveMessage", handleReceiveMessage);
    socket.on("messageSent", handleMessageSent);
    socket.on("onlineUsers", handleOnlineUsers);

    return () => {
      socket.off("receiveMessage", handleReceiveMessage);
      socket.off("messageSent", handleMessageSent);
      socket.off("onlineUsers", handleOnlineUsers);
    };
  }, [selectedUser]);

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const addMessageIfNew = (newMessage) => {
    if (!newMessage?._id) return;
    setMessages((prev) => {
      if (prev.some((msg) => msg._id === newMessage._id)) return prev;
      return [...prev, newMessage].sort((a, b) => 
        new Date(a.createdAt) - new Date(b.createdAt)
      );
    });
  };

  const fetchConversations = async () => {
    try {
      const res = await axios.get("/api/message/conversations", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setConversations(res.data.conversations || []);
    } catch (err) {
      console.error("Error fetching conversations:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFollowedUsers = async () => {
    try {
      const res = await axios.get("/api/user/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFollowedUsers(res.data.user?.following || []);
    } catch (err) {
      console.error("Error fetching followed users:", err);
    }
  };

  const openConversation = async (user) => {
    setSelectedUser(user);
    setMessages([]);
    if (window.innerWidth < 768) setShowSidebar(false);

    try {
      const res = await axios.get(`/api/message/messages/${user._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessages(res.data.messages || []);
    } catch (err) {
      console.error("Error fetching messages:", err);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!selectedUser || (!messageText.trim() && !messageImage)) return;

    try {
      setSending(true);
      let imageUrl = "";

      if (messageImage) {
        const fd = new FormData();
        fd.append("image", messageImage);
        const uploadRes = await axios.post("/api/upload/image", fd, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });
        imageUrl = uploadRes.data?.url || "";
      }

      const res = await axios.post(
        "/api/message/send",
        { receiverId: selectedUser._id, text: messageText.trim(), image: imageUrl },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      addMessageIfNew(res.data.data);
      socket.emit("sendMessage", {
        receiverId: selectedUser._id,
        text: messageText.trim(),
        image: imageUrl,
      });

      setMessageText("");
      setMessageImage(null);
    } catch (err) {
      console.error("Error sending message:", err);
    } finally {
      setSending(false);
    }
  };

  if (loading) return <div className="text-center py-5"><Spinner /></div>;

  return (
    <div className="messages-page min-vh-100">
      <div className="messages-container">
        {/* Header */}
        <div className="messages-header">
          <h2 className="mb-0">Messages</h2>
          <Button color="link" className="d-md-none" onClick={() => setShowSidebar(!showSidebar)}>
            {showSidebar ? "Hide" : "Show"} Users
          </Button>
        </div>

        <div className="chat-layout">
          {/* Sidebar - Conversations */}
          <div className={`sidebar ${showSidebar ? 'show' : ''}`}>
            <Card className="h-100 border-0 shadow-sm">
              <CardBody>
                <div className="d-flex align-items-center gap-2 mb-4">
                  <MessageCircle size={24} />
                  <h5 className="mb-0">Conversations</h5>
                </div>

                {conversations.length === 0 ? (
                  <p className="text-muted text-center py-4">No conversations yet</p>
                ) : (
                  <div className="conversation-list">
                    {conversations.map((conv) => {
                      const isOnline = onlineUsers.includes(String(conv.user._id));
                      const isSelected = String(selectedUser?._id) === String(conv.user._id);

                      return (
                        <div
                          key={conv.user._id}
                          className={`conversation-item ${isSelected ? 'active' : ''}`}
                          onClick={() => openConversation(conv.user)}
                        >
                          <img
                            src={conv.user.profilePicture || "/default-avatar.png"}
                            alt={conv.user.username}
                            className="avatar"
                          />
                          <div className="flex-grow-1">
                            <div className="d-flex align-items-center justify-content-between">
                              <span className="username">{conv.user.username}</span>
                              <span className={`status-dot ${isOnline ? 'online' : ''}`} />
                            </div>
                            <p className="last-message">{conv.lastMessage}</p>
                          </div>
                          {conv.unreadCount > 0 && (
                            <span className="unread-badge">{conv.unreadCount}</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <hr className="my-4" />

                <div className="d-flex align-items-center gap-2 mb-3">
                  <Users size={20} />
                  <h5 className="mb-0">Following</h5>
                </div>

                <div className="conversation-list">
                  {followedUsers.map((user) => {
                    const isOnline = onlineUsers.includes(String(user._id));
                    const isSelected = String(selectedUser?._id) === String(user._id);

                    return (
                      <div
                        key={user._id}
                        className={`conversation-item ${isSelected ? 'active' : ''}`}
                        onClick={() => openConversation(user)}
                      >
                        <img
                          src={user.profilePicture || "/default-avatar.png"}
                          alt={user.username}
                          className="avatar"
                        />
                        <div className="flex-grow-1">
                          <div className="d-flex align-items-center justify-content-between">
                            <span className="username">{user.username}</span>
                            <span className={`status-dot ${isOnline ? 'online' : ''}`} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Chat Area */}
          <div className="chat-area">
            {selectedUser ? (
              <Card className="h-100 border-0 shadow-sm d-flex flex-column">
                {/* Chat Header */}
                <div className="chat-header">
                  <Button color="link" className="d-md-none me-2" onClick={() => setShowSidebar(true)}>
                    <ArrowLeft />
                  </Button>
                  <img
                    src={selectedUser.profilePicture || "/default-avatar.png"}
                    alt={selectedUser.username}
                    className="avatar"
                  />
                  <div>
                    <h5 className="mb-0">{selectedUser.username}</h5>
                    <small className="text-muted">
                      {onlineUsers.includes(String(selectedUser._id)) ? "Online" : "Offline"}
                    </small>
                  </div>
                </div>

                {/* Messages */}
                <div className="messages-body">
                  {messages.length === 0 ? (
                    <div className="empty-chat">
                      <p>No messages yet. Say hello!</p>
                    </div>
                  ) : (
                    <div className="messages-list">
                      {messages.map((msg) => {
                        const isSender = String(msg.sender?._id) === String(currentUser?._id);
                        return (
                          <div key={msg._id} className={`message-item ${isSender ? "sent" : "received"}`}>
                            <div className={`message-bubble ${isSender ? "sent" : "received"}`}>
                              {msg.image && (
                                <img src={msg.image} alt="attachment" className="message-image" />
                              )}
                              {msg.text && <p className="message-text">{msg.text}</p>}
                              <div className="message-time">
                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </div>

                {/* Message Input */}
                <div className="message-input-area">
                  <form onSubmit={handleSendMessage} className="input-form">
                    <Input
                      type="text"
                      placeholder="Type a message..."
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      disabled={sending}
                    />
                    <label className="attach-btn">
                      <Image size={20} />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setMessageImage(e.target.files[0] || null)}
                        style={{ display: "none" }}
                      />
                    </label>
                    <Button color="primary" type="submit" disabled={sending || (!messageText.trim() && !messageImage)}>
                      {sending ? <Spinner size="sm" /> : <Send size={20} />}
                    </Button>
                  </form>
                </div>
              </Card>
            ) : (
              <Card className="h-100 border-0 shadow-sm d-flex align-items-center justify-content-center text-center">
                <div>
                  <MessageCircle size={60} className="text-muted mb-3" />
                  <h4>Select a conversation</h4>
                  <p className="text-muted">Choose someone from the list to start chatting</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .messages-page { background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); }
        .messages-container { max-width: 1400px; margin: 0 auto; padding: 20px; }
        .messages-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }

        .chat-layout {
          display: flex;
          gap: 20px;
          height: calc(100vh - 140px);
        }

        .sidebar {
          width: 340px;
          flex-shrink: 0;
        }

        .chat-area {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .conversation-item {
          padding: 12px 15px;
          border-radius: 12px;
          margin-bottom: 6px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 12px;
          transition: all 0.2s;
        }

        .conversation-item:hover, .conversation-item.active {
          background-color: #f0f2ff;
        }

        .avatar {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          object-fit: cover;
        }

        .username { font-weight: 600; }
        .last-message { font-size: 0.85rem; color: #666; margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        .status-dot {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #adb5bd;
        }
        .status-dot.online { background: #28a745; }

        .chat-header {
          padding: 18px 20px;
          border-bottom: 1px solid #eee;
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .messages-body {
          flex: 1;
          overflow-y: auto;
          padding: 20px;
          background: #f8f9fa;
        }

        .message-item {
          margin-bottom: 18px;
          display: flex;
        }
        .message-item.sent { justify-content: flex-end; }
        .message-item.received { justify-content: flex-start; }

        .message-bubble {
          max-width: 75%;
          padding: 12px 16px;
          border-radius: 18px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.08);
        }
        .message-bubble.sent {
          background: #667eea;
          color: white;
          border-bottom-right-radius: 4px;
        }
        .message-bubble.received {
          background: white;
          border: 1px solid #eee;
          border-bottom-left-radius: 4px;
        }

        .message-image {
          max-width: 280px;
          border-radius: 12px;
          margin-bottom: 8px;
        }

        .message-time {
          font-size: 0.72rem;
          opacity: 0.75;
          margin-top: 4px;
          text-align: right;
        }

        .message-input-area {
          padding: 15px 20px;
          background: white;
          border-top: 1px solid #eee;
        }

        .input-form {
          display: flex;
          gap: 10px;
          align-items: center;
        }

        .attach-btn {
          padding: 10px;
          border-radius: 50%;
          cursor: pointer;
          transition: background 0.2s;
        }
        .attach-btn:hover { background: #f0f0f0; }

        .empty-chat { color: #888; height: 100%; display: flex; align-items: center; justify-content: center; }

        @media (max-width: 768px) {
          .sidebar { position: fixed; left: ${showSidebar ? '0' : '-100%'}; top: 70px; height: calc(100vh - 70px); z-index: 100; transition: left 0.3s; }
          .chat-layout { height: calc(100vh - 100px); }
        }
      `}</style>
    </div>
  );
};

export default Messages;