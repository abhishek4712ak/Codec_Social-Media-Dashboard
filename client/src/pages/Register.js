import React, { useState } from 'react';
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
} from 'reactstrap';
import axios from 'axios';
import { UserPlus, Eye, EyeOff } from 'lucide-react'; // npm install lucide-react

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { name, username, email, password, confirmPassword } = formData;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    if (!name || !username || !email || !password || !confirmPassword) {
      setError('All fields are required');
      return false;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) return;

    setLoading(true);
    try {
      await axios.post("http://localhost:8080/api/auth/register", formData, {
        headers: { 'Content-Type': 'application/json' },
      });

      setSuccess('Registration successful! Redirecting to login...');

      setTimeout(() => {
        window.location.href = '/login';
      }, 1500);

      // Reset form
      setFormData({
        name: '',
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center auth-bg">
      <Container className="py-5">
        <div className="row justify-content-center">
          <div className="col-11 col-md-9 col-lg-6 col-xl-5">
            <Card className="auth-card shadow-lg border-0 overflow-hidden">
              {/* Header */}
              <div className="auth-header text-center py-4">
                <div className="auth-logo mx-auto mb-3">
                  <UserPlus size={42} strokeWidth={2} />
                </div>
                <h2 className="fw-bold text-white mb-1">Create Account</h2>
                <p className="text-white-50">Join SocioTech today</p>
              </div>

              <CardBody className="p-4 p-md-5">
                {error && <Alert color="danger" className="mb-4">{error}</Alert>}
                {success && <Alert color="success" className="mb-4">{success}</Alert>}

                <Form onSubmit={handleSubmit}>
                  <FormGroup className="mb-4">
                    <Label for="name" className="fw-medium">Full Name</Label>
                    <Input
                      type="text"
                      name="name"
                      id="name"
                      placeholder="Enter your full name"
                      value={name}
                      onChange={handleChange}
                      className="auth-input py-3"
                      disabled={loading}
                    />
                  </FormGroup>

                  <FormGroup className="mb-4">
                    <Label for="username" className="fw-medium">Username</Label>
                    <Input
                      type="text"
                      name="username"
                      id="username"
                      placeholder="Choose a username"
                      value={username}
                      onChange={handleChange}
                      className="auth-input py-3"
                      disabled={loading}
                    />
                  </FormGroup>

                  <FormGroup className="mb-4">
                    <Label for="email" className="fw-medium">Email Address</Label>
                    <Input
                      type="email"
                      name="email"
                      id="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={handleChange}
                      className="auth-input py-3"
                      disabled={loading}
                    />
                  </FormGroup>

                  <FormGroup className="mb-4">
                    <Label for="password" className="fw-medium">Password</Label>
                    <div className="position-relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        id="password"
                        placeholder="Create a strong password"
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

                  <FormGroup className="mb-4">
                    <Label for="confirmPassword" className="fw-medium">Confirm Password</Label>
                    <div className="position-relative">
                      <Input
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        id="confirmPassword"
                        placeholder="Confirm your password"
                        value={confirmPassword}
                        onChange={handleChange}
                        className="auth-input py-3 pe-5"
                        disabled={loading}
                      />
                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    </div>
                  </FormGroup>

                  <Button
                    color="primary"
                    block
                    size="lg"
                    disabled={loading}
                    className="auth-button py-3 mt-2 fw-semibold"
                  >
                    {loading ? (
                      <>
                        <Spinner size="sm" className="me-2" /> Creating Account...
                      </>
                    ) : (
                      'Create Account'
                    )}
                  </Button>

                  <div className="text-center mt-4">
                    <span className="text-muted">Already have an account? </span>
                    <a href="/login" className="auth-link fw-medium">
                      Sign in
                    </a>
                  </div>
                </Form>
              </CardBody>
            </Card>

            <div className="text-center mt-4 text-white-50 small">
              © 2026 SocioTech. All rights reserved.
            </div>
          </div>
        </div>
      </Container>

      {/* Inline Styles */}
      <style jsx>{`
        .auth-bg {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          background-size: cover;
        }

        .auth-card {
          border-radius: 20px;
          background: white;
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

export default Register;