import LazyImage from "./LazyImage";

const ProductCard = ({ product, onBuy }) => {
  const brandName = product?.brand?.name || "Unknown Brand";
  const model =
    product?.vehicle?.vehicleId?.modelName ||
    product?.vehicle?.vehicleId?.model ||
    product?.model ||
    "Genuine Part";
  const submodel = product?.vehicle?.submodelId?.submodelName || "";
  const title = product?.name || "Untitled Part";
  const description = product?.description || "No description available.";
  const price = Number(product?.price || 0);
  const vehicleYear = product?.vehicle?.year || product?.year || "";
  const vehicleLabel = [
    brandName,
    model,
    submodel ? `/${submodel}` : "",
    vehicleYear ? `(${vehicleYear})` : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <li className="group h-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 flex flex-col gap-3 shadow-xs hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200">
      <div className="relative overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800 aspect-square">
        <LazyImage
          src={product.images?.[0]}
          alt={title}
          sizes="(max-width: 1024px) 50vw, 25vw"
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex-1 w-full flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-red-600 dark:text-red-400">
            {brandName}
          </span>
          {vehicleYear && (
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {vehicleYear}
            </span>
          )}
        </div>

        <h3
          className="text-base font-semibold text-slate-900 dark:text-white leading-snug"
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
          title={title}
        >
          {title}
        </h3>

        <p
          className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed"
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
          title={description}
        >
          {description}
        </p>

        <div className="flex flex-wrap gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 border border-slate-200 dark:border-slate-700">
            {model}
          </span>
          {submodel && (
            <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 border border-slate-200 dark:border-slate-700">
              {submodel}
            </span>
          )}
        </div>

        <p
          className="text-[11px] text-slate-400 dark:text-slate-500 truncate"
          title={vehicleLabel}
        >
          {vehicleLabel}
        </p>
      </div>

      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
        <span className="text-lg font-bold text-slate-900 dark:text-white">
          ${price.toFixed(2)}
        </span>
        <button
          onClick={onBuy}
          className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold py-2 px-4 rounded-lg transition-colors cursor-pointer"
        >
          Buy Now
        </button>
      </div>
    </li>
  );
};

export default ProductCard;
