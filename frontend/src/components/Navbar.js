
import React from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const isLoggedIn = !!localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="navbar">

      <div className="logo">
        <Link to="/" className="college-brand">
          <img
            src="/college-logo.png"
            alt="Global Academy of Technology"
            className="college-logo"
          />
        </Link>

        <Link to="/" className="findit-brand">
          Find<span>It</span>
        </Link>
      </div>

      <div className="nav-links">

        <NavLink to="/" end>
          Home
        </NavLink>

        <NavLink to="/items">
          Browse Items
        </NavLink>

        <Link to="/#how">
          How It Works
        </Link>

        {isLoggedIn && (
          <>
            <NavLink to="/report">
              Report Item
            </NavLink>

            <NavLink to="/my-reports">
              My Reports
            </NavLink>

            <NavLink to="/profile">
              My Profile
            </NavLink>
          </>
        )}

      </div>

      <div className="nav-buttons">
        {isLoggedIn ? (
          <button onClick={handleLogout}>
            Logout
          </button>
        ) : (
          <>
            <button onClick={() => navigate("/login")}>
              Login
            </button>

            <button onClick={() => navigate("/register")}>
              Sign Up
            </button>
          </>
        )}
      </div>

    </nav>
  );
}

export default Navbar;
