import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";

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
    <form onSubmit={onSubmit} className="w-full max-w-xl">
      <label htmlFor="site-search" className="sr-only">
        Search parts, brands, models, or years
      </label>
      <div className="relative flex items-center">
        <Search className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
        <input
          id="site-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by part name, brand, model, or year..."
          className="w-full bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 border border-slate-300 dark:border-slate-700 rounded-xl pl-11 pr-28 py-3 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
        />
        <button
          type="submit"
          className="absolute right-1.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg px-4 py-2 transition-colors"
        >
          Search
        </button>
      </div>
    </form>
  );
};

export default Searchbar;
