"use client";

import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import { useAddressAutocomplete, useRepresentativeLookup } from "@/hooks";
import { EmptyState } from "@/components/ui";
import { RepresentativeCard, RepresentativeCardData } from "./RepresentativeCard";
import { DistrictSnapshotCard } from "./DistrictSnapshotCard";

const placeholderRepresentatives: RepresentativeCardData[] = [
  {
    id: "placeholder-1",
    name: "Avery Chen",
    area: "US House",
    phone: "202-225-1188",
  },
  {
    id: "placeholder-2",
    name: "Jordan Lee",
    area: "US Senate",
    phone: "202-224-1421",
  },
  {
    id: "placeholder-3",
    name: "Samira Patel",
    area: "US Senate",
    phone: "202-224-6622",
  },
];

export function RepresentativeLookup() {
  const [address, setAddress] = useState("");
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const autocompleteRef = useRef<HTMLDivElement>(null);
  const { loading, error, representatives, state, district, lookupByAddress } = useRepresentativeLookup();
  const { predictions, fetchPredictions, clearPredictions } = useAddressAutocomplete();

  const handleAddressChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setAddress(value);
    fetchPredictions(value);
    setShowAutocomplete(true);
  };

  const handleSelectPrediction = (description: string) => {
    setAddress(description);
    setShowAutocomplete(false);
    clearPredictions();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
    setShowAutocomplete(false);
    await lookupByAddress(address);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (autocompleteRef.current && !autocompleteRef.current.contains(event.target as Node)) {
        setShowAutocomplete(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const representativeCards: RepresentativeCardData[] = representatives.map((rep) => ({
    id: rep.id,
    name: rep.name,
    area: rep.area,
    phone: rep.phone,
    url: rep.url,
    photoURL: rep.photoURL,
  }));

  const showPlaceholder = !hasSearched && !loading && representativeCards.length === 0;
  const showEmpty = hasSearched && !loading && representativeCards.length === 0 && !error;
  const cardsToShow = showPlaceholder ? placeholderRepresentatives : representativeCards;

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
      <div className="space-y-6 lg:pr-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--ink-3)]">
          Enter your address
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative" ref={autocompleteRef}>
            <label htmlFor="address" className="sr-only">
              Address
            </label>
            <input
              id="address"
              type="text"
              value={address}
              onChange={handleAddressChange}
              placeholder="123 Main St, City, State ZIP"
              required
              disabled={loading}
              autoComplete="off"
              className="w-full h-12 border border-[var(--rule)] bg-[var(--paper-2)] px-4 text-sm text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)] disabled:opacity-50 disabled:cursor-not-allowed"
            />

            {showAutocomplete && predictions.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-[var(--paper-2)] border border-[var(--rule)] shadow-lg max-h-60 overflow-y-auto">
                {predictions.map((prediction) => (
                  <button
                    key={prediction.placeId}
                    type="button"
                    onClick={() => handleSelectPrediction(prediction.description)}
                    className="w-full text-left px-4 py-3 hover:bg-[var(--rule-soft)] transition text-sm text-[var(--ink-2)] border-b border-[var(--rule-soft)] last:border-b-0"
                  >
                    {prediction.description}
                  </button>
                ))}
              </div>
            )}

            <p className="mt-2 text-xs text-[var(--ink-3)]">
              We&apos;ll find your federal representatives (House &amp; Senate).
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || !address.trim()}
            className="inline-flex h-12 w-full items-center justify-center bg-[var(--ink)] border border-[var(--ink)] px-6 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--paper-2)] transition hover:bg-[var(--accent)] hover:border-[var(--accent)] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[var(--ink)]"
          >
            {loading ? "Looking up…" : "Find my representatives"}
          </button>
        </form>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rule)] pb-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--ink-3)]">
            {showPlaceholder ? "Your representatives" : hasSearched ? "Your representatives" : "Example results"}
          </h3>
          {!showPlaceholder && representativeCards.length > 0 && (
            <span className="text-xs text-[var(--ink-3)]">
              {representativeCards.length} results
            </span>
          )}
        </div>

        {loading && (
          <div className="grid gap-4 md:grid-cols-2">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={`skeleton-${index}`} className="h-28 border border-[var(--rule)] bg-[var(--paper-2)]" />
            ))}
          </div>
        )}

        {!loading && error && <EmptyState title="Unable to load representatives" message={error} />}

        {!loading && showEmpty && (
          <EmptyState message="No representatives found for this address. Please check that you've entered a complete address with city, state, and ZIP code." />
        )}

        {!loading && showPlaceholder && (
          <div className="grid gap-4 md:grid-cols-2">
            {cardsToShow.map((rep) => (
              <RepresentativeCard key={rep.id} rep={rep} isPlaceholder />
            ))}
            <DistrictSnapshotCard isPlaceholder />
          </div>
        )}

        {!loading && representativeCards.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            {cardsToShow.map((rep) => (
              <RepresentativeCard key={rep.id} rep={rep} />
            ))}
            <DistrictSnapshotCard state={state} district={district} />
          </div>
        )}
      </div>
    </div>
  );
}
