import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Form,
  FormGroup,
  Label,
  Input,
  Button,
  Container,
  Card,
  CardBody,
  Alert,
  Spinner,
} from "reactstrap";
import { User, Save, ArrowLeft, Camera } from "lucide-react";

const UpdateProfile = () => {
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    Gender: "",
  });

  const [profilePicture, setProfilePicture] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fetchLoading, setFetchLoading] = useState(true);

  // Fetch current profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(
          "http://localhost:8080/api/user/profile",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const user = response.data.user;
        setFormData({
          name: user.name || "",
          username: user.username || "",
          email: user.email || "",
          Gender: user.Gender || "",
        });

        if (user.profilePicture) {
          setPreviewUrl(user.profilePicture);
        }
      } catch (error) {
        console.log(error);
        setError("Failed to load profile");
      } finally {
        setFetchLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfilePicture(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const token = localStorage.getItem("token");
      const data = new FormData();

      data.append("name", formData.name);
      data.append("username", formData.username);
      data.append("email", formData.email);
      data.append("Gender", formData.Gender);

      if (profilePicture) {
        data.append("profilePicture", profilePicture);
      }

      const response = await axios.put(
        "http://localhost:8080/api/user/update-profile",
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.status === 200) {
        setMessage("Profile updated successfully!");
        setTimeout(() => {
          window.location.href = "/profile";
        }, 1500);
      }
    } catch (err) {
      console.log(err);
      setError(err.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 py-5" style={{ background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)" }}>
      <Container>
        <Button color="link" className="mb-4" onClick={() => window.history.back()}>
          <ArrowLeft size={20} className="me-2" /> Back to Profile
        </Button>

        <div className="row justify-content-center">
          <div className="col-lg-8 col-md-10">
            <Card className="shadow-lg border-0 overflow-hidden">
              {/* Header */}
              <div className="text-center py-4" style={{ background: "linear-gradient(135deg, #667eea, #764ba2)", color: "white" }}>
                <div className="mx-auto mb-3" style={{ width: "80px", height: "80px", borderRadius: "50%", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <User size={40} />
                </div>
                <h2 className="fw-bold mb-1">Update Profile</h2>
                <p className="mb-0 opacity-75">Keep your information up to date</p>
              </div>

              <CardBody className="p-4 p-md-5">
                {fetchLoading ? (
                  <div className="text-center py-5">
                    <Spinner color="primary" />
                  </div>
                ) : (
                  <>
                    {message && <Alert color="success">{message}</Alert>}
                    {error && <Alert color="danger">{error}</Alert>}

                    <Form onSubmit={handleSubmit}>
                      {/* Profile Picture */}
                      <div className="text-center mb-5">
                        <div className="position-relative d-inline-block">
                          <img
                            src={previewUrl || "https://via.placeholder.com/150"}
                            alt="Profile Preview"
                            className="rounded-circle border border-4 border-white shadow"
                            style={{ width: "150px", height: "150px", objectFit: "cover" }}
                          />
                          <label
                            htmlFor="profilePicture"
                            className="position-absolute bottom-0 end-0 bg-primary text-white rounded-circle p-2 cursor-pointer"
                            style={{ cursor: "pointer" }}
                          >
                            <Camera size={18} />
                          </label>
                          <Input
                            type="file"
                            id="profilePicture"
                            accept="image/*"
                            onChange={handleImageChange}
                            style={{ display: "none" }}
                          />
                        </div>
                        <p className="text-muted small mt-2">Click camera icon to change photo</p>
                      </div>

                      <FormGroup className="mb-4">
                        <Label className="fw-medium">Full Name</Label>
                        <Input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="Enter your full name"
                          className="py-3"
                          required
                        />
                      </FormGroup>

                      <FormGroup className="mb-4">
                        <Label className="fw-medium">Username</Label>
                        <Input
                          type="text"
                          name="username"
                          value={formData.username}
                          onChange={handleChange}
                          placeholder="Choose username"
                          className="py-3"
                          required
                        />
                      </FormGroup>

                      <FormGroup className="mb-4">
                        <Label className="fw-medium">Email Address</Label>
                        <Input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="Enter your email"
                          className="py-3"
                          required
                        />
                      </FormGroup>

                      <FormGroup className="mb-4">
                        <Label className="fw-medium">Gender</Label>
                        <Input
                          type="select"
                          name="Gender"
                          value={formData.Gender}
                          onChange={handleChange}
                          className="py-3"
                        >
                          <option value="">Select Gender</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="other">Other</option>
                        </Input>
                      </FormGroup>

                      <div className="d-flex gap-3 mt-5">
                        <Button
                          color="primary"
                          type="submit"
                          disabled={loading}
                          className="flex-grow-1 py-3 fw-semibold"
                          style={{ borderRadius: "12px" }}
                        >
                          {loading ? (
                            <>
                              <Spinner size="sm" className="me-2" /> Updating...
                            </>
                          ) : (
                            <>
                              <Save size={20} className="me-2" /> Save Changes
                            </>
                          )}
                        </Button>

                        <Button
                          color="secondary"
                          onClick={() => window.location.href = "/profile"}
                          className="py-3"
                          style={{ borderRadius: "12px" }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </Form>
                  </>
                )}
              </CardBody>
            </Card>
          </div>
        </div>
      </Container>

      <style jsx>{`
        .form-control:focus {
          border-color: #667eea;
          box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.15);
        }
      `}</style>
    </div>
  );
};

export default UpdateProfile;