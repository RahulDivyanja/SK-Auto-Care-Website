import React, { useEffect, useMemo, useState, useCallback } from "react";
import API from "../../services/api";
import CloudinaryUploader from "../../components/CloudinaryUploader";

// normalize values we expect to be arrays coming from APIs
const toArray = (v) => {
  if (Array.isArray(v)) return v;
  if (v == null) return [];
  // if API returns an object keyed by id, convert to values
  if (typeof v === "object") return Object.values(v);
  return [];
};

const Stat = ({ label, value, icon, accent = "amber", sub }) => {
  const colors = {
    amber:  "from-amber-500/20 to-amber-600/5  text-amber-400  bg-amber-500/15  ring-amber-500/30",
    blue:   "from-blue-500/20  to-blue-600/5   text-blue-400   bg-blue-500/15   ring-blue-500/30",
    green:  "from-green-500/20 to-green-600/5   text-green-400  bg-green-500/15  ring-green-500/30",
    red:    "from-red-500/20   to-red-600/5     text-red-400    bg-red-500/15    ring-red-500/30",
  };
  const [grad, _text, bg, ring] = (colors[accent] || colors.amber).split(/\s{2,}/);
  return (
    <div className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${grad} border border-white/5 p-5 transition hover:scale-[1.02] hover:shadow-lg`}> 
      {/* decorative circle */}
      <div className={`absolute -top-4 -right-4 h-20 w-20 rounded-full ${bg} blur-2xl opacity-60`} />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-gray-400">{label}</p>
          <p className="mt-1 text-3xl font-bold text-white">{value}</p>
          {sub && <p className="mt-1 text-xs text-gray-400">{sub}</p>}
        </div>
        {icon && (
          <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${bg} ring-1 ${ring} text-lg`}>
            {icon}
          </span>
        )}
      </div>
    </div>
  );
};

const ProductRow = ({ p, onDelete, onUpdate, brands, categories }) => {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: p.name || "",
    price: p.price ?? "",
    stock: p.stock ?? 0,
    brand: p.brand?._id || "",
    category: p.category?._id || "",
    model: p.model || "",
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      await onUpdate(p._id, {
        name: form.name,
        price: Number(form.price),
        stock: Number(form.stock),
        brand: form.brand || undefined,
        category: form.category || undefined,
        model: form.model || undefined,
      });
      setEditing(false);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setForm({
      name: p.name || "",
      price: p.price ?? "",
      stock: p.stock ?? 0,
      brand: p.brand?._id || "",
      category: p.category?._id || "",
      model: p.model || "",
    });
    setEditing(false);
  };

  const inputClass = "bg-gray-900 border border-gray-600 rounded px-2 py-1 w-full text-white text-sm";

  if (!editing) {
    return (
      <tr className="border-t border-gray-700">
        <td className="p-2">{p.name}</td>
        <td className="p-2">${p.price?.toFixed?.(2) ?? p.price}</td>
        <td className="p-2">{p.stock ?? 0}</td>
        <td className="p-2">{p.brand?.name || "-"}</td>
        <td className="p-2">{p.category?.name || "-"}</td>
        <td className="p-2">{p.model || "-"}</td>
        <td className="p-2 text-right space-x-2">
          <button
            onClick={() => setEditing(true)}
            className="px-3 py-1 text-sm rounded bg-amber-600 hover:bg-amber-500 text-white"
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(p._id)}
            className="px-3 py-1 text-sm rounded bg-red-600 hover:bg-red-700 text-white"
          >
            Delete
          </button>
        </td>
      </tr>
    );
  }

  return (
    <tr className="border-t border-gray-700 bg-gray-800/60">
      <td className="p-2">
        <input className={inputClass} value={form.name} onChange={(e) => handleChange("name", e.target.value)} />
      </td>
      <td className="p-2">
        <input className={inputClass} type="number" step="0.01" value={form.price} onChange={(e) => handleChange("price", e.target.value)} />
      </td>
      <td className="p-2">
        <input className={inputClass} type="number" value={form.stock} onChange={(e) => handleChange("stock", e.target.value)} />
      </td>
      <td className="p-2">
        <select className={inputClass} value={form.brand} onChange={(e) => handleChange("brand", e.target.value)}>
          <option value="">—</option>
          {brands.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
        </select>
      </td>
      <td className="p-2">
        <select className={inputClass} value={form.category} onChange={(e) => handleChange("category", e.target.value)}>
          <option value="">—</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
      </td>
      <td className="p-2">
        <input className={inputClass} value={form.model} onChange={(e) => handleChange("model", e.target.value)} />
      </td>
      <td className="p-2 text-right space-x-2 whitespace-nowrap">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-3 py-1 text-sm rounded bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white"
        >
          {saving ? "Saving…" : "Save"}
        </button>
        <button
          onClick={handleCancel}
          className="px-3 py-1 text-sm rounded bg-gray-600 hover:bg-gray-500 text-white"
        >
          Cancel
        </button>
      </td>
    </tr>
  );
};

