import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./Navbar.css";

const Navbar = ({ isLoggedIn, onLogout, onLoginClick, currentUser }) => {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo" onClick={closeMobileMenu}>
          <img
            src="logo_combi.png"
            alt="Hackathon Logo"
            className="navbar-logo-img"
          />
          <div className="logo-content">
            <h2>AI-driven 6G Use Cases - Hackathon 2027</h2>
          </div>
        </Link>

        <div className={`navbar-menu ${isMobileMenuOpen ? "active" : ""}`}>
          <Link
            to="/announcements"
            className={`nav-link ${
              location.pathname === "/announcements" ? "active" : ""
            }`}
            onClick={closeMobileMenu}
          >
            Announcements
          </Link>
          <Link
            to="/selected-teams"
            className={`nav-link ${
              location.pathname === "/selected-teams" ? "active" : ""
            }`}
            onClick={closeMobileMenu}
          >
            Selected Teams
          </Link>
          {isLoggedIn && (
            <Link
              to="/submit-proposal"
              className={`nav-link ${
                location.pathname === "/submit-proposal" ? "active" : ""
              }`}
              onClick={closeMobileMenu}
            >
              Submit Proposal
            </Link>
          )}

          <div className="nav-auth">
            {isLoggedIn ? (
              <>
                <span className="user-name">
                  {currentUser}
                </span>
                <button
                  onClick={() => {
                    onLogout();
                    closeMobileMenu();
                  }}
                  className="btn btn-logout"
                >
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  onLoginClick();
                  closeMobileMenu();
                }}
                className="btn btn-login"
              >
                <span>Login</span>
              </button>
            )}
          </div>
        </div>

        <div
          className={`navbar-mobile-toggle ${isMobileMenuOpen ? "active" : ""}`}
          onClick={toggleMobileMenu}
        >
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
