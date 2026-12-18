
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function SearchBar() {
  const [activeTab, setActiveTab] = useState("All Items");
  const [search, setSearch] = useState("");

  const navigate = useNavigate();

  const tabs = ["All Items", "Lost Items", "Found Items"];

  const handleSearch = () => {
    const filter =
      activeTab === "Lost Items"
        ? "LOST"
        : activeTab === "Found Items"
        ? "FOUND"
        : "ALL";

    navigate(
      `/items?search=${encodeURIComponent(search)}&filter=${filter}`
    );
  };

  return (
    <section className="search-section" id="items">
      <h2>Find What You're Looking For</h2>

      <p>
        Search for lost and found items around your campus.
      </p>

      <div className="search-box">
        <input
          type="text"
          placeholder="Search for an item..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearch();
          }}
        />

        <button onClick={handleSearch}>
          Search
        </button>
      </div>

      <div className="filter-buttons">
        {tabs.map((tab) => (
          <button
            key={tab}
            className={activeTab === tab ? "active" : ""}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <p className="selected-filter">
        Currently viewing: {activeTab}
        {search && ` | Search: ${search}`}
      </p>
    </section>
  );
}

export default SearchBar;