const OrderRow = ({ o, onMarkPaid, onStatus }) => (
  <tr className="border-t border-gray-700 align-top">
    <td className="p-2 whitespace-nowrap">{o.orderId || o._id}</td>
    <td className="p-2">
      <div className="font-medium">{o.userName}</div>
      <div className="text-gray-400 text-sm">{o.userEmail}</div>
      <div className="text-gray-400 text-sm">{o.mobile}</div>
    </td>
    <td className="p-2">${(o.totalAmount || 0).toFixed(2)}</td>
    <td className="p-2">
      <div>{new Date(o.orderDate).toLocaleString()}</div>
      <div className="text-gray-400 text-sm">{o.address}</div>
    </td>
    <td className="p-2">
      <div className="text-sm">{o.status}</div>
      <div className="text-sm">Payment: {o.paymentStatus}</div>
    </td>
    <td className="p-2 text-right space-x-2 whitespace-nowrap">
      <button
        onClick={() => onStatus(o._id, "Shipped")}
        className="px-3 py-1 text-sm rounded bg-gray-700 hover:bg-gray-600 text-white"
      >
        Mark Shipped
      </button>
      <button
        onClick={() => onMarkPaid(o._id)}
        className="px-3 py-1 text-sm rounded bg-amber-600 hover:bg-amber-500 text-white"
      >
        Mark Paid
      </button>
    </td>
  </tr>
);

