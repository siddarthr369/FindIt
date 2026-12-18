
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

function EditReport() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    item_name: "",
    category: "",
    description: "",
    location: "",
    event_date: "",
    contact_phone: ""
  });

  const [loading, setLoading] = useState(true);

  // Fetch existing report
  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch("http://localhost:5000/api/items/my-reports", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then((response) => response.json())
      .then((data) => {
        const item = data.items?.find(
          (report) => String(report.id) === String(id)
        );

        if (item) {
          setFormData({
            item_name: item.item_name || "",
            category: item.category || "",
            description: item.description || "",
            location: item.location || "",
            event_date: item.event_date
              ? new Date(item.event_date).toISOString().split("T")[0]
              : "",
            contact_phone: item.contact_phone || ""
          });
        } else {
          alert("Report not found");
          navigate("/my-reports");
        }
      })
      .catch((error) => {
        console.error(error);
        alert("Unable to load report.");
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Update report
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/items/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(formData)
        }
      );

      const data = await response.json();

      if (data.success) {
        alert("Report updated successfully!");
        navigate("/my-reports");
      } else {
        alert(data.message || "Update failed");
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong!");
    }
  };

  if (loading) {
    return <h2>Loading report...</h2>;
  }

  return (
    <div className="edit-report-page">

      <div className="edit-report-container">

        <h1>Edit Report</h1>

        <p className="edit-subtitle">
          Update the information about your lost or found item.
        </p>

        <form className="edit-report-form" onSubmit={handleSubmit}>

          <div className="form-group">
            <label>Item Name</label>
            <input
              name="item_name"
              placeholder="Enter item name"
              value={formData.item_name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Category</label>
            <input
              name="category"
              placeholder="Enter category"
              value={formData.category}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              placeholder="Describe the item..."
              value={formData.description}
              onChange={handleChange}
              rows="4"
            />
          </div>

          <div className="form-group">
            <label>Location</label>
            <input
              name="location"
              placeholder="Enter location"
              value={formData.location}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Event Date</label>
            <input
              type="date"
              name="event_date"
              value={formData.event_date}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Contact Phone</label>
            <input
              type="tel"
              name="contact_phone"
              placeholder="Enter contact number"
              value={formData.contact_phone}
              onChange={handleChange}
            />
          </div>

          <div className="edit-form-buttons">
            <button type="submit" className="save-button">
              Save Changes
            </button>

            <button
              type="button"
              className="cancel-button"
              onClick={() => navigate("/my-reports")}
            >
              Cancel
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default EditReport;
