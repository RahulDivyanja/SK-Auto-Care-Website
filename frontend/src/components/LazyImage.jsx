import React, { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";

/**
 * LazyImage: defers loading the src until the element is in view.
 *
 * Props:
 * - src: string (required)
 * - alt: string (required for a11y)
 * - className: string (optional)
 * - placeholder: string (optional) low-res or tiny placeholder
 * - rootMargin: string (optional) intersection observer rootMargin (e.g., "200px")
 * - sizes: string (optional) responsive sizes attribute
 * - onLoad: function (optional) callback when real image loaded
 */
export default function LazyImage({
  src,
  alt = "",
  className = "",
  placeholder = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 600'><rect width='600' height='600' fill='%23d1d5db'/><path d='M90 430l120-140 90 100 70-80 140 120H90z' fill='%239ca3af'/><circle cx='230' cy='210' r='42' fill='%239ca3af'/></svg>",
  rootMargin = "200px 0px",
  sizes,
  onLoad,
  ...rest
}) {
  const { ref, inView } = useInView({ triggerOnce: true, rootMargin });
  const [currentSrc, setCurrentSrc] = useState(placeholder || "");
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (inView && src && currentSrc !== src) {
      // start loading the real image
      const img = new Image();
      img.src = src;
      if (sizes) img.sizes = sizes;
      img.onload = () => {
        setCurrentSrc(src);
        setIsLoaded(true);
        onLoad?.();
      };
      img.onerror = () => {
        // keep placeholder on error
        setIsLoaded(true);
      };
    }
  }, [inView, src, currentSrc, sizes, onLoad]);

  return (
    <img
      ref={ref}
      src={currentSrc}
      alt={alt}
      sizes={sizes}
      decoding="async"
      className={className + (isLoaded ? "" : " animate-pulse")}
      {...rest}
    />
  );
}
