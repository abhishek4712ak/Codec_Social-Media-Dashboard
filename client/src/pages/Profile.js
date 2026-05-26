import React, { useEffect, useState } from "react";
import axios from "axios";
import { Container, Row, Col, Card, CardBody, Button, Spinner, Alert } from "reactstrap";
import { Edit3, ArrowLeft, Users, UserCheck, Camera } from "lucide-react";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setError("No authentication token found. Please log in again.");
          setLoading(false);
          return;
        }

        const response = await axios.get(
          "http://localhost:8080/api/user/profile",
          { headers: { Authorization: `Bearer ${token}` } }
        );

        setUser(response.data.user);
      } catch (err) {
        console.log(err);
        setError(err.response?.data?.message || "Failed to fetch profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  return (
    <div className="min-vh-100 py-5" style={{ background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)" }}>
      <Container>
        <Button color="link" className="mb-4 text-muted" onClick={() => window.location.href = "/home"}>
          <ArrowLeft size={20} className="me-2" /> Back to Home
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
                  <Alert color="danger" className="text-center">{error}</Alert>
                ) : user ? (
                  <div className="row align-items-center">
                    {/* Profile Picture - Left Side */}
                    <div className="col-lg-4 col-md-5 text-center mb-5 mb-lg-0">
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

                    {/* User Information - Right Side */}
                    <div className="col-lg-8 col-md-7">
                      <h2 className="fw-bold mb-1">{user.name}</h2>
                      <p className="text-muted fs-4 mb-4">@{user.username}</p>

                      {/* Stats */}
                      <div className="d-flex gap-5 mb-5 stats-row">
                        <div>
                          <strong className="d-block fs-2">{user.followers?.length || 0}</strong>
                          <small className="text-muted">Followers</small>
                          <a href="/followers" className="d-block mt-1 small text-primary">View</a>
                        </div>
                        <div>
                          <strong className="d-block fs-2">{user.following?.length || 0}</strong>
                          <small className="text-muted">Following</small>
                          <a href="/following" className="d-block mt-1 small text-primary">View</a>
                        </div>
                      </div>

                      {/* Details */}
                      <div className="row mb-5">
                        <div className="col-sm-6 mb-3">
                          <strong>Email</strong>
                          <p className="text-muted mb-0">{user.email}</p>
                        </div>
                        <div className="col-sm-6 mb-3">
                          <strong>Gender</strong>
                          <p className="text-muted mb-0">{user.Gender || "Not specified"}</p>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="d-flex flex-column flex-sm-row gap-3">
                        <Button
                          color="primary"
                          size="lg"
                          className="px-5 py-3"
                          onClick={() => window.location.href = "/update-profile"}
                        >
                          <Edit3 size={20} className="me-2" />
                          Edit Profile
                        </Button>

                        <Button
                          color="secondary"
                          size="lg"
                          className="px-5 py-3"
                          onClick={() => window.location.href = "/home"}
                        >
                          Back to Home
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <Alert color="warning">Profile not found</Alert>
                )}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>

      <style jsx>{`
        .profile-card {
          border-radius: 20px;
        }
        .profile-avatar-container {
          display: inline-block;
        }
        .profile-avatar {
          width: 170px;
          height: 170px;
          border-radius: 50%;
          object-fit: cover;
          border: 6px solid white;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
        }
        .profile-avatar-default {
          width: 170px;
          height: 170px;
          border-radius: 50%;
          background: #e9ecef;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #6c757d;
          border: 6px solid white;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
        }
        .stats-row strong {
          font-size: 1.9rem;
        }
      `}</style>
    </div>
  );
};

export default Profile;