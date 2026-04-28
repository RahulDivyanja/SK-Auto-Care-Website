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
    vehicleId: p.vehicle?.vehicleId?._id || p.vehicle?.vehicleId || "",
    submodelId: p.vehicle?.submodelId || "",
    year: p.vehicle?.year ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [vehicleOptions, setVehicleOptions] = useState([]);
  const [submodelOptions, setSubmodelOptions] = useState([]);
  const [yearOptions, setYearOptions] = useState([]);
  const [vehicleLoading, setVehicleLoading] = useState(false);

  useEffect(() => {
    const loadVehicleOptions = async () => {
      if (!form.brand) {
        setVehicleOptions([]);
        setSubmodelOptions([]);
        setYearOptions([]);
        return;
      }

      setVehicleLoading(true);
      try {
        const { data } = await API.get(`/brands/${form.brand}/models`);
        const models = toArray(data);
        setVehicleOptions(models);

        const currentVehicleId = form.vehicleId;
        if (!currentVehicleId || !models.some((item) => item._id === currentVehicleId)) {
          setForm((current) => ({ ...current, vehicleId: "", submodelId: "", year: "" }));
          setSubmodelOptions([]);
          setYearOptions([]);
          return;
        }

        const subRes = await API.get(`/vehicles/${currentVehicleId}/submodels`);
        const subs = toArray(subRes.data);
        setSubmodelOptions(subs);

        if (form.submodelId && subs.some((item) => item._id === form.submodelId)) {
          const yearRes = await API.get(`/vehicles/${currentVehicleId}/submodels/${form.submodelId}/years`);
          setYearOptions(toArray(yearRes.data));
        } else {
          setYearOptions([]);
        }
      } catch (error) {
        console.error(error);
        setVehicleOptions([]);
        setSubmodelOptions([]);
        setYearOptions([]);
      } finally {
        setVehicleLoading(false);
      }
    };

    loadVehicleOptions();
  }, [form.brand, form.vehicleId, form.submodelId]);

  const handleChange = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const handleSave = async () => {
    if (!form.brand || !form.category || !form.vehicleId || !form.submodelId || !form.year) {
      return;
    }

    setSaving(true);
    try {
      await onUpdate(p._id, {
        name: form.name,
        price: Number(form.price),
        stock: Number(form.stock),
        brand: form.brand,
        category: form.category,
        vehicle: form.vehicleId
          ? {
              vehicleId: form.vehicleId,
              submodelId: form.submodelId,
              year: Number(form.year),
            }
          : undefined,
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
      vehicleId: p.vehicle?.vehicleId?._id || p.vehicle?.vehicleId || "",
      submodelId: p.vehicle?.submodelId || "",
      year: p.vehicle?.year ?? "",
    });
    setEditing(false);
  };

  const inputClass = "bg-gray-900 border border-gray-600 rounded px-2 py-1 w-full text-white text-sm";

  if (!editing) {
    return (
      <tr className="border-t border-white/5 transition hover:bg-white/5">
        <td className="p-3 align-top">
          <div className="font-medium text-white">{p.name}</div>
          <div className="mt-1 text-xs text-gray-400 line-clamp-1" title={p.description || ""}>
            {p.description || "No description"}
          </div>
        </td>
        <td className="p-3 align-top text-gray-200">${p.price?.toFixed?.(2) ?? p.price}</td>
        <td className="p-3 align-top text-gray-200">{p.stock ?? 0}</td>
        <td className="p-3 align-top">
          <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-gray-200">
            {p.brand?.name || "-"}
          </span>
        </td>
        <td className="p-3 align-top">
          <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-gray-200">
            {p.category?.name || "-"}
          </span>
        </td>
        <td className="p-3 align-top text-gray-200">
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full border border-gray-700 bg-gray-950/60 px-2.5 py-1 text-xs">{p.vehicle?.vehicleId?.modelName || p.vehicle?.vehicleId?.model || "-"}</span>
            {p.vehicle?.submodelId ? (
              <span className="rounded-full border border-gray-700 bg-gray-950/60 px-2.5 py-1 text-xs">{p.vehicle?.submodelId?.submodelName || p.vehicle?.submodelId}</span>
            ) : null}
            {p.vehicle?.year ? (
              <span className="rounded-full border border-gray-700 bg-gray-950/60 px-2.5 py-1 text-xs">{p.vehicle.year}</span>
            ) : null}
          </div>
        </td>
        <td className="p-3 text-right space-x-2 whitespace-nowrap align-top">
          <button
            onClick={() => setEditing(true)}
            className="rounded-lg bg-amber-600 px-3 py-1.5 text-sm text-white hover:bg-amber-500"
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(p._id)}
            className="rounded-lg bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700"
          >
            Delete
          </button>
        </td>
      </tr>
    );
  }

  return (
    <tr className="border-t border-white/5 bg-gray-800/60">
      <td className="p-2">
        <input className={inputClass} value={form.name} onChange={(e) => handleChange("name", e.target.value)} placeholder="Product name" />
      </td>
      <td className="p-2">
        <input className={inputClass} type="number" step="0.01" value={form.price} onChange={(e) => handleChange("price", e.target.value)} placeholder="0.00" />
      </td>
      <td className="p-2">
        <input className={inputClass} type="number" value={form.stock} onChange={(e) => handleChange("stock", e.target.value)} placeholder="0" />
      </td>
      <td className="p-2">
        <select className={inputClass} value={form.brand} onChange={(e) => handleChange("brand", e.target.value)}>
          <option value="">Select</option>
          {brands.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
        </select>
      </td>
      <td className="p-2">
        <select className={inputClass} value={form.category} onChange={(e) => handleChange("category", e.target.value)}>
          <option value="">Select</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
      </td>
      <td className="p-2">
        <div className="space-y-2 min-w-[220px]">
          <select
            className={inputClass}
            value={form.vehicleId}
            onChange={async (e) => {
              const vehicleId = e.target.value;
              handleChange("vehicleId", vehicleId);
              handleChange("submodelId", "");
              handleChange("year", "");
              if (!vehicleId) {
                setSubmodelOptions([]);
                setYearOptions([]);
                return;
              }
              try {
                const subRes = await API.get(`/vehicles/${vehicleId}/submodels`);
                setSubmodelOptions(toArray(subRes.data));
                setYearOptions([]);
              } catch (error) {
                console.error(error);
                setSubmodelOptions([]);
                setYearOptions([]);
              }
            }}
            disabled={!form.brand || vehicleLoading}
          >
            <option value="">{form.brand ? (vehicleLoading ? "Loading models..." : "Select model") : "Select brand first"}</option>
            {vehicleOptions.map((item) => (
              <option key={item._id} value={item._id}>
                {item.modelName}
              </option>
            ))}
          </select>
          <select
            className={inputClass}
            value={form.submodelId}
            onChange={async (e) => {
              const submodelId = e.target.value;
              handleChange("submodelId", submodelId);
              handleChange("year", "");
              if (!submodelId || !form.vehicleId) {
                setYearOptions([]);
                return;
              }
              try {
                const yearRes = await API.get(`/vehicles/${form.vehicleId}/submodels/${submodelId}/years`);
                setYearOptions(toArray(yearRes.data));
              } catch (error) {
                console.error(error);
                setYearOptions([]);
              }
            }}
            disabled={!form.vehicleId}
          >
            <option value="">{form.vehicleId ? "Select submodel" : "Select model first"}</option>
            {submodelOptions.map((item) => (
              <option key={item._id} value={item._id}>
                {item.submodelName}
              </option>
            ))}
          </select>
          <select
            className={inputClass}
            value={form.year}
            onChange={(e) => handleChange("year", e.target.value)}
            disabled={!form.submodelId}
          >
            <option value="">{form.submodelId ? "Select year" : "Select submodel first"}</option>
            {yearOptions.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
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

const VehicleRow = ({ vehicle, brands, onDelete, onUpdate, onAddSubmodel }) => {
  const [editing, setEditing] = useState(false);
  const [addingSubmodel, setAddingSubmodel] = useState(false);
  const [editingSubmodelId, setEditingSubmodelId] = useState("");
  const [saving, setSaving] = useState(false);
  const [submodelSaving, setSubmodelSaving] = useState(false);
  const [submodelEditSaving, setSubmodelEditSaving] = useState(false);
  const [form, setForm] = useState({
    brand: vehicle.brand?._id || "",
    modelName: vehicle.modelName || "",
  });
  const [submodelForm, setSubmodelForm] = useState({
    submodelName: "",
    years: "",
  });
  const [submodelEditForm, setSubmodelEditForm] = useState({
    submodelName: "",
    years: "",
  });

  useEffect(() => {
    setForm({
      brand: vehicle.brand?._id || "",
      modelName: vehicle.modelName || "",
    });
  }, [vehicle.brand?._id, vehicle.modelName]);

  const updateField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const handleSave = async () => {
    if (!form.brand || !form.modelName.trim()) return;
    setSaving(true);
    try {
      await onUpdate(vehicle._id, {
        brand: form.brand,
        modelName: form.modelName.trim(),
      });
      setEditing(false);
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSubmodel = async () => {
    const submodelName = submodelForm.submodelName.trim();
    if (!submodelName) return;

    const years = submodelForm.years
      .split(/[\s,]+/)
      .map((year) => Number(year.trim()))
      .filter((year) => Number.isInteger(year));

    setSubmodelSaving(true);
    try {
      await onAddSubmodel(vehicle._id, {
        submodelName,
        years,
      });
      setSubmodelForm({ submodelName: "", years: "" });
      setAddingSubmodel(false);
    } catch (error) {
      console.error(error);
    } finally {
      setSubmodelSaving(false);
    }
  };

  const startEditSubmodel = (submodel) => {
    setAddingSubmodel(false);
    setEditing(false);
    setEditingSubmodelId(submodel._id);
    setSubmodelEditForm({
      submodelName: submodel.submodelName || "",
      years: Array.isArray(submodel.years) ? submodel.years.join(", ") : "",
    });
  };

  const handleSaveEditedSubmodel = async () => {
    if (!editingSubmodelId) return;

    const submodelName = submodelEditForm.submodelName.trim();
    const years = submodelEditForm.years
      .split(/[\s,]+/)
      .map((year) => Number(year.trim()))
      .filter((year) => Number.isInteger(year));

    if (!submodelName) return;

    setSubmodelEditSaving(true);
    try {
      await onAddSubmodel(vehicle._id, {
        submodelId: editingSubmodelId,
        submodelName,
        years,
      });
      setEditingSubmodelId("");
      setSubmodelEditForm({ submodelName: "", years: "" });
    } catch (error) {
      console.error(error);
    } finally {
      setSubmodelEditSaving(false);
    }
  };

  return (
    <>
      <tr className="border-t border-white/5 align-top hover:bg-white/5 transition">
        <td className="p-3 whitespace-nowrap text-gray-200">{vehicle.brand?.name || "-"}</td>
        <td className="p-3 whitespace-nowrap font-medium text-white">{vehicle.modelName}</td>
        <td className="p-3">
          {vehicle.submodels?.length ? (
            <div className="space-y-2">
              {vehicle.submodels.map((submodel) => (
                <div key={submodel._id} className="flex flex-wrap items-center gap-2 rounded-2xl border border-gray-700 bg-gray-950/50 px-3 py-2">
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-gray-200">
                      {submodel.submodelName}
                    </span>
                    {submodel.years?.length ? (
                      <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-gray-200">
                        {submodel.years.join(", ")}
                      </span>
                    ) : null}
                  </div>
                  <div className="ml-auto flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEditSubmodel(submodel)}
                      className="rounded-lg bg-gray-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-gray-600"
                    >
                      Edit Years
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <span className="text-gray-400">No submodels yet</span>
          )}
        </td>
        <td className="p-3 text-right whitespace-nowrap align-top">
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setAddingSubmodel(false);
                setEditing((current) => !current);
              }}
              className="rounded-lg bg-amber-600 px-3 py-1.5 text-sm text-white hover:bg-amber-500"
            >
              {editing ? "Close Edit" : "Edit"}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(false);
                setAddingSubmodel((current) => !current);
              }}
              className="rounded-lg bg-gray-700 px-3 py-1.5 text-sm text-white hover:bg-gray-600"
            >
              {addingSubmodel ? "Close Submodel" : "Add Submodel"}
            </button>
            <button
              type="button"
              onClick={() => onDelete(vehicle._id)}
              className="rounded-lg bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700"
            >
              Delete
            </button>
          </div>
        </td>
      </tr>

      {editing && (
        <tr className="border-t border-white/5 bg-gray-900/50">
          <td colSpan={4} className="p-4">
            <div className="grid gap-3 md:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs uppercase tracking-wider text-gray-400">Brand</label>
                <select
                  value={form.brand}
                  onChange={(e) => updateField("brand", e.target.value)}
                  className="w-full rounded-xl border border-gray-700 bg-gray-900 px-3 py-2 text-white outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                >
                  <option value="">Select brand</option>
                  {brands.map((brand) => (
                    <option key={brand._id} value={brand._id}>
                      {brand.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase tracking-wider text-gray-400">Model name</label>
                <input
                  value={form.modelName}
                  onChange={(e) => updateField("modelName", e.target.value)}
                  className="w-full rounded-xl border border-gray-700 bg-gray-900 px-3 py-2 text-white outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                />
              </div>
              <div className="flex items-end gap-2">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="rounded-xl bg-green-600 px-4 py-2.5 font-medium text-white hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving…" : "Save Vehicle"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded-xl bg-gray-700 px-4 py-2.5 font-medium text-white hover:bg-gray-600"
                >
                  Cancel
                </button>
              </div>
            </div>
          </td>
        </tr>
      )}

      {addingSubmodel && (
        <tr className="border-t border-white/5 bg-gray-900/50">
          <td colSpan={4} className="p-4">
            <div className="grid gap-3 md:grid-cols-[1.1fr_1fr_auto]">
              <div>
                <label className="mb-1 block text-xs uppercase tracking-wider text-gray-400">Submodel name</label>
                <input
                  value={submodelForm.submodelName}
                  onChange={(e) => setSubmodelForm((current) => ({ ...current, submodelName: e.target.value }))}
                  placeholder="Example: Double Cabin"
                  className="w-full rounded-xl border border-gray-700 bg-gray-900 px-3 py-2 text-white outline-none placeholder:text-gray-500 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase tracking-wider text-gray-400">Years</label>
                <input
                  value={submodelForm.years}
                  onChange={(e) => setSubmodelForm((current) => ({ ...current, years: e.target.value }))}
                  placeholder="2020, 2021, 2022"
                  className="w-full rounded-xl border border-gray-700 bg-gray-900 px-3 py-2 text-white outline-none placeholder:text-gray-500 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                />
              </div>
              <div className="flex items-end gap-2">
                <button
                  type="button"
                  onClick={handleSaveSubmodel}
                  disabled={submodelSaving}
                  className="rounded-xl bg-amber-600 px-4 py-2.5 font-medium text-white hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submodelSaving ? "Saving…" : "Save Submodel"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAddingSubmodel(false);
                    setSubmodelForm({ submodelName: "", years: "" });
                  }}
                  className="rounded-xl bg-gray-700 px-4 py-2.5 font-medium text-white hover:bg-gray-600"
                >
                  Cancel
                </button>
              </div>
            </div>
          </td>
        </tr>
      )}

      {editingSubmodelId && (
        <tr className="border-t border-white/5 bg-gray-900/50">
          <td colSpan={4} className="p-4">
            <div className="grid gap-3 md:grid-cols-[1.1fr_1fr_auto]">
              <div>
                <label className="mb-1 block text-xs uppercase tracking-wider text-gray-400">Submodel name</label>
                <input
                  value={submodelEditForm.submodelName}
                  onChange={(e) => setSubmodelEditForm((current) => ({ ...current, submodelName: e.target.value }))}
                  className="w-full rounded-xl border border-gray-700 bg-gray-900 px-3 py-2 text-white outline-none placeholder:text-gray-500 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase tracking-wider text-gray-400">Years</label>
                <input
                  value={submodelEditForm.years}
                  onChange={(e) => setSubmodelEditForm((current) => ({ ...current, years: e.target.value }))}
                  placeholder="2020, 2021, 2022"
                  className="w-full rounded-xl border border-gray-700 bg-gray-900 px-3 py-2 text-white outline-none placeholder:text-gray-500 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                />
              </div>
              <div className="flex items-end gap-2">
                <button
                  type="button"
                  onClick={handleSaveEditedSubmodel}
                  disabled={submodelEditSaving}
                  className="rounded-xl bg-green-600 px-4 py-2.5 font-medium text-white hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submodelEditSaving ? "Saving…" : "Save Changes"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingSubmodelId("");
                    setSubmodelEditForm({ submodelName: "", years: "" });
                  }}
                  className="rounded-xl bg-gray-700 px-4 py-2.5 font-medium text-white hover:bg-gray-600"
                >
                  Cancel
                </button>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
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
  const [productTotal, setProductTotal] = useState(0);
  const [pPage, setPPage] = useState(1);
  const pPerPage = 8;
  const [pLoading, setPLoading] = useState(false);
  const [pName, setPName] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pStock, setPStock] = useState("");
  const [pCategory, setPCategory] = useState("");
  const [pVehicleId, setPVehicleId] = useState("");
  const [pSubmodelId, setPSubmodelId] = useState("");
  const [pYear, setPYear] = useState("");
  const [availableVehicles, setAvailableVehicles] = useState([]);
  const [availableSubmodels, setAvailableSubmodels] = useState([]);
  const [availableYears, setAvailableYears] = useState([]);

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
  const [vehicles, setVehicles] = useState([]);

  // vehicle admin form
  const [vBrand, setVBrand] = useState("");
  const [vModelName, setVModelName] = useState("");
  const [vLoading, setVLoading] = useState(false);
  const [vMessage, setVMessage] = useState("");
  const [vehicleSearch, setVehicleSearch] = useState("");
  const [vehicleBrandFilter, setVehicleBrandFilter] = useState("");
  const [vehiclePage, setVehiclePage] = useState(1);
  const vehiclesPerPage = 6;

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

  useEffect(() => {
    const loadVehicleOptions = async () => {
      try {
        const { data } = await API.get("/admin/vehicles");
        setAvailableVehicles(toArray(data));
      } catch (error) {
        console.error(error);
        setAvailableVehicles([]);
      }
    };

    loadVehicleOptions();
  }, []);

  const loadProducts = useCallback(async (page = 1) => {
    setPLoading(true);
    try {
      // use paginated products endpoint for better table UX
      const { data } = await API.get("/products", {
        params: { page, limit: pPerPage },
      });
      setProducts(toArray(data?.products ?? data));
      setProductTotal(Number(data?.total || 0));
      setPPage(Number(data?.page || page));
    } catch (e) {
      console.error(e);
    } finally {
      setPLoading(false);
    }
  }, [pPerPage]);

  const loadVehicles = useCallback(async () => {
    try {
      const { data } = await API.get("/admin/vehicles");
      const items = toArray(data);
      setVehicles(items);
      setAvailableVehicles(items);
    } catch (error) {
      console.error(error);
      setVehicles([]);
      setAvailableVehicles([]);
    }
  }, []);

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
    loadVehicles();
  }, [loadMeta, loadOrders, loadVehicles]);

  useEffect(() => {
    loadProducts(pPage);
  }, [loadProducts, pPage]);

  useEffect(() => {
    setVehiclePage(1);
  }, [vehicleSearch, vehicleBrandFilter]);

  // cleanup preview object URL on unmount
  useEffect(() => {
    return () => {
      if (adPreview) URL.revokeObjectURL(adPreview);
    };
  }, [adPreview]);

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    if (!vBrand || !vModelName) {
      setVMessage("Brand and model name are required.");
      return;
    }

    setVLoading(true);
    setVMessage("");
    try {
      await API.post("/admin/vehicles", {
        brand: vBrand,
        modelName: vModelName.trim(),
        submodels: [],
      });

      setVBrand("");
      setVModelName("");
      setVMessage("Vehicle created successfully. Add submodels from the list below.");
      await loadVehicles();
    } catch (error) {
      console.error(error);
      setVMessage(error.response?.data?.message || "Failed to create vehicle.");
    } finally {
      setVLoading(false);
    }
  };

  const handleUpdateVehicle = async (id, updates) => {
    if (!id) return;
    try {
      await API.put(`/admin/vehicles/${id}`, updates);
      await loadVehicles();
      await loadProducts(pPage);
    } catch (error) {
      console.error(error);
      throw error;
    }
  };

  const handleAddVehicleSubmodel = async (id, submodel) => {
    if (!id) return;
    try {
      if (submodel?.submodelId) {
        await API.put(`/admin/vehicles/${id}/submodels/${submodel.submodelId}`, {
          submodelName: submodel.submodelName,
          years: submodel.years,
        });
      } else {
        await API.post(`/admin/vehicles/${id}/submodels`, {
          submodelName: submodel.submodelName,
          years: submodel.years,
        });
      }
      await loadVehicles();
      await loadProducts(pPage);
    } catch (error) {
      console.error(error);
      throw error;
    }
  };

  const handleDeleteVehicle = async (id) => {
    if (!id) return;
    if (!window.confirm("Delete this vehicle and all its submodels?")) return;
    try {
      await API.delete(`/admin/vehicles/${id}`);
      await loadVehicles();
      await loadProducts(pPage);
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!pName || !pPrice || !pCategory || !pVehicleId || !pSubmodelId || !pYear) {
      return;
    }

    const payload = {
      name: pName,
      price: Number(pPrice),
      stock: Number(pStock || 0),
      category: pCategory,
      description: pDesc || undefined,
      images: images,
      vehicle: {
        vehicleId: pVehicleId,
        submodelId: pSubmodelId,
        year: Number(pYear),
      },
    };
    try {
      await API.post("/product", payload);
      setPName("");
      setPPrice("");
      setPStock("");
      setPVehicleId("");
      setPSubmodelId("");
      setPYear("");
      setPCategory("");
      setImages([]);
      setPDesc("");
      await loadProducts(pPage);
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
    // console.log("handleUploadAd - adFile:", adFile, "isFile?", adFile instanceof File);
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
      await loadProducts(pPage);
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
      await loadProducts(pPage);
    } catch (e) {
      console.error(e);
    }
  };

  const productPages = Math.max(1, Math.ceil(productTotal / pPerPage));
  const productStart = productTotal === 0 ? 0 : (pPage - 1) * pPerPage + 1;
  const productEnd = Math.min(pPage * pPerPage, productTotal);

  const vehicleBrandOptions = useMemo(() => {
    const map = new Map();
    vehicles.forEach((vehicle) => {
      const brandId = vehicle.brand?._id || "";
      if (!brandId) return;
      if (!map.has(brandId)) {
        map.set(brandId, {
          _id: brandId,
          name: vehicle.brand?.name || "Unknown",
          count: 0,
        });
      }
      map.get(brandId).count += 1;
    });
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [vehicles]);

  const filteredVehicles = useMemo(() => {
    const query = vehicleSearch.trim().toLowerCase();
    return vehicles.filter((vehicle) => {
      const brandId = vehicle.brand?._id || "";
      const brandName = vehicle.brand?.name || "";
      const modelName = vehicle.modelName || "";
      const submodelText = (vehicle.submodels || [])
        .map((submodel) => `${submodel.submodelName || ""} ${Array.isArray(submodel.years) ? submodel.years.join(" ") : ""}`)
        .join(" ");
      const searchable = `${brandName} ${modelName} ${submodelText}`.toLowerCase();

      const matchesBrand = !vehicleBrandFilter || brandId === vehicleBrandFilter;
      const matchesQuery = !query || searchable.includes(query);
      return matchesBrand && matchesQuery;
    });
  }, [vehicles, vehicleBrandFilter, vehicleSearch]);

  const vehiclePages = Math.max(1, Math.ceil(filteredVehicles.length / vehiclesPerPage));
  const vehicleStart = filteredVehicles.length === 0 ? 0 : (vehiclePage - 1) * vehiclesPerPage + 1;
  const vehicleEnd = Math.min(vehiclePage * vehiclesPerPage, filteredVehicles.length);
  const paginatedVehicles = filteredVehicles.slice((vehiclePage - 1) * vehiclesPerPage, vehiclePage * vehiclesPerPage);

  const vehicleGroups = useMemo(() => {
    const grouped = new Map();
    paginatedVehicles.forEach((vehicle) => {
      const brandId = vehicle.brand?._id || "unbranded";
      const brandName = vehicle.brand?.name || "Unbranded";
      if (!grouped.has(brandId)) {
        grouped.set(brandId, {
          brandId,
          brandName,
          count: 0,
          vehicles: [],
        });
      }
      const group = grouped.get(brandId);
      group.count += 1;
      group.vehicles.push(vehicle);
    });
    return Array.from(grouped.values()).sort((a, b) => a.brandName.localeCompare(b.brandName));
  }, [paginatedVehicles]);

  useEffect(() => {
    if (vehiclePage > vehiclePages) {
      setVehiclePage(vehiclePages);
    }
  }, [vehiclePage, vehiclePages]);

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
        <section className="rounded-2xl border border-white/5 bg-gray-800/40 p-5 space-y-4 shadow-xl shadow-black/10">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <h2 className="font-semibold text-lg">Orders</h2>
              <p className="mt-1 text-sm text-gray-400">Review customer orders, payment status, and fulfillment.</p>
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
              {/* Mobile: icon toggle */}
              <button
                type="button"
                onClick={() => setSearchOpen((s) => !s)}
                className="md:hidden rounded-xl bg-gray-700 p-2 text-white hover:bg-gray-600"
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
                    className="flex-1 w-10 rounded-xl border border-gray-700 bg-gray-900 px-3 py-2"
                  />
                  <button className="rounded-xl bg-amber-600 px-3 py-2 text-sm text-white">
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
                  className="w-72 rounded-xl border border-gray-700 bg-gray-900 px-3 py-2"
                />
                <button className="rounded-xl bg-gray-700 px-3 py-2 hover:bg-gray-600">
                  Search
                </button>
                <button
                  type="button"
                  className="rounded-xl bg-gray-700 px-3 py-2 hover:bg-gray-600"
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
            <div className="rounded-xl border border-dashed border-white/10 bg-white/5 p-8 text-center text-gray-300">
              No orders found.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-white/5">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5 bg-gray-900/70 text-left text-gray-300">
                    <th className="p-3 font-medium">Order</th>
                    <th className="p-3 font-medium">Customer</th>
                    <th className="p-3 font-medium">Amount</th>
                    <th className="p-3 font-medium">When / Address</th>
                    <th className="p-3 font-medium">Status</th>
                    <th className="p-3 text-right font-medium">Actions</th>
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

        {/* Vehicle management */}
        <section className="rounded-2xl border border-white/5 bg-gray-800/40 p-5 shadow-xl shadow-black/10 space-y-5">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h2 className="text-lg font-semibold text-white">Manage Vehicles</h2>
              <p className="mt-1 text-sm text-gray-400">
                Create a model, then search, filter, and manage vehicles by brand below.
              </p>
            </div>
            <button
              type="button"
              className="rounded-xl bg-gray-700 px-4 py-2 text-sm font-medium text-white hover:bg-gray-600"
              onClick={loadVehicles}
            >
              Refresh
            </button>
          </div>

          <form onSubmit={handleAddVehicle} className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            <div className="space-y-2 xl:col-span-5">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-400">Brand</label>
              <select
                value={vBrand}
                onChange={(e) => setVBrand(e.target.value)}
                className="w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-3 text-white outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                required
              >
                <option value="">Select brand</option>
                {brands.map((brand) => (
                  <option key={brand._id} value={brand._id}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2 xl:col-span-5">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-400">Model name</label>
              <input
                value={vModelName}
                onChange={(e) => setVModelName(e.target.value)}
                placeholder="Example: Hilux"
                className="w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-3 text-white outline-none transition placeholder:text-gray-500 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
                required
              />
            </div>

            <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-4 text-sm text-gray-300 xl:col-span-2 xl:flex xl:items-center xl:justify-center">
              Create the vehicle first, then use the row actions below to add submodels.
            </div>

            <div className="xl:col-span-12 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={vLoading}
                className="rounded-xl bg-amber-600 px-5 py-3 font-semibold text-white hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {vLoading ? "Saving…" : "Create Vehicle"}
              </button>
            </div>

            {vMessage && (
              <div className="xl:col-span-12 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-gray-200">
                {vMessage}
              </div>
            )}
          </form>

          <div className="grid gap-3 rounded-2xl border border-white/5 bg-gray-900/40 p-4 lg:grid-cols-[1.4fr_0.8fr]">
            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-400">Search vehicles</span>
              <input
                value={vehicleSearch}
                onChange={(e) => setVehicleSearch(e.target.value)}
                placeholder="Search brand, model, submodel, or year"
                className="w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-3 text-white outline-none placeholder:text-gray-500 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-400">Filter by brand</span>
              <select
                value={vehicleBrandFilter}
                onChange={(e) => setVehicleBrandFilter(e.target.value)}
                className="w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-3 text-white outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
              >
                <option value="">All brands</option>
                {vehicleBrandOptions.map((brand) => (
                  <option key={brand._id} value={brand._id}>
                    {brand.name} ({brand.count})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setVehicleSearch("");
                setVehicleBrandFilter("");
              }}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-gray-200 hover:bg-white/10"
            >
              All Vehicles
            </button>
            {vehicleBrandOptions.map((brand) => (
              <button
                key={brand._id}
                type="button"
                onClick={() => setVehicleBrandFilter(brand._id)}
                className={`rounded-full px-3 py-1.5 text-xs transition ${
                  vehicleBrandFilter === brand._id
                    ? "bg-amber-600 text-white"
                    : "border border-white/10 bg-white/5 text-gray-200 hover:bg-white/10"
                }`}
              >
                {brand.name} <span className="text-white/70">({brand.count})</span>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3 text-sm text-gray-400 border-t border-white/5 pt-3">
            <span>
              Showing {vehicleStart}-{vehicleEnd} of {filteredVehicles.length} vehicles
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setVehiclePage((page) => Math.max(1, page - 1))}
                disabled={vehiclePage <= 1}
                className="rounded-lg bg-gray-700 px-3 py-1.5 hover:bg-gray-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Prev
              </button>
              <span className="font-medium text-gray-300">Page {vehiclePage} / {vehiclePages}</span>
              <button
                type="button"
                onClick={() => setVehiclePage((page) => Math.min(vehiclePages, page + 1))}
                disabled={vehiclePage >= vehiclePages}
                className="rounded-lg bg-gray-700 px-3 py-1.5 hover:bg-gray-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-white/5 bg-gray-900/40 overflow-hidden">
            {filteredVehicles.length === 0 ? (
              <div className="p-6 text-center text-gray-300">
                No vehicles match the current search or brand filter.
              </div>
            ) : (
              <div className="space-y-3 p-3">
                {vehicleGroups.map((group) => (
                  <details key={group.brandId} open className="group rounded-2xl border border-white/5 bg-gray-950/50 overflow-hidden">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-left">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-white">{group.brandName}</span>
                          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-gray-200">
                            {group.count} on this page
                          </span>
                        </div>
                        <div className="mt-1 text-xs text-gray-400">
                          {group.vehicles.map((vehicle) => vehicle.modelName).join(" · ")}
                        </div>
                      </div>
                      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-gray-200 transition group-open:rotate-180">
                        ▼
                      </span>
                    </summary>
                    <div className="overflow-x-auto border-t border-white/5">
                      <table className="min-w-full text-sm">
                        <thead>
                          <tr className="border-b border-white/5 bg-white/5 text-left text-gray-300">
                            <th className="p-3 font-medium">Brand</th>
                            <th className="p-3 font-medium">Model</th>
                            <th className="p-3 font-medium">Submodels</th>
                            <th className="p-3 font-medium">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {group.vehicles.map((vehicle) => (
                            <VehicleRow
                              key={vehicle._id}
                              vehicle={vehicle}
                              brands={brands}
                              onDelete={handleDeleteVehicle}
                              onUpdate={handleUpdateVehicle}
                              onAddSubmodel={handleAddVehicleSubmodel}
                            />
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </details>
                ))}
              </div>
            )}
          </div>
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
            <select
              value={pVehicleId}
              onChange={async (e) => {
                const value = e.target.value;
                setPVehicleId(value);
                setPSubmodelId("");
                setPYear("");
                if (!value) {
                  setAvailableSubmodels([]);
                  setAvailableYears([]);
                  return;
                }
                try {
                  const { data } = await API.get(`/vehicles/${value}/submodels`);
                  setAvailableSubmodels(toArray(data));
                  setAvailableYears([]);
                } catch (error) {
                  console.error(error);
                  setAvailableSubmodels([]);
                  setAvailableYears([]);
                }
              }}
              disabled={!availableVehicles.length}
              className="bg-gray-900 border border-gray-700 rounded px-3 py-2"
            >
              <option value="">
                Select vehicle/model
              </option>
              {availableVehicles.map((vehicle) => (
                <option key={vehicle._id} value={vehicle._id}>
                  {vehicle.brand?.name ? `${vehicle.brand.name} - ` : ""}{vehicle.modelName}
                </option>
              ))}
            </select>
            <select
              value={pSubmodelId}
              onChange={async (e) => {
                const value = e.target.value;
                setPSubmodelId(value);
                setPYear("");
                if (!value || !pVehicleId) {
                  setAvailableYears([]);
                  return;
                }
                try {
                  const { data } = await API.get(`/vehicles/${pVehicleId}/submodels/${value}/years`);
                  setAvailableYears(toArray(data));
                } catch (error) {
                  console.error(error);
                  setAvailableYears([]);
                }
              }}
              disabled={!pVehicleId}
              className="bg-gray-900 border border-gray-700 rounded px-3 py-2"
            >
              <option value="">{pVehicleId ? "Select submodel" : "Select model first"}</option>
              {availableSubmodels.map((submodel) => (
                <option key={submodel._id} value={submodel._id}>
                  {submodel.submodelName}
                </option>
              ))}
            </select>
            <select
              value={pYear}
              onChange={(e) => setPYear(e.target.value)}
              disabled={!pSubmodelId}
              className="bg-gray-900 border border-gray-700 rounded px-3 py-2"
            >
              <option value="">{pSubmodelId ? "Select year" : "Select submodel first"}</option>
              {availableYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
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
              <button
                type="submit"
                className="bg-amber-600 hover:bg-amber-500 px-5 py-2 rounded disabled:opacity-60 disabled:cursor-not-allowed"
                disabled={!pName || !pPrice || !pCategory || !pVehicleId || !pSubmodelId || !pYear}
              >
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
        <section className="bg-gray-800/40 rounded-2xl border border-white/5 p-5 space-y-4 shadow-xl shadow-black/10">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h2 className="font-semibold text-lg">Products</h2>
              <p className="text-sm text-gray-400">Manage catalog items and their vehicle fitment.</p>
            </div>
            <button
              className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-xl"
              onClick={() => loadProducts(pPage)}
              disabled={pLoading}
            >
              {pLoading ? "Loading…" : "Refresh"}
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 text-sm text-gray-400 border-t border-white/5 pt-3">
            <span>
              Showing {productStart}-{productEnd} of {productTotal} products
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPPage((page) => Math.max(1, page - 1))}
                disabled={pPage <= 1 || pLoading}
                className="px-3 py-1.5 rounded-lg bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Prev
              </button>
              <span className="text-gray-300 font-medium">
                Page {pPage} / {productPages}
              </span>
              <button
                type="button"
                onClick={() => setPPage((page) => Math.min(productPages, page + 1))}
                disabled={pPage >= productPages || pLoading}
                className="px-3 py-1.5 rounded-lg bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>

          {products.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 bg-white/5 p-8 text-center text-gray-300">
              No products found on this page.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-white/5">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-300 bg-gray-900/70">
                    <th className="p-3 font-medium">Name</th>
                    <th className="p-3 font-medium">Price</th>
                    <th className="p-3 font-medium">Stock</th>
                    <th className="p-3 font-medium">Brand</th>
                    <th className="p-3 font-medium">Category</th>
                    <th className="p-3 font-medium">Vehicle</th>
                    <th className="p-3 text-right font-medium">Actions</th>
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
