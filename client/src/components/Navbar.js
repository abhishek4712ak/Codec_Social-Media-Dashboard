import React, { Component } from 'react';
import {
  Collapse,
  Navbar,
  NavbarToggler,
  NavbarBrand,
  Nav,
  NavItem,
  NavLink,
  Container,
} from 'reactstrap';
import NotificationBell from './NotificationBell';
import { Home, User, MessageCircle, Users, LogOut, LogIn, UserPlus } from 'lucide-react';

class AppNavbar extends Component {
  state = {
    isOpen: false,
    isLoggedIn: !!localStorage.getItem('token'),
  };

  toggle = () => {
    this.setState({ isOpen: !this.state.isOpen });
  };

  componentDidMount() {
    this.setState({ isLoggedIn: !!localStorage.getItem('token') });
    window.addEventListener('storage', this.handleStorageChange);
  }

  componentWillUnmount() {
    window.removeEventListener('storage', this.handleStorageChange);
  }

  handleStorageChange = (event) => {
    if (event.key === 'token') {
      this.setState({ isLoggedIn: !!localStorage.getItem('token') });
    }
  };

  handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.setState({ isLoggedIn: false, isOpen: false });
    window.location.href = '/login';
  };

  render() {
    const { isLoggedIn, isOpen } = this.state;

    return (
      <Navbar expand="md" fixed="top" className="modern-navbar">
        <Container className="d-flex align-items-center">
          {/* Brand */}
          <NavbarBrand href="/" className="navbar-brand-modern me-4">
            <span className="brand-text">
              Socio<span className="brand-highlight">Tech</span>
            </span>
          </NavbarBrand>

          <NavbarToggler onClick={this.toggle} />

          <Collapse isOpen={isOpen} navbar className="flex-grow-1">
            <Nav className="ms-auto align-items-center nav-modern" navbar>
              {!isLoggedIn ? (
                <>
                  <NavItem>
                    <NavLink href="/login" className="nav-link-modern" onClick={this.toggle}>
                      <LogIn size={17} className="me-1" />
                      Login
                    </NavLink>
                  </NavItem>
                  <NavItem>
                    <NavLink href="/register" className="nav-link-modern register-btn" onClick={this.toggle}>
                      <UserPlus size={17} className="me-1" />
                      Register
                    </NavLink>
                  </NavItem>
                </>
              ) : (
                <>
                  <NavItem>
                    <NavLink href="/home" className="nav-link-modern" onClick={this.toggle}>
                      <Home size={17} className="me-1" />
                      Home
                    </NavLink>
                  </NavItem>

                  <NavItem>
                    <NavLink href="/profile" className="nav-link-modern" onClick={this.toggle}>
                      <User size={17} className="me-1" />
                      Profile
                    </NavLink>
                  </NavItem>

                  <NavItem>
                    <NavLink href="/messages" className="nav-link-modern" onClick={this.toggle}>
                      <MessageCircle size={17} className="me-1" />
                      Messages
                    </NavLink>
                  </NavItem>

                  <NavItem>
                    <NavLink href="/all-users" className="nav-link-modern" onClick={this.toggle}>
                      <Users size={17} className="me-1" />
                      Discover
                    </NavLink>
                  </NavItem>

                  <NavItem className="me-2">
                    <NotificationBell />
                  </NavItem>

                  <NavItem>
                    <NavLink
                      href="#"
                      className="nav-link-modern logout-btn"
                      onClick={(e) => {
                        e.preventDefault();
                        this.handleLogout();
                      }}
                    >
                      <LogOut size={17} className="me-1" />
                      Logout
                    </NavLink>
                  </NavItem>
                </>
              )}
            </Nav>
          </Collapse>
        </Container>

        <style jsx>{`
          .modern-navbar {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.12);
            padding: 0.4rem 0;           /* Reduced height */
            min-height: 58px;            /* Compact navbar */
            z-index: 1050;
          }

          .navbar-brand-modern {
            font-size: 1.45rem;
            font-weight: 800;
            color: white !important;
            display: flex;
            align-items: center;
            padding: 0;
          }

          .brand-text {
            letter-spacing: -0.8px;
          }

          .brand-highlight {
            color: #f5ba09;
            font-weight: 900;
          }

          .nav-modern {
            gap: 4px;
          }

          .nav-link-modern {
            color: white !important;
            font-weight: 600;
            padding: 6px 14px !important;
            border-radius: 8px;
            transition: all 0.25s ease;
            display: flex;
            align-items: center;
            font-size: 0.95rem;
          }

          .nav-link-modern:hover {
            background: rgba(255, 255, 255, 0.2);
            transform: translateY(-1px);
          }

          .register-btn {
            background: rgba(255, 255, 255, 0.18);
            border: 1.5px solid rgba(255, 255, 255, 0.4);
          }

          .register-btn:hover {
            background: white;
            color: #667eea !important;
          }

          .logout-btn:hover {
            background: #e74c3c !important;
          }

          /* Mobile */
          @media (max-width: 768px) {
            .modern-navbar {
              padding: 0.45rem 0;
            }
            .nav-modern {
              background: rgba(0, 0, 0, 0.75);
              backdrop-filter: blur(12px);
              border-radius: 12px;
              margin-top: 8px;
              padding: 8px;
            }
          }
        `}</style>
      </Navbar>
    );
  }
}

export default AppNavbar;