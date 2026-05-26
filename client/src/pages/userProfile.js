import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { followUser, unfollowUser } from "../config/user";
import socket from "../config/socket";
import toast from "react-hot-toast";
import {
  Container,
  Row,
  Col,
  Card,
  CardBody,
  Spinner,
  Alert,
  Button,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Input,
  Form,
} from "reactstrap";
import { UserPlus, MessageCircle, ArrowLeft, Camera } from "lucide-react";

const UserProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [followLoading, setFollowLoading] = useState(false);
  const [messageModalOpen, setMessageModalOpen] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [messageImage, setMessageImage] = useState(null);
  const [messageSending, setMessageSending] = useState(false);

  const currentUser = JSON.parse(localStorage.getItem("user"));
  const currentUserId = currentUser?.id;

  const isFollowing = user?.followers?.some((follower) => {
    if (typeof follower === "object") return follower._id === currentUserId;
    return follower === currentUserId;
  });

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(
          `http://localhost:8080/api/user/profile/${id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setUser(res.data.user);
      } catch (error) {
        console.log(error);
        setError(error.response?.data?.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [id]);

  const handleFollow = async () => {
    try {
      setFollowLoading(true);
      const response = await followUser(id);
      if (response) {
        setUser((prev) => ({
          ...prev,
          followers: [...(prev.followers || []), currentUserId],
        }));
        toast.success("Followed successfully!");
      }
    } catch (error) {
      toast.error("Failed to follow user");
    } finally {
      setFollowLoading(false);
    }
  };

  const handleUnfollow = async () => {
    try {
      setFollowLoading(true);
      const response = await unfollowUser(id);
      if (response) {
        setUser((prev) => ({
          ...prev,
          followers: prev.followers.filter((follower) => {
            if (typeof follower === "object") {
              return follower._id !== currentUserId;
            }
            return follower !== currentUserId;
          }),
        }));
        toast.success("Unfollowed successfully!");
      }
    } catch (error) {
      toast.error("Failed to unfollow user");
    } finally {
      setFollowLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const textToSend = messageText.trim();
    if (!textToSend && !messageImage) {
      toast.error("Message cannot be empty");
      return;
    }

    try {
      setMessageSending(true);
      const token = localStorage.getItem("token");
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

      await axios.post(
        "/api/message/send",
        { receiverId: id, text: textToSend, image: imageUrl },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Message sent successfully!");
      socket.emit("sendMessage", { receiverId: id, text: textToSend, image: imageUrl });

      setMessageText("");
      setMessageImage(null);
      setMessageModalOpen(false);

      setTimeout(() => navigate("/messages"), 1200);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send message");
    } finally {
      setMessageSending(false);
    }
  };

  return (
    <div className="profile-page min-vh-100 py-5" style={{ background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)" }}>
      <Container>
        <Button color="link" className="mb-4 text-muted" onClick={() => navigate(-1)}>
          <ArrowLeft size={20} className="me-2" /> Back
        </Button>

        <Row className="justify-content-center">
          <Col lg={9} md={11}>
            <Card className="profile-card shadow-lg border-0 overflow-hidden">
              <CardBody className="p-4 p-lg-5">
                {loading ? (
                  <div className="text-center py-5">
                    <Spinner color="primary" />
                  </div>
                ) : error ? (
                  <Alert color="danger">{error}</Alert>
                ) : user ? (
                  <div className="row align-items-center">
                    {/* Profile Picture - Left Side */}
                    <div className="col-lg-4 col-md-5 text-center mb-4 mb-lg-0">
                      <div className="profile-avatar-container">
                        {user.profilePicture ? (
                          <img
                            src={user.profilePicture}
                            alt={user.name}
                            className="profile-avatar"
                          />
                        ) : (
                          <div className="profile-avatar-default">
                            <Camera size={50} />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* User Info - Right Side */}
                    <div className="col-lg-8 col-md-7">
                      <h2 className="fw-bold mb-1">{user.name || "Unnamed User"}</h2>
                      <p className="text-muted fs-5 mb-4">@{user.username}</p>

                      <div className="d-flex gap-5 mb-4 stats">
                        <div>
                          <strong className="d-block fs-3">{user.followers?.length || 0}</strong>
                          <small className="text-muted">Followers</small>
                        </div>
                        <div>
                          <strong className="d-block fs-3">{user.following?.length || 0}</strong>
                          <small className="text-muted">Following</small>
                        </div>
                      </div>

                      <div className="mb-4">
                        <p><strong>Email:</strong> {user.email || "Not provided"}</p>
                        <p><strong>Gender:</strong> {user.Gender || "Not specified"}</p>
                      </div>

                      {currentUserId !== user._id && (
                        <div className="d-flex flex-column flex-sm-row gap-3">
                          <Button
                            color={isFollowing ? "danger" : "primary"}
                            size="lg"
                            disabled={followLoading}
                            onClick={isFollowing ? handleUnfollow : handleFollow}
                            className="px-5"
                          >
                            {followLoading ? (
                              <Spinner size="sm" />
                            ) : isFollowing ? (
                              "Unfollow"
                            ) : (
                              <>
                                <UserPlus size={18} className="me-2" /> Follow
                              </>
                            )}
                          </Button>

                          <Button
                            color="success"
                            size="lg"
                            onClick={() => setMessageModalOpen(true)}
                            className="px-5"
                          >
                            <MessageCircle size={18} className="me-2" />
                            Send Message
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <Alert color="warning">User not found</Alert>
                )}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Message Modal */}
      <Modal isOpen={messageModalOpen} toggle={() => setMessageModalOpen(false)} centered>
        <ModalHeader toggle={() => setMessageModalOpen(false)}>
          Send Message to @{user?.username}
        </ModalHeader>
        <Form onSubmit={handleSendMessage}>
          <ModalBody>
            <div className="mb-3">
              <label className="form-label fw-medium">Message</label>
              <Input
                type="textarea"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Write your message here..."
                rows="5"
              />
            </div>
            <div className="mb-3">
              <label className="form-label fw-medium">Attach Image (Optional)</label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => setMessageImage(e.target.files[0] || null)}
              />
              {messageImage && (
                <small className="text-success d-block mt-2">
                  Selected: {messageImage.name}
                </small>
              )}
            </div>
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" onClick={() => setMessageModalOpen(false)}>
              Cancel
            </Button>
            <Button
              color="primary"
              type="submit"
              disabled={messageSending || (!messageText.trim() && !messageImage)}
            >
              {messageSending ? <Spinner size="sm" /> : "Send Message"}
            </Button>
          </ModalFooter>
        </Form>
      </Modal>

      <style jsx>{`
        .profile-card {
          border-radius: 20px;
        }
        .profile-avatar-container {
          display: inline-block;
        }
        .profile-avatar {
          width: 160px;
          height: 160px;
          border-radius: 50%;
          object-fit: cover;
          border: 6px solid white;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
        }
        .profile-avatar-default {
          width: 160px;
          height: 160px;
          border-radius: 50%;
          background: #e9ecef;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #6c757d;
          border: 6px solid white;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
        }
        .stats strong {
          font-size: 1.8rem;
        }
      `}</style>
    </div>
  );
};

export default UserProfile;