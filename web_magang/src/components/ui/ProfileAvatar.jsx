import { useState } from "react";
import { UserRound } from "lucide-react";

export default function ProfileAvatar({ name, photoUrl, className = "" }) {
  const [failedPhotoUrl, setFailedPhotoUrl] = useState("");
  const displayName = typeof name === "string" ? name.trim() : "";
  const showPhoto = Boolean(photoUrl) && failedPhotoUrl !== photoUrl;

  return (
    <span
      aria-hidden="true"
      className={`grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-cream-deep text-[12px] font-extrabold text-moss ${className}`}
    >
      {showPhoto ? (
        <img
          src={photoUrl}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
          onError={() => setFailedPhotoUrl(photoUrl)}
        />
      ) : displayName ? (
        displayName.charAt(0).toUpperCase()
      ) : (
        <UserRound className="size-4" aria-hidden="true" />
      )}
    </span>
  );
}
