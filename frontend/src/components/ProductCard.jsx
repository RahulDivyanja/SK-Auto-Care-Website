import LazyImage from "./LazyImage";

const ProductCard = ({ product, onBuy }) => {
  const brandName = product?.brand?.name || "Unknown Brand";
  const model = product?.model || "Genuine Part";
  const year = product?.year ? ` (${product.year})` : "";
  const title = product?.name || "Untitled Part";
  const price = Number(product?.price || 0);

  return (
    <li className="h-full glass-surface-soft rounded-xl p-3 flex flex-col gap-3 hover:shadow-lg hover:bg-cyan-100/5 transition duration-200 select-none">
      <LazyImage
        src={product.images?.[0]}
        alt={title}
        sizes="(max-width: 1024px) 50vw, 25vw"
        className="w-full aspect-square object-cover rounded-2xl bg-slate-100/80"
      />
      <div className="flex-1 w-full flex flex-col gap-2">
        <h3 className="text-lg font-semibold text-cyan-50 truncate" title={title}>
          {title}
        </h3>
        <p className="text-cyan-100/75 truncate" title={`${brandName} ${model}${year}`}>
          {`${brandName} ${model}${year}`}
        </p>
        <span className="text-emerald-300 font-semibold">
          ${price}
        </span>
      </div>
      <button
        onClick={onBuy}
        className="mt-auto liquid-button font-bold py-2 px-3 rounded w-full transition duration-200"
      >
        Buy Now!
      </button>
    </li>
  );
};

export default ProductCard;
