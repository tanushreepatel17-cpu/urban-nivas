"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, ImagePlus, Lock, ShieldCheck, Star, Trash2 } from "lucide-react";
import {
  AdvertiserRole,
  CATEGORIES,
  CITIES,
  ListingIntent,
  ListingKind,
  sanitizeMediaUrls,
} from "@/lib/marketplace";
import { useMarketplace } from "@/components/MarketplaceContext";

function PostFlowContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialFlow = (searchParams.get("flow") as ListingKind) || "PROPERTY_OFFER";

  const { t, selectedCity, refreshListings, currentUser } = useMarketplace();
  const isModerator =
    currentUser?.roles.some((r) => r === "ADMIN" || r === "MODERATOR") ?? false;
  const [flow, setFlow] = useState<ListingKind>(initialFlow);
  const [intent, setIntent] = useState<ListingIntent>(
    initialFlow.startsWith("SERVICE") ? "SERVICE" : "RENT"
  );
  const [advertiserRole, setAdvertiserRole] = useState<AdvertiserRole>("OWNER");
  const initialCityObj = CITIES.find((c) => c.slug === selectedCity) ?? CITIES[0];
  const [citySlug, setCitySlug] = useState(initialCityObj.slug);
  const [locality, setLocality] = useState(initialCityObj.localities[0] ?? "");
  const [customLocality, setCustomLocality] = useState("");
  const [categorySlug, setCategorySlug] = useState("flat-apartment");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priceValue, setPriceValue] = useState("12000");
  const [deposit, setDeposit] = useState("24000");
  const [bhk, setBhk] = useState("2");
  const [area, setArea] = useState("950");
  const [hideExactAddress, setHideExactAddress] = useState(true);
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedCategory = CATEGORIES.find((c) => c.slug === categorySlug);
  const activeCity = CITIES.find((c) => c.slug === citySlug) ?? CITIES[0];

  const availableCategories = CATEGORIES.filter((c) => {
    if (flow.startsWith("SERVICE")) return c.group === "SERVICE";
    if (intent === "RENT") return c.group === "RENTAL";
    return c.group === "SALE" || c.group === "RENTAL";
  });

  const handleFlowSelect = (nextFlow: ListingKind) => {
    setFlow(nextFlow);
    if (nextFlow === "SERVICE_OFFER") {
      setIntent("SERVICE");
      setAdvertiserRole("INDEPENDENT_PROVIDER");
      setCategorySlug("interior-design");
    } else if (nextFlow === "SERVICE_REQUIREMENT") {
      setIntent("SERVICE");
      setAdvertiserRole("SEEKER");
      setCategorySlug("renovation");
    } else if (nextFlow === "PROPERTY_REQUIREMENT") {
      setIntent("RENT");
      setAdvertiserRole("SEEKER");
      setCategorySlug("flat-apartment");
    } else {
      setIntent("RENT");
      setAdvertiserRole("OWNER");
      setCategorySlug("flat-apartment");
    }
  };

  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMediaError(null);
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    const remaining = 4 - mediaUrls.length;
    if (remaining <= 0) {
      setMediaError("Maximum 4 photos allowed per listing.");
      return;
    }

    const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
    for (const file of files.slice(0, remaining)) {
      if (!allowedTypes.has(file.type)) {
        setMediaError("Only JPG, PNG, and WEBP image files are supported.");
        continue;
      }
      if (file.size > 2 * 1024 * 1024) {
        setMediaError(`"${file.name}" exceeds the 2 MB limit per photo.`);
        continue;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setMediaUrls((prev) => sanitizeMediaUrls([...prev, reader.result as string]));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddImageUrl = () => {
    setMediaError(null);
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (mediaUrls.length >= 4) {
      setMediaError("Maximum 4 photos allowed per listing.");
      return;
    }
    const next = sanitizeMediaUrls([...mediaUrls, trimmed]);
    if (next.length === mediaUrls.length) {
      setMediaError("Enter a valid https:// image URL (no spaces or unsafe protocols).");
      return;
    }
    setMediaUrls(next);
    setImageUrlInput("");
  };

  const handleSetCoverPhoto = (index: number) => {
    setMediaUrls((prev) => {
      const target = prev[index];
      if (!target || index === 0) return prev;
      return [target, ...prev.filter((_, i) => i !== index)];
    });
  };

  const handleRemovePhoto = (index: number) => {
    setMediaUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);

    const numericPrice = Number(priceValue);
    if (!title.trim() || !description.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) {
      setErrorMsg("Please enter a valid title, description, and price/budget.");
      return;
    }

    const resolvedLocality =
      locality === "__CUSTOM__" ? customLocality.trim() : locality;
    if (!resolvedLocality) {
      setErrorMsg("Please select or enter a locality / landmark.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: flow,
          intent,
          advertiserRole,
          categorySlug,
          citySlug,
          locality: resolvedLocality,
          title: title.trim(),
          description: description.trim(),
          priceValue: numericPrice,
          deposit:
            flow === "PROPERTY_OFFER" && intent === "RENT" && deposit
              ? Number(deposit)
              : undefined,
          bhk: selectedCategory?.supportsBhk ? Number(bhk) : undefined,
          area: area ? Number(area) : undefined,
          showExactAddr: !hideExactAddress,
          mediaUrls,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 401) {
        setErrorMsg(
          "Please sign in with your Mobile OTP first (/login) before submitting a listing."
        );
        return;
      }

      if (res.status === 503) {
        setErrorMsg(
          "Database is not connected yet (.env DATABASE_URL missing). Configure PostgreSQL and run Prisma migrations to persist listings."
        );
        return;
      }

      if (!res.ok) {
        setErrorMsg(data.error ?? "Unable to submit listing.");
        return;
      }

      await refreshListings();
      setSubmittedId(data.listing?.id ?? "submitted");
    } catch {
      setErrorMsg("Network error submitting listing. Check server and database connectivity.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-8 text-center shadow-sm">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <h1 className="mt-4 text-2xl font-bold text-[var(--foreground)]">
            Submitted for Moderation
          </h1>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Your listing was saved to PostgreSQL with status <strong>PENDING_MODERATION</strong> and will appear in public search once approved by a moderator.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {isModerator && (
              <button
                type="button"
                onClick={() => router.push("/admin")}
                className="rounded-xl bg-[var(--espresso)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--terracotta)]"
              >
                Approve in Admin Console
              </button>
            )}
            <button
              type="button"
              onClick={() => router.push("/dashboard")}
              className="rounded-xl bg-[var(--terracotta)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--terracotta-dark)]"
            >
              View in My Dashboard
            </button>
            <button
              type="button"
              onClick={() => router.push("/explore")}
              className="rounded-xl border border-[var(--border-warm)] px-5 py-2.5 text-sm font-semibold"
            >
              Browse Marketplace
            </button>
            <button
              type="button"
              onClick={() => {
                setSubmittedId(null);
                setTitle("");
                setDescription("");
                setMediaUrls([]);
              }}
              className="rounded-xl border border-[var(--border-warm)] px-5 py-2.5 text-sm font-semibold"
            >
              Post Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-extrabold text-[var(--foreground)] sm:text-3xl">
        {t.postPage.title}
      </h1>
      <p className="mt-1 text-sm text-[var(--muted-foreground)]">{t.postPage.subtitle}</p>

      {/* 4 Flow Cards */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {(
          [
            "PROPERTY_OFFER",
            "PROPERTY_REQUIREMENT",
            "SERVICE_OFFER",
            "SERVICE_REQUIREMENT",
          ] as ListingKind[]
        ).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => handleFlowSelect(key)}
            className={`rounded-2xl border p-4 text-left transition-all ${
              flow === key
                ? "border-[var(--terracotta)] bg-[var(--surface)] ring-2 ring-[var(--terracotta)]/20"
                : "border-[var(--border-warm)] bg-[var(--surface)] hover:border-[var(--terracotta)]/60"
            }`}
          >
            <div className="text-sm font-bold text-[var(--foreground)]">
              {t.postPage.flows[key].title}
            </div>
            <div className="mt-1 text-xs text-[var(--muted-foreground)]">
              {t.postPage.flows[key].desc}
            </div>
          </button>
        ))}
      </div>

      {/* Dynamic Form */}
      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-5 rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm"
      >
        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {errorMsg}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          {!flow.startsWith("SERVICE") && (
            <div>
              <label className="block text-xs font-semibold text-[var(--foreground)]">
                Intent
              </label>
              <select
                value={intent}
                onChange={(e) => setIntent(e.target.value as ListingIntent)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2.5 text-sm"
              >
                <option value="RENT">Rent</option>
                <option value={flow === "PROPERTY_REQUIREMENT" ? "BUY" : "SALE"}>
                  {flow === "PROPERTY_REQUIREMENT" ? "Buy / Purchase" : "Sale"}
                </option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[var(--foreground)]">
              Category
            </label>
            <select
              value={categorySlug}
              onChange={(e) => setCategorySlug(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2.5 text-sm"
            >
              {availableCategories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {flow === "PROPERTY_OFFER" && (
            <div>
              <label className="block text-xs font-semibold text-[var(--foreground)]">
                Your Role (Must be disclosed transparently)
              </label>
              <select
                value={advertiserRole}
                onChange={(e) => setAdvertiserRole(e.target.value as AdvertiserRole)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2.5 text-sm"
              >
                <option value="OWNER">Property Owner (Zero brokerage)</option>
                <option value="BROKER">Broker / Agent</option>
                <option value="BUILDER">Builder / Developer</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[var(--foreground)]">
              City
            </label>
            <select
              value={citySlug}
              onChange={(e) => {
                setCitySlug(e.target.value);
                const c = CITIES.find((item) => item.slug === e.target.value);
                if (c?.localities[0]) setLocality(c.localities[0]);
              }}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2.5 text-sm"
            >
              {CITIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--foreground)]">
              Locality / Landmark
            </label>
            <select
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2.5 text-sm"
            >
              {activeCity.localities.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
              <option value="__CUSTOM__">Other / Type Custom Locality (e.g., Landmark)</option>
            </select>
            {locality === "__CUSTOM__" && (
              <input
                type="text"
                value={customLocality}
                onChange={(e) => setCustomLocality(e.target.value)}
                placeholder={`Enter locality or landmark in ${activeCity.name}...`}
                className="mt-2 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3.5 py-2 text-sm"
                required
              />
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--foreground)]">
            Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              flow === "PROPERTY_OFFER"
                ? "e.g., 2 BHK Semi-Furnished Flat near Scheme 54"
                : flow === "PROPERTY_REQUIREMENT"
                ? "e.g., Need 2 BHK Flat in Vijay Nagar within ₹16,000"
                : flow === "SERVICE_OFFER"
                ? "e.g., Independent Modular Kitchen & Interior Contractor"
                : "e.g., Need Complete Kitchen Renovation in Palasia"
            }
            className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3.5 py-2.5 text-sm"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--foreground)]">
            Description (Avoid sharing personal phone numbers publicly)
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Share key details, timeline, inclusions, or preferences..."
            className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3.5 py-2.5 text-sm"
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--foreground)]">
              {flow.includes("REQUIREMENT") ? "Max Budget (₹)" : "Price / Rate (₹)"}
            </label>
            <input
              type="number"
              min={1}
              value={priceValue}
              onChange={(e) => setPriceValue(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2.5 text-sm"
              required
            />
          </div>

          {flow === "PROPERTY_OFFER" && intent === "RENT" && (
            <div>
              <label className="block text-xs font-semibold text-[var(--foreground)]">
                Security Deposit (₹)
              </label>
              <input
                type="number"
                min={0}
                value={deposit}
                onChange={(e) => setDeposit(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2.5 text-sm"
              />
            </div>
          )}

          {selectedCategory?.supportsBhk && !flow.startsWith("SERVICE") && (
            <div>
              <label className="block text-xs font-semibold text-[var(--foreground)]">
                BHK
              </label>
              <select
                value={bhk}
                onChange={(e) => setBhk(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2.5 text-sm"
              >
                <option value="1">1 BHK</option>
                <option value="2">2 BHK</option>
                <option value="3">3 BHK</option>
                <option value="4">4+ BHK</option>
              </select>
            </div>
          )}

          {!flow.startsWith("SERVICE") && (
            <div>
              <label className="block text-xs font-semibold text-[var(--foreground)]">
                Area (sq.ft)
              </label>
              <input
                type="number"
                min={50}
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2.5 text-sm"
              />
            </div>
          )}
        </div>

        {/* Photos & Media Attachment */}
        <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--background)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--foreground)]">
                <ImagePlus className="h-4 w-4 text-[var(--terracotta)]" />
                Photos / Reference Images (Optional, up to 4)
              </span>
              <p className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
                Upload JPG, PNG, or WEBP photos (max 2 MB each) or paste an HTTPS image link.
              </p>
            </div>
            <label className="cursor-pointer rounded-xl border border-[var(--border-warm)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--terracotta)]">
              Choose Photos
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleFilesSelected}
                className="hidden"
              />
            </label>
          </div>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="url"
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              placeholder="Or paste https:// image URL..."
              className="flex-1 rounded-xl border border-[var(--border-warm)] bg-white px-3 py-2 text-xs text-[var(--foreground)]"
            />
            <button
              type="button"
              onClick={handleAddImageUrl}
              className="rounded-xl border border-[var(--border-warm)] bg-white px-4 py-2 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--terracotta)]"
            >
              Add URL
            </button>
          </div>

          {mediaError && (
            <p className="mt-2 text-xs font-medium text-red-700">{mediaError}</p>
          )}

          {mediaUrls.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {mediaUrls.map((url, index) => (
                <div
                  key={`${url.slice(0, 40)}-${index}`}
                  className="group relative overflow-hidden rounded-xl border border-[var(--border-warm)] bg-white"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={`Uploaded preview ${index + 1}`}
                    className="h-24 w-full object-cover"
                  />
                  <div className="flex items-center justify-between gap-1 px-2 py-1.5 text-[10px]">
                    {index === 0 ? (
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                        <Star className="h-3 w-3 fill-emerald-600 text-emerald-600" />
                        Cover
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSetCoverPhoto(index)}
                        className="font-semibold text-[var(--terracotta)] hover:underline"
                      >
                        Set Cover
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(index)}
                      aria-label={`Remove photo ${index + 1}`}
                      className="inline-flex items-center gap-0.5 text-[var(--muted-foreground)] hover:text-red-700"
                    >
                      <Trash2 className="h-3 w-3" />
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2 rounded-2xl border border-[var(--border-warm)] bg-[var(--background)] p-4 text-xs">
          <label className="flex items-center gap-2 font-medium text-[var(--foreground)]">
            <input
              type="checkbox"
              checked={hideExactAddress}
              onChange={(e) => setHideExactAddress(e.target.checked)}
              className="h-4 w-4 accent-[var(--terracotta)]"
            />
            <Lock className="h-3.5 w-3.5 text-[var(--terracotta)]" />
            Keep exact address & phone number private until I approve a contact request
          </label>
          <p className="flex items-center gap-1.5 text-[var(--muted-foreground)]">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Listings auto-remind every 7 days to keep availability fresh and hide stale entries.
          </p>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-[var(--terracotta)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--terracotta-dark)] transition-colors disabled:opacity-60"
        >
          {submitting ? "Submitting Listing..." : "Submit Listing"}
        </button>
      </form>
    </div>
  );
}

export default function PostPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-4 py-10 text-sm">Loading posting form...</div>}>
      <PostFlowContent />
    </Suspense>
  );
}
