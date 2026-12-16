"use client";

import { useState } from "react";
import Image from "next/image";

const DEFAULT_AVATAR = "/default-avatar.svg";

interface AvatarImageState {
  requestedSrc: string;
  imageSrc: string;
  failed: boolean;
  retried: boolean;
}

export function Avatar({
  name,
  src,
  size = 40,
}: {
  name: string;
  src?: string | null;
  size?: number;
}) {
  const requestedSrc = src || DEFAULT_AVATAR;
  const [storedImageState, setStoredImageState] = useState<AvatarImageState>({
    requestedSrc,
    imageSrc: requestedSrc,
    failed: false,
    retried: false,
  });
  const imageState =
    storedImageState.requestedSrc === requestedSrc
      ? storedImageState
      : {
          requestedSrc,
          imageSrc: requestedSrc,
          failed: false,
          retried: false,
        };

  const retryImage = () => {
    if (imageState.imageSrc === DEFAULT_AVATAR) {
      setStoredImageState({ ...imageState, failed: true });
      return;
    }

    if (!imageState.retried) {
      try {
        const url = new URL(imageState.imageSrc);
        if (url.hostname.includes("googleusercontent.com")) {
          url.search = "";
          url.hash = "";
          url.pathname = url.pathname.replace(/=[^/]*$/, "");
          url.pathname = `${url.pathname}=s128-c`;
          setStoredImageState({
            ...imageState,
            imageSrc: url.toString(),
            retried: true,
          });
          return;
        }
      } catch {}
    }

    setStoredImageState({
      ...imageState,
      imageSrc: DEFAULT_AVATAR,
      retried: false,
    });
  };

  return (
    <span
      role="img"
      aria-label={`${name}'s avatar`}
      style={{ width: size, height: size }}
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-soft font-medium text-blue-strong ${size < 36 ? "text-xs" : "text-sm"}`}
    >
      {!imageState.failed ? (
        <Image
          src={imageState.imageSrc}
          alt=""
          width={size}
          height={size}
          unoptimized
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
