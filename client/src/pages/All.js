import React, { useEffect, useState } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  CardBody,
  Input,
  Spinner,
  Alert,
} from "reactstrap";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Search, Users, User } from "lucide-react";

const All = () => {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch all users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(
          "http://localhost:8080/api/user/all",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        setUsers(response.data.users || []);
        setFilteredUsers(response.data.users || []);
      } catch (error) {
        console.log(error);
        setError(error.response?.data?.message || "Failed to load users");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // Search functionality
  const handleSearch = (e) => {
    const query = e.target.value.toLowerCase().trim();
    setSearchQuery(query);

    if (!query) {
      setFilteredUsers(users);
      return;
    }

    const filtered = users.filter((user) =>
      user.username?.toLowerCase().includes(query) ||
      user.name?.toLowerCase().includes(query) ||
      user.email?.toLowerCase().includes(query)
    );

    setFilteredUsers(filtered);
  };

  const handleUserClick = (userId) => {
    navigate(`/user/${userId}`);
  };

  return (
    <div className="min-vh-100 py-5" style={{ background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)" }}>
      <Container>
        <Row className="justify-content-center">
          <Col lg={10} md={11}>
            <Card className="shadow-lg border-0 overflow-hidden">
              {/* Header */}
              <div className="text-center py-4" style={{ background: "linear-gradient(135deg, #667eea, #764ba2)", color: "white" }}>
                <Users size={42} className="mb-3" />
                <h2 className="fw-bold mb-1">Discover People</h2>
                <p className="mb-0 opacity-75">Find and connect with users on SocioTech</p>
              </div>

              <CardBody className="p-4 p-md-5">
                {/* Search Bar */}
                <div className="position-relative mb-5">
                  <div className="input-group input-group-lg">
                    <span className="input-group-text bg-white border-end-0">
                      <Search size={22} className="text-muted" />
                    </span>
                    <Input
                      type="text"
                      placeholder="Search by username, name or email..."
                      value={searchQuery}
                      onChange={handleSearch}
                      className="border-start-0 py-3"
                    />
                  </div>
                </div>

                {/* Loading State */}
                {loading ? (
                  <div className="text-center py-5">
                    <Spinner color="primary" />
                    <p className="mt-3 text-muted">Loading users...</p>
                  </div>
                ) : error ? (
                  <Alert color="danger" className="text-center">
                    {error}
                  </Alert>
                ) : filteredUsers.length === 0 ? (
                  <Alert color="warning" className="text-center">
                    No users found matching your search.
                  </Alert>
                ) : (
                  <div className="users-grid">
                    {filteredUsers.map((user) => (
                      <div
                        key={user._id}
                        className="user-card"
                        onClick={() => handleUserClick(user._id)}
                      >
                        <div className="user-avatar-container">
                          {user.profilePicture ? (
                            <img
                              src={user.profilePicture}
                              alt={user.username}
                              className="user-avatar"
                            />
                          ) : (
                            <div className="user-avatar-default">
                              <User size={32} />
                            </div>
                          )}
                        </div>

                        <div className="user-info">
                          <h5 className="user-username">
                            @{user.username}
                          </h5>
                          {user.name && (
                            <p className="user-name">{user.name}</p>
                          )}
                          <p className="user-email text-muted small mb-0">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>

      <style jsx>{`
        .users-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 18px;
        }

        .user-card {
          background: white;
          border-radius: 16px;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 16px;
          cursor: pointer;
          transition: all 0.3s ease;
          border: 1px solid #f0f0f0;
        }

        .user-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
          border-color: #667eea;
        }

        .user-avatar-container {
          flex-shrink: 0;
        }

        .user-avatar {
          width: 68px;
          height: 68px;
          border-radius: 50%;
          object-fit: cover;
          border: 3px solid #f8f9fa;
        }

        .user-avatar-default {
          width: 68px;
          height: 68px;
          border-radius: 50%;
          background: linear-gradient(135deg, #e0e0e0, #c0c0c0);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #666;
        }

        .user-info {
          flex: 1;
          min-width: 0;
        }

        .user-username {
          margin: 0;
          font-weight: 600;
          color: #333;
        }

        .user-name {
          margin: 4px 0 2px;
          color: #555;
          font-size: 1rem;
        }

        .user-email {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      `}</style>
    </div>
  );
};

export default All;