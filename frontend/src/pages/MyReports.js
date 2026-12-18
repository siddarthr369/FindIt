
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function MyReports() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reportFilter, setReportFilter] = useState("ALL");
  const navigate = useNavigate();

  // Fetch reports submitted by logged-in user
  const fetchMyReports = () => {
    const token = localStorage.getItem("token");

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
      .catch((error) => console.error("Error fetching reports:", error))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMyReports();
  }, []);

  // Delete report
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this report?"
    );

    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/items/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (data.success) {
        alert("Report deleted successfully!");

        setItems((previousItems) =>
          previousItems.filter((item) => item.id !== id)
        );
      } else {
        alert(data.message || "Failed to delete report");
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong!");
    }
  };

  if (loading) {
    return <h2>Loading your reports...</h2>;
  }

  // Dashboard statistics
  const totalReports = items.length;

  const lostReports = items.filter(
    (item) => item.report_type === "LOST"
  ).length;

  const foundReports = items.filter(
    (item) => item.report_type === "FOUND"
  ).length;
  const filteredItems = items.filter((item) => {
  return (
    reportFilter === "ALL" ||
    item.report_type === reportFilter
  );
});

  return (
    <div className="items-page my-reports-page">

      <h1>My Reports</h1>

      {/* Dashboard statistics */}
      <div className="reports-dashboard">

        <div className="report-stat-card total">
          <h3>Total Reports</h3>
          <h2>{totalReports}</h2>
        </div>

        <div className="report-stat-card lost">
          <h3>Lost Reports</h3>
          <h2>{lostReports}</h2>
        </div>

        <div className="report-stat-card found">
          <h3>Found Reports</h3>
          <h2>{foundReports}</h2>
        </div>

      </div>

      {/* Reports list */}
      {/* Report Filters */}
<div className="filter-buttons">

  <button
    className={reportFilter === "ALL" ? "active" : ""}
    onClick={() => setReportFilter("ALL")}
  >
    All Reports ({totalReports})
  </button>

  <button
    className={reportFilter === "LOST" ? "active" : ""}
    onClick={() => setReportFilter("LOST")}
  >
    Lost ({lostReports})
  </button>

  <button
    className={reportFilter === "FOUND" ? "active" : ""}
    onClick={() => setReportFilter("FOUND")}
  >
    Found ({foundReports})
  </button>

</div>
      {filteredItems.length === 0 ? (
  <p>
    {items.length === 0
      ? "You have not submitted any reports yet."
      : "No reports found in this category."}
  </p>
) : (
        <div className="my-reports-list">

          {filteredItems.map((item) => (
            <div className="item-card" key={item.id}>

              {/* Uploaded image */}
              {item.image_url && (
                <img
                  src={`http://localhost:5000${item.image_url}`}
                  alt={item.item_name}
                  className="item-card-image"
                />
              )}

              {/* Lost / Found badge */}
              <span
                className={`status-badge ${item.report_type?.toLowerCase()}`}
              >
                {item.report_type}
              </span>

              <h2>{item.item_name}</h2>

              <p>
                <strong>Category:</strong> {item.category}
              </p>

              <p>
                <strong>Location:</strong> {item.location}
              </p>

              <p>
                <strong>Status:</strong> {item.status}
              </p>

              {/* Edit button */}
              <button
                onClick={() => navigate(`/edit-report/${item.id}`)}
              >
                Edit
              </button>

              {/* Delete button */}
              <button
                onClick={() => handleDelete(item.id)}
              >
                Delete
              </button>

            </div>
          ))}

        </div>
      )}

    </div>
  );
}

export default MyReports;
