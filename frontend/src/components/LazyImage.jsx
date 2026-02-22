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
  placeholder = "https://tenor.com/view/image-placeholder-gif-2761853289658880835",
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
