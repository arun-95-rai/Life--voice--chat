import React, { useEffect, useState } from "react";
import "./GiphyStore.css";

const WORKER_URL = "https://rapid-sea-ee3a.arunrai9386.workers.dev";

const categories = ["Trending", "Love", "Funny", "Sad", "Birthday"];

export default function GiphyStore({ onSelect, onClose }) {
  const [gifs, setGifs] = useState([]);
  const [search, setSearch] = useState("");
  const [active, setActive] = useState("Trending");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadGifs = async (term = "") => {
    setLoading(true);
    setError("");

    try {
      const url = term
        ? `${WORKER_URL}/?q=${encodeURIComponent(term)}`
        : WORKER_URL;

      const response = await fetch(url);
      if (!response.ok) throw new Error("GIF load nahi hue");

      const result = await response.json();
      setGifs(Array.isArray(result.data) ? result.data : []);

      if (!Array.isArray(result.data)) {
        throw new Error("Worker se GIF data nahi mila");
      }
    } catch (err) {
      setError(err.message || "GIF load nahi ho rahe");
      setGifs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGifs("");
  }, []);

  const chooseCategory = (category) => {
    setActive(category);
    setSearch("");
    loadGifs(category === "Trending" ? "" : category.toLowerCase());
  };

  const submitSearch = (event) => {
    event.preventDefault();
    const term = search.trim();
    if (!term) return;
    setActive("");
    loadGifs(term);
  };

  return (
    <div className="giphy-store">
      <div className="giphy-store-header">
        <strong>GIF Store</strong>
        <button type="button" onClick={onClose}>✕</button>
      </div>

      <form className="giphy-store-search" onSubmit={submitSearch}>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search GIFs..."
        />
        <button type="submit">Search</button>
      </form>

      <div className="giphy-store-categories">
        {categories.map((category) => (
          <button
            type="button"
            key={category}
            className={active === category ? "active" : ""}
            onClick={() => chooseCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {loading && <p className="giphy-store-status">Loading GIFs...</p>}
      {error && <p className="giphy-store-status">{error}</p>}

      <div className="giphy-store-grid">
        {gifs.map((gif) => {
          const imageUrl =
            gif.images?.fixed_height?.url ||
            gif.images?.downsized?.url ||
            gif.images?.original?.url;

          if (!imageUrl) return null;

          return (
            <button
              type="button"
              className="giphy-store-item"
              key={gif.id}
              onClick={() => onSelect(imageUrl)}
            >
              <img src={imageUrl} alt={gif.title || "GIF"} loading="lazy" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
