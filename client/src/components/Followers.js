import React, {
  useEffect,
  useState,
} from "react";

import axios from "axios";

import {
  Container,
  Card,
  CardBody,
  Spinner,
  Alert,
  Button
} from "reactstrap";

import {
  useNavigate,
} from "react-router-dom";



const Followers = () => {

  const navigate = useNavigate();

  const [followers, setFollowers] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");



  useEffect(() => {

    const fetchFollowers = async () => {

      try {

        const token =
          localStorage.getItem("token");

        const response = await axios.get(
          "http://localhost:8080/api/user/followers",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setFollowers(
          response.data.followers || []
        );

      } catch (error) {

        console.log(error);

        setError(
          error.response?.data?.message ||
          "Failed to load followers"
        );

      } finally {

        setLoading(false);
      }
    };

    fetchFollowers();

  }, []);




  // GO TO USER PROFILE
  const handleUserClick = (userId) => {

    navigate(`/user/${userId}`);
  };




  return (

    <Container className="mt-5">

      <Card>

        <CardBody>

          <h2 className="mb-4">
            Followers
          </h2>



          {loading ? (

            <div className="text-center">

              <Spinner color="primary" />

            </div>

          ) : error ? (

            <Alert color="danger">
              {error}
            </Alert>

          ) : followers.length === 0 ? (

            <Alert color="warning">
              No followers found
            </Alert>

          ) : (

            followers.map((user) => (

              <div
                key={user._id}

                onClick={() =>
                  handleUserClick(user._id)
                }

                style={{
                  border: "1px solid #ddd",
                  borderRadius: "10px",
                  padding: "15px",
                  marginBottom: "15px",
                  cursor: "pointer",
                }}
              >

                <div className="d-flex align-items-center">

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

                    <h5>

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

        </CardBody>

      </Card>

    </Container>
  );
};

export default Followers;