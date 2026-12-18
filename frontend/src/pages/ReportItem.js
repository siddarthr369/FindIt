
import React, { useState } from "react";

function ReportItem() {
  const [form, setForm] = useState({
    item_name: "",
    category: "",
    description: "",
    report_type: "LOST",
    location: "",
    event_date: "",
    contact_phone: ""
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Handle image upload
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      setMessage("Please select a JPG, PNG or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image size must be below 5 MB.");
      e.target.value = "";
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
    setMessage("");
  };

  // Submit report
  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("Please login before reporting an item.");
      return;
    }

    try {
      setSubmitting(true);
      setMessage("");

      const formData = new FormData();

      Object.keys(form).forEach((key) => {
        formData.append(key, form[key]);
      });

      if (image) {
        formData.append("image", image);
      }

      const response = await fetch(
        "http://localhost:5000/api/items",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setMessage("Report submitted successfully!");

        setForm({
          item_name: "",
          category: "",
          description: "",
          report_type: "LOST",
          location: "",
          event_date: "",
          contact_phone: ""
        });

        setImage(null);
        setPreview("");
      } else {
        setMessage(data.message || "Report submission failed.");
      }

    } catch (error) {
      console.error(error);
      setMessage("Unable to submit report. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="report-page">

      <div className="report-container">

        <h1>Report Lost or Found Item</h1>

        <p className="report-subtitle">
          Help reunite lost belongings with their owners.
        </p>

        <form className="report-form" onSubmit={handleSubmit}>

          <div className="report-form-group">
            <label>Item Name *</label>
            <input
              name="item_name"
              placeholder="Enter item name"
              value={form.item_name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="report-form-group">
            <label>Category *</label>
            <input
              name="category"
              placeholder="Example: Electronics, Books, Bags"
              value={form.category}
              onChange={handleChange}
              required
            />
          </div>

          <div className="report-form-group">
            <label>Report Type *</label>
            <select
              name="report_type"
              value={form.report_type}
              onChange={handleChange}
            >
              <option value="LOST">Lost Item</option>
              <option value="FOUND">Found Item</option>
            </select>
          </div>

          <div className="report-form-group">
            <label>Description</label>
            <textarea
              name="description"
              placeholder="Describe the item..."
              value={form.description}
              onChange={handleChange}
              rows="4"
            />
          </div>

          <div className="report-form-group">
            <label>Location *</label>
            <input
              name="location"
              placeholder="Where was the item lost or found?"
              value={form.location}
              onChange={handleChange}
              required
            />
          </div>

          <div className="report-form-group">
            <label>Event Date</label>
            <input
              type="date"
              name="event_date"
              value={form.event_date}
              onChange={handleChange}
            />
          </div>

          <div className="report-form-group">
            <label>Contact Phone</label>
            <input
              type="tel"
              name="contact_phone"
              placeholder="Enter contact number"
              value={form.contact_phone}
              onChange={handleChange}
            />
          </div>

          <div className="report-form-group">
            <label>Upload Item Image</label>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
            />

            <small>JPG, PNG or WEBP. Maximum size: 5 MB.</small>
          </div>

          {preview && (
            <div className="image-preview">
              <p>Image Preview</p>

              <img
                src={preview}
                alt="Selected item"
              />
            </div>
          )}

          <button
            type="submit"
            className="report-submit-button"
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Submit Report"}
          </button>

        </form>

        {message && (
          <p className="report-message" role="status">
            {message}
          </p>
        )}

      </div>
    </div>
  );
}

export default ReportItem;
