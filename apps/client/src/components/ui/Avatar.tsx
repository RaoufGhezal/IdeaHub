"use client";

import { useEffect, useState } from "react";

export function Avatar({
  name,
  src,
  size = 40,
}: {
  name: string;
  src?: string | null;
  size?: number;
}) {
  const [imageSrc, setImageSrc] = useState(src);
  const [imageFailed, setImageFailed] = useState(false);
  const [imageRetried, setImageRetried] = useState(false);

  useEffect(() => {
    setImageSrc(src);
    setImageFailed(false);
    setImageRetried(false);
  }, [src]);

  const retryImage = () => {
    if (!imageSrc) return;

    if (imageRetried) {
      setImageFailed(true);
      return;
    }

    try {
      const url = new URL(imageSrc);
      if (url.hostname.includes("googleusercontent.com")) {
        setImageRetried(true);
        url.search = "";
        url.hash = "";
        url.pathname = url.pathname.replace(/=[^/]*$/, "");
        url.pathname = `${url.pathname}=s128-c`;
        setImageSrc(url.toString());
        return;
      }
    } catch {}

    setImageFailed(true);
  };

  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-soft font-medium text-blue-strong ${size < 36 ? "text-xs" : "text-sm"}`}
    >
      {imageSrc && !imageFailed ? (
        <img
          src={imageSrc}
          alt=""
          referrerPolicy="no-referrer"
          onError={retryImage}
          className="size-full object-cover"
        />
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-[58%] fill-current"
        >
          <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z" />
        </svg>
      )}
    </span>
  );
}
