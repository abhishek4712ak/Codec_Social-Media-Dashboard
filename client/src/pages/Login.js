import React, { useState } from "react";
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
import axios from "axios";
import { Eye, EyeOff, LogIn } from "lucide-react"; // Install: npm install lucide-react

const Login = () => {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const { username, password } = formData;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const validateForm = () => {
    if (!username || !password) {
      setError("All fields are required");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!validateForm()) return;

    setLoading(true);
    try {
      const res = await axios.post(
        "http://localhost:8080/api/auth/login",
        formData,
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      console.log("LOGIN RESPONSE:", res.data);

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      setSuccess("Login successful! Redirecting...");

      setTimeout(() => {
        window.location.href = "/home";
      }, 1200);
    } catch (error) {
      console.log(error);
      setError(
        error.response?.data?.message || "Invalid username or password"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center auth-bg">
      <Container className="py-5">
        <div className="row justify-content-center">
          <div className="col-11 col-md-8 col-lg-5">
            <Card className="auth-card shadow-lg border-0 overflow-hidden">
              {/* Header */}
              <div className="auth-header text-center py-4">
                <div className="auth-logo mx-auto mb-3">
                  <LogIn size={42} strokeWidth={2} />
                </div>
                <h2 className="fw-bold text-white mb-1">Welcome Back</h2>
                <p className="text-white-50">Sign in to continue to your account</p>
              </div>

              <CardBody className="p-4 p-md-5">
                {error && <Alert color="danger" className="mb-4">{error}</Alert>}
                {success && <Alert color="success" className="mb-4">{success}</Alert>}

                <Form onSubmit={handleSubmit}>
                  <FormGroup className="mb-4">
                    <Label for="username" className="fw-medium">
                      Username
                    </Label>
                    <Input
                      type="text"
                      name="username"
                      id="username"
                      placeholder="Enter your username"
                      value={username}
                      onChange={handleChange}
                      className="auth-input py-3"
                      disabled={loading}
                    />
                  </FormGroup>

                  <FormGroup className="mb-4">
                    <Label for="password" className="fw-medium">
                      Password
                    </Label>
                    <div className="position-relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        id="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={handleChange}
                        className="auth-input py-3 pe-5"
                        disabled={loading}
                      />
                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    </div>
                  </FormGroup>

                  <Button
                    color="primary"
                    block
                    size="lg"
                    disabled={loading}
                    className="auth-button py-3 mt-3 fw-semibold"
                  >
                    {loading ? (
                      <>
                        <Spinner size="sm" className="me-2" /> Signing In...
                      </>
                    ) : (
                      "Sign In"
                    )}
                  </Button>

                  <div className="text-center mt-4">
                    <span className="text-muted">Don't have an account? </span>
                    <a href="/register" className="auth-link fw-medium">
                      Create one
                    </a>
                  </div>
                </Form>
              </CardBody>
            </Card>

            {/* Footer */}
            <div className="text-center mt-4 text-white-50 small">
              © 2026 Your App Name. All rights reserved.
            </div>
          </div>
        </div>
      </Container>

      {/* CSS Styles */}
      <style jsx>{`
        .auth-bg {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          background-size: cover;
        }

        .auth-card {
          border-radius: 20px;
          background: white;
          overflow: hidden;
        }

        .auth-header {
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: white;
        }

        .auth-input {
          border-radius: 12px;
          border: 2px solid #e0e0e0;
          transition: all 0.3s ease;
        }

        .auth-input:focus {
          border-color: #667eea;
          box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.15);
        }

        .auth-button {
          border-radius: 12px;
          font-size: 1.1rem;
          transition: all 0.3s ease;
        }

        .auth-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
        }

        .password-toggle {
          position: absolute;
          right: 15px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: #666;
          cursor: pointer;
          padding: 5px;
        }

        .auth-link {
          color: #667eea;
          text-decoration: none;
        }

        .auth-link:hover {
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
};

export default Login;