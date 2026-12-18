
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

function ItemDetails() {
  const { id } = useParams();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchItemDetails = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/items"
        );

        if (!response.ok) {
          throw new Error("Unable to fetch item details.");
        }

        const data = await response.json();

        const selectedItem = data.items?.find(
          (item) => String(item.id) === String(id)
        );

        setItem(selectedItem || null);

      } catch (error) {
        console.error("Error fetching item:", error);
        setError("Unable to load item details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchItemDetails();
  }, [id]);

  if (loading) return <h2>Loading item details...</h2>;

  if (error) return <h2>{error}</h2>;

  if (!item) {
    return (
      <div className="item-details">
        <h2>Item not found.</h2>
        <Link to="/items">Back to Items</Link>
      </div>
    );
  }

  // Prepare WhatsApp number
  const whatsappNumber = (item.contact_phone || "").replace(/\D/g, "");

  const whatsappMessage = encodeURIComponent(
    `Hello, I saw your ${item.report_type} item report for "${item.item_name}" on FindIt. I would like to contact you about it.`
  );

  return (
    <div className="item-details">

      <h1>{item.item_name}</h1>

      <span className={`status-badge ${item.report_type?.toLowerCase()}`}>
        {item.report_type}
      </span>

      {item.image_url && (
        <img
          src={`http://localhost:5000${item.image_url}`}
          alt={item.item_name}
          style={{
            width: "100%",
            maxWidth: "450px",
            height: "300px",
            objectFit: "contain",
            borderRadius: "12px",
            marginBottom: "20px"
          }}
        />
      )}

      <div className="item-info-grid">

        <p><strong>Type:</strong> {item.report_type}</p>

        <p><strong>Category:</strong> {item.category}</p>

        <p><strong>Description:</strong> {item.description || "Not provided"}</p>

        <p><strong>Location:</strong> {item.location}</p>

        <p>
          <strong>Date:</strong>{" "}
          {item.event_date
            ? new Date(item.event_date).toLocaleDateString("en-IN")
            : "Not provided"}
        </p>

        <p><strong>Reported by:</strong> {item.reported_by}</p>

        <p><strong>Contact:</strong> {item.contact_phone || "Not provided"}</p>

        <p><strong>Status:</strong> {item.status}</p>

      </div>

      {/* Contact Owner */}
      {item.contact_phone && (
        <div className="contact-owner-section">

          <h2>Contact the Reporter</h2>

          <p>Get in touch regarding this reported item.</p>

          <div className="contact-buttons">

            <a
              href={`tel:${item.contact_phone}`}
              className="call-owner-button"
            >
              Call Owner
            </a>

            <a
              href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="whatsapp-owner-button"
            >
              WhatsApp Owner
            </a>

          </div>

        </div>
      )}

      <Link to="/items">← Back to Items</Link>

    </div>
  );
}

export default ItemDetails;
