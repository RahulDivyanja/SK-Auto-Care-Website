import { useState, useEffect } from "react";

export default function CloudinaryUploader({ onUploadComplete, images: controlledImages }) {
  const [images, setImages] = useState(controlledImages || []);

  // keep internal images in sync when parent resets/changes images
  useEffect(() => {
    setImages(controlledImages || []);
  }, [controlledImages]);

  const handleOpenWidget = () => {
    const widget = window.cloudinary.createUploadWidget(
      {
        cloudName: "dwp4vslki",
        uploadPreset: "ml_default",
        multiple: true,
        sources: ["local", "camera", "url"],
        maxFiles: 10,
      },
      (error, result) => {
        if (!error && result && result.event === "success") {
          const url = result.info.secure_url;

          // update internal state and notify parent with the latest array
          setImages((prev) => {
            const next = [...prev, url];
            onUploadComplete(next);
            return next;
          });
        }
      }
    );

    widget.open();
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleOpenWidget}
        className="px-5 py-2.5 bg-gray-900 text-white rounded-lg hover:bg-gray-600 border-s-white border-1 cursor-pointer"
      >
        Upload Images
      </button>

      <div className="mt-2.5">
        {images.map((img, idx) => (
          <img
            key={idx}
            src={img}
            alt={`upload-${idx}`}
            className="w-[120px] mr-2.5 rounded-lg object-cover inline-block"
          />
        ))}
      </div>
    </div>
  );
}
