
import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

function Items() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState(
    searchParams.get("search") || ""
  );

  const [filter, setFilter] = useState(
    searchParams.get("filter") || "ALL"
  );

  useEffect(() => {
    fetch("http://localhost:5000/api/items")
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          setItems(data.items);
        }
      })
      .catch((error) => {
        console.error("Error fetching items:", error);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setFilter(searchParams.get("filter") || "ALL");
  }, [searchParams]);

  if (loading) {
    return <h2>Loading items...</h2>;
  }

  const filteredItems = items.filter((item) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (item.item_name || "").toLowerCase().includes(searchText) ||
      (item.category || "").toLowerCase().includes(searchText) ||
      (item.location || "").toLowerCase().includes(searchText);

    const matchesFilter =
      filter === "ALL" || item.report_type === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="items-page">
      <h1>Lost & Found Items</h1>

      <input
        type="text"
        placeholder="Search by item, category or location..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="filter-buttons">
  <button
    className={filter === "ALL" ? "active" : ""}
    onClick={() => setFilter("ALL")}
  >
    All Items
  </button>

  <button
    className={filter === "LOST" ? "active" : ""}
    onClick={() => setFilter("LOST")}
  >
    Lost Items
  </button>

  <button
    className={filter === "FOUND" ? "active" : ""}
    onClick={() => setFilter("FOUND")}
  >
    Found Items
  </button>
</div>
      {filteredItems.length === 0 ? (
        <p>No matching items found.</p>
      ) : (
        <div className="items-list">
          {filteredItems.map((item) => (
            <Link
              to={`/items/${item.id}`}
              className="item-card"
              key={item.id}
            >
              {item.image_url && (
                <img
  src={`http://localhost:5000${item.image_url}`}
  alt={item.item_name}
  className="item-card-image"
/>
              )}

              <span className={`status-badge ${item.report_type?.toLowerCase()}`}>
  {item.report_type}
</span>

<h2>{item.item_name}</h2>
              <p><strong>Type:</strong> {item.report_type}</p>
              <p><strong>Category:</strong> {item.category}</p>
              <p><strong>Description:</strong> {item.description}</p>
              <p><strong>Location:</strong> {item.location}</p>
              <p><strong>Reported by:</strong> {item.reported_by}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default Items;
