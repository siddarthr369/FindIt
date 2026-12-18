
import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function Profile() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [items, setItems] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token || !user) {
      navigate("/login");
      return;
    }

    fetch("http://localhost:5000/api/items/my-reports", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          setItems(data.items);
        }
      })
      .catch((error) => console.error(error));
  }, [navigate]);

  if (!user) return null;

  const lostReports = items.filter(
    (item) => item.report_type === "LOST"
  ).length;

  const foundReports = items.filter(
    (item) => item.report_type === "FOUND"
  ).length;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="profile-page">

      <div className="profile-card">

        <div className="profile-avatar">
          {user.full_name?.charAt(0).toUpperCase()}
        </div>

        <h1>{user.full_name}</h1>
        <p>{user.email}</p>

        <div className="profile-info">
          <p><strong>User ID:</strong> {user.id}</p>
          <p><strong>Account:</strong> FindIt Member</p>
        </div>

        <h2>My Activity</h2>

        <div className="profile-stats">
          <div>
            <h3>{items.length}</h3>
            <p>Total Reports</p>
          </div>

          <div>
            <h3>{lostReports}</h3>
            <p>Lost Reports</p>
          </div>

          <div>
            <h3>{foundReports}</h3>
            <p>Found Reports</p>
          </div>
        </div>

        <Link to="/my-reports" className="profile-link">
          View My Reports
        </Link>

        <button onClick={handleLogout} className="profile-logout">
          Logout
        </button>

      </div>
    </div>
  );
}

export default Profile;
