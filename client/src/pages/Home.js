import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Card,
  CardBody,
  Button,
  Form,
  Input,
  Spinner,
} from "reactstrap";
import { Heart, MessageCircle, Send, Image as ImageIcon, User } from "lucide-react";

const Home = () => {
  const [content, setContent] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const currentUser = JSON.parse(localStorage.getItem("user") || "null");
  const token = localStorage.getItem("token");

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/posts", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPosts(res.data.posts || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content && !imageFile) return;

    try {
      setSubmitting(true);
      const formData = new FormData();
      if (content) formData.append("content", content);
      if (imageFile) formData.append("image", imageFile);

      await axios.post("/api/post", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setContent("");
      setImageFile(null);
      fetchPosts();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (postId) => {
    try {
      const res = await axios.post(
        `/api/post/${postId}/like`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const { liked } = res.data || {};

      setPosts((prev) =>
        prev.map((p) => {
          if (p._id !== postId) return p;

          if (liked) {
            return {
              ...p,
              likes: [
                ...(p.likes || []),
                { _id: currentUser?._id, username: currentUser?.username },
              ],
            };
          } else {
            return {
              ...p,
              likes: (p.likes || []).filter(
                (u) => (u._id ? u._id !== currentUser?._id : u !== currentUser?._id)
              ),
            };
          }
        })
      );
    } catch (err) {
      console.error(err);
      fetchPosts();
    }
  };

  const [commentInputs, setCommentInputs] = useState({});

  const handleCommentChange = (postId, value) => {
    setCommentInputs((prev) => ({ ...prev, [postId]: value }));
  };

  const handleAddComment = async (postId) => {
    const commentContent = commentInputs[postId];
    if (!commentContent?.trim()) return;

    try {
      const res = await axios.post(
        `/api/post/${postId}/comment`,
        { content: commentContent },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const { comment } = res.data || {};

      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId
            ? { ...p, comments: [...(p.comments || []), comment || { content: commentContent, user: currentUser }] }
            : p
        )
      );

      setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="home-page min-vh-100 py-4" style={{ background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)" }}>
      <div className="container">
        {/* Create Post */}
        <Card className="create-post-card shadow-sm mb-4">
          <CardBody>
            <div className="d-flex align-items-center mb-3">
              <div className="rounded-circle bg-light p-2 me-3">
                <User size={28} />
              </div>
              <h5 className="mb-0">Create a Post</h5>
            </div>

            <Form onSubmit={handleSubmit}>
              <Input
                type="textarea"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What's on your mind?"
                rows="3"
                className="create-post-input mb-3"
              />

              <div className="d-flex align-items-center justify-content-between">
                <label className="upload-label">
                  <ImageIcon size={22} className="me-2" />
                  <span>Photo</span>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImageFile(e.target.files[0] || null)}
                    style={{ display: "none" }}
                  />
                </label>

                {imageFile && (
                  <small className="text-success">Selected: {imageFile.name}</small>
                )}

                <Button color="primary" type="submit" disabled={submitting || (!content && !imageFile)}>
                  {submitting ? <Spinner size="sm" /> : <Send size={18} className="me-2" />}
                  Post
                </Button>
              </div>
            </Form>
          </CardBody>
        </Card>

        {/* Feed */}
        {loading ? (
          <div className="text-center py-5">
            <Spinner color="primary" />
          </div>
        ) : posts.length === 0 ? (
          <Card className="text-center p-5">
            <p className="text-muted">No posts yet. Follow more people to see updates!</p>
          </Card>
        ) : (
          posts.map((post) => {
            const isLiked = (post.likes || []).some(
              (u) => (u._id ? u._id === currentUser?._id : u === currentUser?._id)
            );

            return (
              <Card key={post._id} className="post-card shadow-sm mb-4">
                <CardBody>
                  {/* Post Header */}
                  <div className="d-flex align-items-center mb-3">
                    <img
                      src={post.user?.profilePicture || "/default-avatar.png"}
                      alt={post.user?.username}
                      className="post-avatar"
                    />
                    <div>
                      <strong>{post.user?.username}</strong>
                      <div className="text-muted small">
                        {new Date(post.createdAt).toLocaleDateString()} • {new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>

                  {/* Post Content */}
                  {post.content && <p className="post-content">{post.content}</p>}

                  {post.image && (
                    <div className="post-image-container">
                      <img src={post.image} alt="Post" className="post-image" />
                    </div>
                  )}

                  {/* Actions */}
                  <div className="d-flex align-items-center justify-content-between mt-3 pt-3 border-top">
                    <Button
                      color="link"
                      className={`like-btn ${isLiked ? 'liked' : ''}`}
                      onClick={() => handleLike(post._id)}
                    >
                      <Heart size={22} fill={isLiked ? "#e74c3c" : "none"} color={isLiked ? "#e74c3c" : "#555"} />
                      <span className="ms-2">{(post.likes || []).length}</span>
                    </Button>

                    <div className="d-flex align-items-center">
                      <MessageCircle size={22} className="me-2 text-muted" />
                      <span>{(post.comments || []).length} Comments</span>
                    </div>
                  </div>

                  {/* Comments Section */}
                  <div className="mt-4">
                    {(post.comments || []).map((c, idx) => (
                      <div key={c._id || idx} className="comment-item">
                        <strong>{c.user?.username || c.user}</strong>: {c.content}
                      </div>
                    ))}

                    {/* Add Comment */}
                    <div className="d-flex mt-3">
                      <Input
                        value={commentInputs[post._id] || ""}
                        onChange={(e) => handleCommentChange(post._id, e.target.value)}
                        placeholder="Write a comment..."
                        className="comment-input"
                      />
                      <Button
                        color="primary"
                        size="sm"
                        className="ms-2"
                        onClick={() => handleAddComment(post._id)}
                      >
                        Send
                      </Button>
                    </div>
                  </div>
                </CardBody>
              </Card>
            );
          })
        )}
      </div>

      <style jsx>{`
        .home-page { background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); }
        .create-post-card { border-radius: 16px; }
        .create-post-input {
          border-radius: 12px;
          border: 2px solid #e0e0e0;
          resize: none;
        }
        .create-post-input:focus {
          border-color: #667eea;
          box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
        }

        .upload-label {
          display: flex;
          align-items: center;
          padding: 8px 16px;
          border-radius: 10px;
          cursor: pointer;
          transition: background 0.2s;
        }
        .upload-label:hover { background: #f0f0f0; }

        .post-card {
          border-radius: 16px;
          overflow: hidden;
        }
        .post-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          object-fit: cover;
          margin-right: 12px;
        }
        .post-content {
          font-size: 1.05rem;
          line-height: 1.5;
        }
        .post-image-container {
          margin: 12px -16px;
        }
        .post-image {
          width: 100%;
          max-height: 520px;
          object-fit: cover;
        }

        .like-btn {
          color: #555;
          font-weight: 500;
        }
        .like-btn.liked { color: #e74c3c; }

        .comment-item {
          padding: 6px 0;
          border-bottom: 1px solid #f0f0f0;
        }
        .comment-input {
          border-radius: 20px;
        }
      `}</style>
    </div>
  );
};

export default Home;