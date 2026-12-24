"use client";

import { useState } from "react";
import Image from "next/image";

export type RepresentativeCardData = {
  id: string;
  name: string;
  area: string;
  phone?: string;
  url?: string;
  photoURL?: string;
};

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function RepresentativeCard({ rep, isPlaceholder = false }: { rep: RepresentativeCardData; isPlaceholder?: boolean }) {
  const [imageError, setImageError] = useState(false);

  const handleImageError = () => {
    setImageError(true);
  };

  const showInitials = !rep.photoURL || imageError;

  return (
    <div
      className={`flex h-[200px] items-center border border-[var(--rule)] p-5 ${
        isPlaceholder ? "bg-[var(--rule-soft)]/40" : "bg-[var(--paper-2)]"
      }`}
    >
      <div className="flex w-full items-center gap-4">
        {showInitials ? (
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--rule-soft)] text-sm font-semibold text-[var(--ink-2)]">
            {getInitials(rep.name)}
          </div>
        ) : (
          <Image
            src={rep.photoURL!}
            alt={rep.name}
            width={56}
            height={56}
            unoptimized
            onError={handleImageError}
            className="h-14 w-14 rounded-full object-cover"
          />
        )}
        <div className="flex-1">
          <h4 className="font-semibold text-[var(--ink)]">{rep.name}</h4>
          <p className="text-sm text-[var(--ink-2)]">{rep.area}</p>
          {rep.phone && <p className="mt-2 text-sm text-[var(--ink-2)]">{rep.phone}</p>}
          {rep.url ? (
            <a
              href={rep.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block text-sm text-[var(--accent)] underline underline-offset-2 hover:text-[var(--ink)]"
            >
              Visit website →
            </a>
          ) : (
            <p className="mt-1 text-xs text-[var(--ink-3)]">Example profile</p>
          )}
        </div>
      </div>
    </div>
  );
}
