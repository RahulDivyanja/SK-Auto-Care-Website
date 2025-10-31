import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiSearch } from "react-icons/fi";

// Site-wide search bar: on submit, navigate to /brands/:brandName
const Searchbar = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const onSubmit = (e) => {
    e.preventDefault();
    const brand = query.trim();
    if (!brand) return;
    navigate(`/brands/${encodeURIComponent(brand.toLowerCase())}`);
  };

  return (
    <form onSubmit={onSubmit} className="w-full max-w-md">
      <label htmlFor="site-search" className="sr-only">
        Search
      </label>
      <div className="relative">
        <input
          id="site-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search brand (e.g., Toyota, BMW)"
          className="w-full bg-gradient-to-r from-gray-700 to-gray-800 text-white placeholder-gray-400 rounded-full px-4 py-1.5 focus:outline-none focus:ring-2 focus:ring-red-600 pr-11"
        />
        <button
          type="submit"
          className="absolute right-1 top-1/2 -translate-y-1/2 bg-red-600 hover:bg-red-700 text-white rounded-full p-2.5 shadow"
          aria-label="Submit search"
        >
          <FiSearch />
        </button>
      </div>
    </form>
  );
};

export default Searchbar;
