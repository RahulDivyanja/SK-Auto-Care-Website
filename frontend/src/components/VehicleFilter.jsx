import { useEffect, useState } from "react";
import brandData from "../assets/brandsData";

const VehicleFilter = ({
  selectedBrand,
  setSelectedBrand,
  setSearchParams,
  initialModel = "",
  initialYear = "",
}) => {
  const [availableModels, setAvailableModels] = useState([]);
  const [model, setModel] = useState(initialModel);
  const [year, setYear] = useState(initialYear);

  useEffect(() => {
    if (!selectedBrand) {
      setAvailableModels([]);
      setModel("");
      return;
    }
    const brand = brandData.find((b) => b.name === selectedBrand);
    setAvailableModels(brand?.models || []);
    // If current model not in new list, reset
    if (brand && model && !(brand.models || []).includes(model)) {
      setModel("");
    }
  }, [selectedBrand]);

  // sync URL params whenever brand/model/year changes
  useEffect(() => {
    const params = {};
    if (selectedBrand) params.brand = selectedBrand;
    if (model) params.model = model;
    if (year) params.year = year;
    setSearchParams(params);
  }, [selectedBrand, model, year, setSearchParams]);

  return (
    <div className="space-y-2">
      <div>
        <label className="sr-only">Brand</label>
        <select
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
          className="w-full bg-gray-800 text-white text-base md:text-[18px] px-4 py-2 rounded-[8px] border border-blue-700 focus:outline-none focus:ring-2 focus:ring-red-600"
        >
          <option value="">Select Brand</option>
          {brandData.map((b) => (
            <option key={b.id} value={b.name} className="text-black">
              {b.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="sr-only">Model</label>
        <select
          disabled={!selectedBrand}
          value={model}
          onChange={(e) => setModel(e.target.value)}
          className="w-full bg-gray-800 text-white px-4 py-2 rounded-[8px] border border-gray-700"
        >
          <option value="">{selectedBrand ? "Select Model" : "Select Brand First"}</option>
          {availableModels.map((m) => (
            <option key={m} value={m} className="text-black">
              {m}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="sr-only">Year</label>
        <input
          type="number"
          disabled={!model}
          value={year}
          onChange={(e) => setYear(e.target.value)}
          placeholder={model ? "Year (e.g. 2020)" : "Select Model First"}
          className="w-full bg-gray-800 text-white px-4 py-2 rounded-[8px] border border-gray-700"
        />
      </div>
    </div>
  );
};

export default VehicleFilter;
