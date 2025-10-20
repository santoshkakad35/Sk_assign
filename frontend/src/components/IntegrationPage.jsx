import React, { useEffect, useState } from "react";
import { fetchNotionItems } from "../api/api";
import { useUser } from "../UserContext";
import "./IntegrationPage.css";

const IntegrationPage = () => {
  const [items, setItems] = useState([]);
  const { user } = useUser(); // Get user from UserContext

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await fetchNotionItems();
        setItems(data);
      } catch (error) {
        console.error("Error fetching Notion items:", error);
      }
    };
    loadData();
  }, []);

  return (
    <div className="container">
      <header className="header">
        <h1>Notion Dashboard</h1>
        <p>
          User: <span className="highlight">{user?.username || 'User'}</span> | Category:{" "}
          <span className="highlight">{user?.category || 'Other'}</span>
        </p>
      </header>

      <main className="card-grid">
        {items.length > 0 ? (
          items.map((item) => (
            <div key={item.id} className="card">
              <h2>{item.name}</h2>
              <p className="type">{item.type}</p>
              {item.url && (
                <a href={item.url} target="_blank" rel="noopener noreferrer" className="notion-link">
                  Open in Notion
                </a>
              )}
              <p className="date">
                Created:{" "}
                {item.created_time
                  ? new Date(item.created_time).toLocaleDateString()
                  : "N/A"}
              </p>
            </div>
          ))
        ) : (
          <div className="empty-state">
            <h3>No Notion items found</h3>
            <p>Connect your Notion account to see your pages and databases here.</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default IntegrationPage;