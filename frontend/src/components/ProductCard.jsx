import LazyImage from "./LazyImage";

const ProductCard = ({ product, onBuy }) => {
  const brandName = product?.brand?.name || "";
  const model = product?.model || "Genuine Part";
  const year = product?.year ? ` (${product.year})` : "";

  return (
    <li className="border-b backdrop-blur-2xl bg-white/5 py-2 px-3 rounded flex flex-col items-start text-center gap-1 hover:shadow-lg hover:bg-gray-600 transition duration-200 cursor-pointer select-none">
      <LazyImage
        src={product.images?.[0]}
        alt={product.name || "product image"}
        sizes="(max-width: 1024px) 50vw, 25vw"
        className="w-full h-auto md:h-40 m-auto rounded-2xl bg-white/80 backdrop-blur-3xl"
      />
      <h3 className="text-lg font-semibold text-white">{product.name}</h3>
      <span className="text-gray-300">{`${brandName} ${model}${year}`}</span>
      <span className="text-amber-600">${product.price}</span>
      <button
        onClick={onBuy}
        className="bg-[#FF9F1C] text-white font-bold py-1 px-2 rounded m-auto w-full hover:bg-[#E71D36] transition duration-200"
      >
        Buy Now!
      </button>
    </li>
  );
};

export default ProductCard;
