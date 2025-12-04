import { useEffect, useState } from "react";
import API from "../services/api";

export default function AdPopup() {
  const [ad, setAd] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // only show once per session
    const seen = sessionStorage.getItem("ad_seen");
    if (seen) return;

    let mounted = true;
    const timer = setTimeout(async () => {
      try {
        const res = await API.get("/ads");
        const list = res.data?.ads || [];
        if (!list || list.length === 0) return;
        // pick the first active ad (already sorted by createdAt desc in backend)
        const latest = list[0];
        if (mounted && latest && latest.isActive) {
          setAd(latest);
          setOpen(true);
          sessionStorage.setItem("ad_seen", latest._id || "1");
        }
      } catch (err) {
        // ignore
        console.error('AdPopup error', err);
      }
    }, 1000);

    return () => {
      mounted = false;
      clearTimeout(timer);
    };
  }, []);

  if (!open || !ad) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="bg-white rounded-lg shadow-xl max-w-md md:max-w-lg w-full mx-4 md:mx-0 overflow-hidden">
        <div className="flex justify-end p-2">
          <button
            onClick={() => setOpen(false)}
            className="text-gray-700 hover:text-gray-900 px-3 py-1"
            aria-label="Close ad"
          >
            ✕
          </button>
        </div>
        <div className="p-4 md:p-6">
          <a href={ad.link || "#"} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>
            <img src={ad.imageUrl} alt={ad.title || "Advertisement"} className="w-full h-auto rounded" />
          </a>
          {ad.title && <h3 className="mt-3 text-lg font-semibold">{ad.title}</h3>}
        </div>
      </div>
    </div>
  );
}