export default function Dashboard() {
  // products
  const [products, setProducts] = useState([]);
  const [pLoading, setPLoading] = useState(false);
  const [pName, setPName] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pStock, setPStock] = useState("");
  const [pBrand, setPBrand] = useState("");
  const [pYear,setPYear] = useState("");
  const [pCategory, setPCategory] = useState("");
  const [pModel, setPModel] = useState("");

  const [pDesc, setPDesc] = useState("");
  const [images, setImages] = useState([]);
  // ads (admin)
  const [adTitle, setAdTitle] = useState("");
  const [adLink, setAdLink] = useState("");
  const [adFile, setAdFile] = useState(null);
  const [adActive, setAdActive] = useState(true);
  const [adStart, setAdStart] = useState("");
  const [adEnd, setAdEnd] = useState("");
  const [adLoading, setAdLoading] = useState(false);
  const [adMessage, setAdMessage] = useState("");
  const [adPreview, setAdPreview] = useState(null);

  // meta
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);

  // orders
  const [orders, setOrders] = useState([]);
  const [oLoading, setOLoading] = useState(false);
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [oPage, setOPage] = useState(1);
  const oPerPage = 10;

  // stats
  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0),
    [orders]
  );
  const oPages = Math.max(1, Math.ceil(orders.length / oPerPage));
  const paginatedOrders = orders.slice((oPage - 1) * oPerPage, oPage * oPerPage);

  const loadProducts = async () => {
    setPLoading(true);
    try {
      // use products endpoint with a larger limit
      const { data } = await API.get("/products", {
        params: { page: 1, limit: 100 },
      });
      setProducts(toArray(data?.products ?? data));
    } catch (e) {
      console.error(e);
    } finally {
      setPLoading(false);
    }
  };

  const loadMeta = useCallback(async () => {
    try {
      // Fetch categories and brands directly
      const [catRes, brandRes] = await Promise.allSettled([
        API.get("/categories"),
        API.get("/brands"),
      ]);

      if (catRes.status === "fulfilled") {
        const cats = catRes.value?.data?.categories ?? catRes.value?.data ?? [];
        setCategories(toArray(cats));
      } else {
        setCategories([]);
      }

      if (brandRes.status === "fulfilled") {
        const b = brandRes.value?.data?.brands ?? brandRes.value?.data ?? [];
        setBrands(toArray(b));
      } else {
        const { data } = await API.get("/products", {
          params: { page: 1, limit: 100 },
        });
        const fetched = toArray(data?.products ?? data);

        setProducts((prev) => (prev.length ? prev : fetched));
        const map = new Map();
        fetched.forEach((p) => {
          if (p.brand?._id) map.set(p.brand._id, p.brand);
        });
        setBrands(Array.from(map.values()));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const loadOrders = useCallback(async (query = {}) => {
    setOLoading(true);
    try {
      const { data } = await API.get("/orders", {
        params: { limit: 100, ...query },
      });
      setOrders(toArray(data?.orders ?? data));
    } catch (e) {
      console.error(e);
    } finally {
      setOLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMeta();
    loadOrders();
  }, [loadMeta, loadOrders]);

  // cleanup preview object URL on unmount
  useEffect(() => {
    return () => {
      if (adPreview) URL.revokeObjectURL(adPreview);
    };
  }, [adPreview]);

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!pName || !pPrice) return;

    const payload = {
      name: pName,
      price: Number(pPrice),
      stock: Number(pStock || 0),
      brand: pBrand || undefined,
      model: pModel || undefined,
      year: pYear || undefined,
      category: pCategory || undefined,
      description: pDesc || undefined,
      images: images,
    };
    try {
      await API.post("/product", payload);
      setPName("");
      setPPrice("");
      setPStock("");
      setPBrand("");
      setPModel("");
      setPYear("");
      setPCategory("");
      setImages([]);
      setPDesc("");
      await loadProducts();
    } catch (e) {
      console.error(e);
    }
  };

  const handleUploadAd = async (e) => {
    e.preventDefault();
    if (!adFile) {
      setAdMessage("Please choose an image file for the ad.");
      return;
    }
    // Debug: ensure adFile is a File
    console.log("handleUploadAd - adFile:", adFile, "isFile?", adFile instanceof File);
    setAdLoading(true);
    setAdMessage("");
    try {
      const fd = new FormData();
      // backend expects field name 'adImage'
      fd.append("adImage", adFile);
      fd.append("title", adTitle);
      fd.append("link", adLink);
      fd.append("active", String(adActive));
      if (adStart) fd.append("startDate", adStart);
      if (adEnd) fd.append("endDate", adEnd);
      // prevent any global transformRequest from serializing FormData
      await API.post("/ads", fd, {
        withCredentials: true,
      });
      await API.post("/ads", fd, {
        withCredentials: true,
      });

      setAdMessage("Ad uploaded successfully.");
      // reset form
      setAdTitle("");
      setAdLink("");
      setAdFile(null);
      if (adPreview) {
        URL.revokeObjectURL(adPreview);
        setAdPreview(null);
      }
      setAdActive(true);
      setAdStart("");
      setAdEnd("");
    } catch (err) {
      console.error(err);
      setAdMessage(err.response?.data?.message || "Upload failed");
    } finally {
      setAdLoading(false);
    }
  };

  const handleUpdateProduct = async (id, updates) => {
    if (!id) return;
    try {
      await API.put(`/product/${id}`, updates);
      await loadProducts();
    } catch (e) {
      console.error(e);
      throw e;
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!id) return;
    if (!window.confirm("Delete this product?")) return;
    try {
      await API.delete(`/product/${id}`);
      await loadProducts();
    } catch (e) {
      console.error(e);
    }
  };

  const handleSearchOrders = async (e) => {
    e.preventDefault();
    await loadOrders(q ? { q } : {});
  };

  const markPaid = async (orderId) => {
    try {
      await API.patch(`/orders/${orderId}`, { paymentStatus: "paid" });
      await loadOrders(q ? { q } : {});
    } catch (e) {
      console.error(e);
    }
  };

  const updateStatus = async (orderId, status) => {
    try {
      await API.patch(`/orders/${orderId}`, { status });
      await loadOrders(q ? { q } : {});
    } catch (e) {
      console.error(e);
    }
  };

  // const handleUpload = async (e)=>{
  //   e.preventDefault();
  //   if(!file) return alert("Please select a file to upload.");
  //   const formData = new FormData();
  //   formData.append("image", file);
  //   formData.append("title",title);
  //   formData.append("link",link);
  //   try {
  //     await API.post("/ads", formData, {
  //       headers: {
  //         "Content-Type": "multipart/form-data",
  //       },
  //     });

  //   } catch (e) {
  //     console.error(e);
  //   }
  // }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Stat
            label="Products"
            value={products.length}
            icon="📦"
            accent="blue"
            sub="Total in catalog"
          />
          <Stat
            label="Orders"
            value={orders.length}
            icon="🛒"
            accent="amber"
            sub="All time"
          />
          <Stat
            label="Revenue"
            value={`$${totalRevenue.toFixed(2)}`}
            icon="💰"
            accent="green"
            sub="Gross total"
          />
          <Stat
            label="Paid Orders"
            value={
              orders.filter(
                (o) => String(o.paymentStatus).toLowerCase() === "paid"
              ).length
            }
            icon="✅"
            accent="red"
            sub={`${orders.length ? Math.round(
              (orders.filter((o) => String(o.paymentStatus).toLowerCase() === "paid").length / orders.length) * 100
            ) : 0}% of total`}
          />
        </div>

        {/* Orders */}
        <section className="bg-gray-800/40 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h2 className="font-semibold text-lg">Orders</h2>
            <div className="flex items-center gap-2 w-full md:w-auto">
              {/* Mobile: icon toggle */}
              <button
                type="button"
                onClick={() => setSearchOpen((s) => !s)}
                className="md:hidden bg-gray-700 hover:bg-gray-600 p-2 rounded text-white"
                aria-expanded={searchOpen}
                aria-label="Toggle search"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l3.817 3.817a1 1 0 01-1.414 1.414l-3.817-3.817A6 6 0 012 8z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>

              {/* Mobile collapsible search */}
              {searchOpen && (
                <form
                  onSubmit={(e) => {
                    handleSearchOrders(e);
                    setSearchOpen(false);
                  }}
                  className="md:hidden flex items-center gap-2 w-full"
                >
                  <input
                    autoFocus
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search name/email/mobile/order id"
                    className="flex-1 bg-gray-900 border border-gray-700 rounded px-3 py-2 w-10"
                  />
                  <button className="bg-amber-600 px-3 py-2 rounded text-sm">
                    Go
                  </button>
                </form>
              )}

              {/* Desktop / tablet search */}
              <form
                onSubmit={handleSearchOrders}
                className="hidden md:flex items-center gap-2"
              >
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search by name/email/mobile/order id"
                  className="bg-gray-900 border border-gray-700 rounded px-3 py-2 w-64"
                />
                <button className="bg-gray-700 hover:bg-gray-600 px-3 py-2 rounded">
                  Search
                </button>
                <button
                  type="button"
                  className="bg-gray-700 hover:bg-gray-600 px-3 py-2 rounded"
                  onClick={() => {
                    setQ("");
                    loadOrders();
                  }}
                >
                  Reset
                </button>
              </form>
            </div>
          </div>
          {oLoading ? (
            <p className="text-gray-300">Loading…</p>
          ) : orders.length === 0 ? (
            <p className="text-gray-300">No orders</p>
          ) : (
            <div className="overflow-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-300">
                    <th className="p-2">Order</th>
                    <th className="p-2">Customer</th>
                    <th className="p-2">Amount</th>
                    <th className="p-2">When/Address</th>
                    <th className="p-2">Status</th>
                    <th className="p-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedOrders.map((o) => (
                    <OrderRow
                      key={o._id}
                      o={o}
                      onMarkPaid={markPaid}
                      onStatus={updateStatus}
                    />
                  ))}
                </tbody>
              </table>
              {/* Pagination */}
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-gray-400">
                  Showing {(oPage - 1) * oPerPage + 1}–{Math.min(oPage * oPerPage, orders.length)} of {orders.length}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setOPage((p) => Math.max(1, p - 1))}
                    disabled={oPage <= 1}
                    className="px-3 py-1 rounded bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Prev
                  </button>
                  <span className="text-gray-300">
                    Page {oPage} / {oPages}
                  </span>
                  <button
                    onClick={() => setOPage((p) => Math.min(oPages, p + 1))}
                    disabled={oPage >= oPages}
                    className="px-3 py-1 rounded bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Add product */}
        <section className="bg-gray-800/40 rounded-lg p-4 space-y-3">
          <h2 className="font-semibold text-lg">Add Product</h2>
          <form
            onSubmit={handleAddProduct}
            className="grid grid-cols-1 md:grid-cols-3 gap-3"
          >
            <input
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              placeholder="Name"
              className="bg-gray-900 border border-gray-700 rounded px-3 py-2"
              required
            />
            <input
              type="number"
              value={pPrice}
              onChange={(e) => setPPrice(e.target.value)}
              placeholder="Price"
              className="bg-gray-900 border border-gray-700 rounded px-3 py-2"
              required
            />
            <input
              type="number"
              value={pStock}
              onChange={(e) => setPStock(e.target.value)}
              placeholder="Stock"
              className="bg-gray-900 border border-gray-700 rounded px-3 py-2"
            />
            <select
              value={pBrand}
              onChange={(e) => setPBrand(e.target.value)}
              className="bg-gray-900 border border-gray-700 rounded px-3 py-2"
            >
              <option value="">Select brand</option>
              {brands.map((b) => (
                <option key={b._id} value={b._id}>
                  {b.name}
                </option>
              ))}
            </select>

            <select
              value={pCategory}
              onChange={(e) => setPCategory(e.target.value)}
              className="bg-gray-900 border border-gray-700 rounded px-3 py-2"
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              value={pModel}
              onChange={(e) => setPModel(e.target.value)}
              placeholder="Model"
              className="bg-gray-900 border border-gray-700 rounded px-3 py-2"
            />
            <input
              value={pYear}
              onChange={(e) => setPYear(e.target.value)}
              placeholder="Model Year"
              className="bg-gray-900 border border-gray-700 rounded px-3 py-2"
            />
            <textarea
              value={pDesc}
              onChange={(e) => setPDesc(e.target.value)}
              placeholder="Description"
              className="bg-gray-900 border border-gray-700 rounded px-3 py-2 md:col-span-3"
            />
            <CloudinaryUploader
              images={images}
              onUploadComplete={setImages}
              className="bg-white hover:bg-gray-100 rounded px-3 py-2 md:col-span-2"
            />
            <div className="md:col-span-3">
              <button className="bg-amber-600 hover:bg-amber-500 px-5 py-2 rounded">
                Create
              </button>
            </div>
          </form>
        </section>

        {/* Advertisement upload */}
        <section className="bg-gray-800/40 rounded-lg p-4 space-y-3">
          <h2 className="font-semibold text-lg">Create Advertisement</h2>
          <form
            onSubmit={handleUploadAd}
            className="grid grid-cols-1 md:grid-cols-3 gap-3"
          >
            <input
              value={adTitle}
              onChange={(e) => setAdTitle(e.target.value)}
              placeholder="Ad title"
              className="bg-gray-900 border border-gray-700 rounded px-3 py-2"
            />
            <input
              value={adLink}
              onChange={(e) => setAdLink(e.target.value)}
              placeholder="Target URL (optional)"
              className="bg-gray-900 border border-gray-700 rounded px-3 py-2"
            />
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-300 mr-2">Active</label>
              <input
                type="checkbox"
                checked={adActive}
                onChange={(e) => setAdActive(e.target.checked)}
                className="h-4 w-4"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-1">
                Start date
              </label>
              <input
                type="date"
                value={adStart}
                onChange={(e) => setAdStart(e.target.value)}
                className="bg-gray-900 border border-gray-700 rounded px-3 py-2 w-full"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-1">
                End date
              </label>
              <input
                type="date"
                value={adEnd}
                onChange={(e) => setAdEnd(e.target.value)}
                className="bg-gray-900 border border-gray-700 rounded px-3 py-2 w-full"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-sm text-gray-300 mb-1">Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0] || null;
                  setAdFile(f);
                  if (f) {
                    const url = URL.createObjectURL(f);
                    setAdPreview(url);
                  } else {
                    if (adPreview) {
                      URL.revokeObjectURL(adPreview);
                    }
                    setAdPreview(null);
                  }
                }}
                className="w-full text-sm text-gray-300 file:bg-gray-700 file:border-0 file:rounded file:px-3 file:py-2 file:text-white file:cursor-pointer hover:file:bg-gray-600 bg-gray-900 border border-gray-700 rounded"
              />

              {adPreview && (
                <div className="mt-2">
                  <img
                    src={adPreview}
                    alt="Ad preview"
                    className="max-w-xs max-h-44 object-contain rounded border"
                  />
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        setAdFile(null);
                        URL.revokeObjectURL(adPreview);
                        setAdPreview(null);
                      }}
                      className="mt-2 text-sm text-amber-500"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="md:col-span-3 flex items-center justify-between">
              <div className="text-sm text-gray-300">{adMessage}</div>
              <div>
                <button
                  type="submit"
                  disabled={adLoading}
                  className="bg-amber-600 hover:bg-amber-500 disabled:opacity-60 disabled:cursor-not-allowed text-white px-4 py-2 rounded"
                >
                  {adLoading ? "Uploading…" : "Upload Ad"}
                </button>
              </div>
            </div>
          </form>
        </section>

        {/* Products list */}
        <section className="bg-gray-800/40 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-lg">Products</h2>
            <button
              className="bg-gray-700 hover:bg-gray-600 px-3 py-2 rounded"
              onClick={loadProducts}
              disabled={pLoading}
            >
              {pLoading ? "Loading…" : "Refresh"}
            </button>
          </div>
          {products.length === 0 ? (
            <p className="text-gray-300">No products</p>
          ) : (
            <div className="overflow-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-300">
                    <th className="p-2">Name</th>
                    <th className="p-2">Price</th>
                    <th className="p-2">Stock</th>
                    <th className="p-2">Brand</th>
                    <th className="p-2">Category</th>
                    <th className="p-2">Model</th>
                    <th className="p-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <ProductRow
                      key={p._id}
                      p={p}
                      onDelete={handleDeleteProduct}
                      onUpdate={handleUpdateProduct}
                      brands={brands}
                      categories={categories}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
