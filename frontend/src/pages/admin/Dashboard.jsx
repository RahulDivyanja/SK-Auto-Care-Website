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

const Stat = ({ label, value }) => (
  <div className="bg-gray-800/60 rounded-lg p-4">
    <div className="text-sm text-gray-300">{label}</div>
    <div className="text-2xl font-semibold text-white">{value}</div>
  </div>
);

const ProductRow = ({ p, onDelete }) => (
  <tr className="border-t border-gray-700">
    <td className="p-2">{p.name}</td>
    <td className="p-2">${p.price?.toFixed?.(2) ?? p.price}</td>
    <td className="p-2">{p.stock ?? 0}</td>
    <td className="p-2">{p.brand?.name || "-"}</td>
    <td className="p-2">{p.category?.name || "-"}</td>
    <td className="p-2 text-right">
      <button
        onClick={() => onDelete(p._id)}
        className="px-3 py-1 text-sm rounded bg-red-600 hover:bg-red-700 text-white"
      >
        Delete
      </button>
    </td>
  </tr>
);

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
  const [pCategory, setPCategory] = useState("");
  const [pModel, setPModel] = useState("");

  const [pDesc, setPDesc] = useState("");
  const [images, setImages] = useState([]);

  // meta
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);

  // orders
  const [orders, setOrders] = useState([]);
  const [oLoading, setOLoading] = useState(false);
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  // stats
  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0),
    [orders]
  );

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

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!pName || !pPrice) return;

    const payload = {
      name: pName,
      price: Number(pPrice),
      stock: Number(pStock || 0),
      brand: pBrand || undefined,
      model: pModel || undefined,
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
      setPCategory("");
      setImages([]);
      setPDesc("");
      await loadProducts();
    } catch (e) {
      console.error(e);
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

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Stat label="Products" value={products.length} />
          <Stat label="Orders" value={orders.length} />
          <Stat label="Revenue (total)" value={`$${totalRevenue.toFixed(2)}`} />
          <Stat
            label="Paid orders"
            value={
              orders.filter(
                (o) => String(o.paymentStatus).toLowerCase() === "paid"
              ).length
            }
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
                  {orders.map((o) => (
                    <OrderRow
                      key={o._id}
                      o={o}
                      onMarkPaid={markPaid}
                      onStatus={updateStatus}
                    />
                  ))}
                </tbody>
              </table>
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
            {/* This should be convert to cloudianary image uploader */}
            {/* <input
              value={pImages}
              onChange={(e) => setPImages(e.target.value)}
              placeholder="Image URLs (comma separated)"
              className="bg-gray-900 border border-gray-700 rounded px-3 py-2 md:col-span-2"
            /> */}
            <input
              value={pModel}
              onChange={(e) => setPModel(e.target.value)}
              placeholder="Model"
              className="bg-gray-900 border border-gray-700 rounded px-3 py-2"
            />
            <input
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
                    <th className="p-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <ProductRow
                      key={p._id}
                      p={p}
                      onDelete={handleDeleteProduct}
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
