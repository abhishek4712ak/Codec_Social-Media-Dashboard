import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, CardBody } from "reactstrap";
import axios from "axios";

const Following = () => {
  const [following, setFollowing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchFollowing = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await axios.get(
          "http://localhost:8080/api/user/following",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        setFollowing(response.data.following);
      }
         catch (error) {
        console.log(error);
        
        setError("Failed to load following");
      } finally {
        setLoading(false);
      }
    };

    fetchFollowing();
  }, []);

  const handleUserClick = (userId) => {
    // Navigate to the user's profile page
    window.location.href = `/user/${userId}`; 
  }

  return (
    <Container className="following-container">
      <Row>
        <Col md={{ size: 6, offset: 3 }}>
          <Card className="following-card">
            <CardBody>
              <h3>Following</h3>
              {loading ? (
                <p>Loading...</p>
              ) : error ? (
                <p className="text-danger">{error}</p>
              ) : following.length === 0 ? (
                <p>You are not following anyone yet.</p>
              ) : (
                following.map((user) => (
                  <div
                    key={user._id}

                    onClick={() =>
                      handleUserClick(user._id)
                    }

                    style={{
                      border: "1px solid #ddd",
                      padding: "15px",
                      marginBottom: "12px",
                      cursor: "pointer",
                      borderRadius: "12px",
                      transition: "0.3s",
                    }}

                    onMouseEnter={(e) => {
                      e.currentTarget.style.background =
                        "#f5f5f5";
                    }}

                    onMouseLeave={(e) => {
                      e.currentTarget.style.background =
                        "white";
                    }}
                  >

                    <div
                      className="d-flex align-items-center"
                    >

                      {/* PROFILE IMAGE */}
                      {user.profilePicture ? (

                        <img
                          src={user.profilePicture}
                          alt="Profile"

                          style={{
                            width: "60px",
                            height: "60px",
                            borderRadius: "50%",
                            objectFit: "cover",
                            marginRight: "15px",
                          }}
                        />

                      ) : (

                        <div
                          style={{
                            width: "60px",
                            height: "60px",
                            borderRadius: "50%",
                            background: "#ddd",
                            marginRight: "15px",
                          }}
                        />
                      )}



                      {/* USER INFO */}
                      <div>

                        <h5 className="mb-1">

                          {user.username}

                          {user.name
                            ? ` (${user.name})`
                            : ""}

                        </h5>

                        <p
                          style={{
                            margin: 0,
                            color: "gray",
                          }}
                        >

                          {user.email}

                        </p>

                      </div>

                    </div>

                  </div>
                ))
              )}
              <button className="btn btn-secondary mt-3" onClick={() => window.history.back()}>
                Back
              </button>
            </CardBody>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Following;