import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiSearch } from "react-icons/fi";

// Site-wide search bar: on submit, navigate to /brands/:brandName
const Searchbar = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const onSubmit = (e) => {
    e.preventDefault();
    const searchTerm = query.trim();
    if (!searchTerm) return;

    const params = new URLSearchParams({ q: searchTerm });
    navigate(`/parts?${params.toString()}`);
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
          placeholder="Search parts, brands, models, or years"
          className="w-full glass-input rounded-full px-4 py-2 pr-11"
        />
        <button
          type="submit"
          className="absolute right-1 top-1/2 -translate-y-1/2 liquid-button rounded-full p-2.5 shadow"
          aria-label="Submit search"
        >
          <FiSearch />
        </button>
      </div>
    </form>
  );
};

export default Searchbar;
