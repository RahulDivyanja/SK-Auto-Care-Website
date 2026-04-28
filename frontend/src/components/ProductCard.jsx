import LazyImage from "./LazyImage";

const ProductCard = ({ product, onBuy }) => {
  const brandName = product?.brand?.name || "Unknown Brand";
  const model = product?.vehicle?.vehicleId?.modelName || product?.vehicle?.vehicleId?.model || product?.model || "Genuine Part";
  const submodel = product?.vehicle?.submodelId?.submodelName || "";
  const title = product?.name || "Untitled Part";
  const description = product?.description || "No description available.";
  const price = Number(product?.price || 0);
  const vehicleYear = product?.vehicle?.year || product?.year || "";
  const vehicleLabel = [brandName, model, submodel ? `/${submodel}` : "", vehicleYear ? `(${vehicleYear})` : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <li className="group h-full border border-white/15 backdrop-blur-2xl bg-white/5 p-3 rounded-2xl flex flex-col gap-3 hover:shadow-lg hover:bg-gray-700/60 transition duration-200 select-none">
      <div className="relative overflow-hidden rounded-2xl bg-white/10 aspect-square">
        <LazyImage
          src={product.images?.[0]}
          alt={title}
          sizes="(max-width: 1024px) 50vw, 25vw"
          className="w-full h-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex-1 w-full flex flex-col gap-2">
        <h3
          className="text-lg font-semibold text-white leading-snug"
          style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}
          title={title}
        >
          {title}
        </h3>

        <p
          className="text-sm text-gray-300 leading-relaxed"
          style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}
          title={description}
        >
          {description}
        </p>

        <div className="flex flex-wrap gap-2 text-xs text-gray-300">
          <span className="rounded-full bg-white/8 px-2.5 py-1 border border-white/10">
            {brandName}
          </span>
          <span className="rounded-full bg-white/8 px-2.5 py-1 border border-white/10">
            {model}
          </span>
          {submodel && (
            <span className="rounded-full bg-white/8 px-2.5 py-1 border border-white/10">
              {submodel}
            </span>
          )}
          {vehicleYear && (
            <span className="rounded-full bg-white/8 px-2.5 py-1 border border-white/10">
              {vehicleYear}
            </span>
          )}
        </div>

        <p className="text-xs text-gray-400 truncate" title={vehicleLabel}>
          {vehicleLabel}
        </p>

        <span className="text-amber-400 text-lg font-semibold">
          ${price.toFixed(2)}
        </span>
      </div>
      <button
        onClick={onBuy}
        className="mt-auto bg-[#FF9F1C] text-white font-bold py-2.5 px-3 rounded-xl w-full hover:bg-[#E71D36] transition duration-200"
      >
        Buy Now!
      </button>
    </li>
  );
};

export default ProductCard;
