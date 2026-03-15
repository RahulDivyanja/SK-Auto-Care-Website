import LazyImage from "./LazyImage";

const ProductCard = ({ product, onBuy }) => {
  const brandName = product?.brand?.name || "Unknown Brand";
  const model = product?.model || "Genuine Part";
  const year = product?.year ? ` (${product.year})` : "";
  const title = product?.name || "Untitled Part";
  const price = Number(product?.price || 0);

  return (
    <li className="h-full border border-white/15 backdrop-blur-2xl bg-white/5 p-3 rounded-lg flex flex-col gap-3 hover:shadow-lg hover:bg-gray-700/60 transition duration-200 select-none">
      <LazyImage
        src={product.images?.[0]}
        alt={title}
        sizes="(max-width: 1024px) 50vw, 25vw"
        className="w-full aspect-square object-cover rounded-2xl bg-white/80"
      />
      <div className="flex-1 w-full flex flex-col gap-2">
        <h3 className="text-lg font-semibold text-white truncate" title={title}>
          {title}
        </h3>
        <p className="text-gray-300 truncate" title={`${brandName} ${model}${year}`}>
          {`${brandName} ${model}${year}`}
        </p>
        <span className="text-amber-600">
          ${price}
        </span>
      </div>
      <button
        onClick={onBuy}
        className="mt-auto bg-[#FF9F1C] text-white font-bold py-2 px-3 rounded w-full hover:bg-[#E71D36] transition duration-200"
      >
        Buy Now!
      </button>
    </li>
  );
};

export default ProductCard;
