"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Award, CheckCircle2 } from "lucide-react";
import { CITIES } from "@/lib/marketplace";
import { useMarketplace } from "@/components/MarketplaceContext";

export default function ManageProfessionalProfilePage() {
  const router = useRouter();
  const { currentUser, selectedCity } = useMarketplace();

  const [businessName, setBusinessName] = useState("");
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [citySlug, setCitySlug] = useState(selectedCity || "indore");
  const [specialtiesText, setSpecialtiesText] = useState(
    "Interior Design, Modular Kitchens"
  );
  const [indicativeRate, setIndicativeRate] = useState("From ₹1,250 / sq.ft");
  const [credentials, setCredentials] = useState("");
  const [experienceYears, setExperienceYears] = useState("5");
  const [serviceRadiusKm, setServiceRadiusKm] = useState("20");

  const [projTitle, setProjTitle] = useState("");
  const [projCategory, setProjCategory] = useState("Full Home Interior");
  const [projLocation, setProjLocation] = useState("");
  const [projYear, setProjYear] = useState("2026");
  const [projScope, setProjScope] = useState("");

  const [saving, setSaving] = useState(false);
  const [showCaseStudy, setShowCaseStudy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedSlug, setSavedSlug] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setErrorMsg(null);
    setSaving(true);

    try {
      const specialties = specialtiesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/professionals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName,
          headline,
          bio,
          citySlug,
          specialties,
          indicativeRate,
          credentials,
          experienceYears: Number(experienceYears),
          serviceRadiusKm: Number(serviceRadiusKm),
          ...(projTitle.trim() && projLocation.trim()
            ? {
                portfolioProject: {
                  title: projTitle,
                  category: projCategory,
                  location: projLocation,
                  year: projYear,
                  scopeNote: projScope,
                },
              }
            : {}),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (res.status === 503) {
        setErrorMsg("Database is not connected yet (.env DATABASE_URL missing). Configure PostgreSQL before publishing a portfolio.");
        return;
      }
      if (!res.ok) {
        setErrorMsg(data.error ?? "Unable to save professional profile.");
        return;
      }

      setSavedSlug(data.slug);
    } catch {
      setErrorMsg("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  };

  if (savedSlug) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-8 text-center shadow-sm">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <h1 className="font-editorial mt-4 text-3xl font-semibold text-[var(--espresso)]">
            Studio Portfolio Published
          </h1>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Your public shareable portfolio is live on Urban Nivas.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={`/professionals/${savedSlug}`}
              className="rounded-full bg-[var(--espresso)] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[var(--terracotta)]"
            >
              View Public Portfolio
            </Link>
            <Link
              href="/professionals"
              className="rounded-full border border-[var(--border-warm)] px-6 py-2.5 text-xs font-semibold"
            >
              Browse Directory
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link
        href="/professionals"
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] hover:text-[var(--terracotta)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Professionals Directory
      </Link>

      <div className="mt-4">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--brass)]">
          <Award className="h-3.5 w-3.5 text-[var(--terracotta)]" />
          Independent Provider Portfolio Editor
        </span>
        <h1 className="font-editorial mt-1 text-3xl font-semibold text-[var(--espresso)] sm:text-4xl">
          Publish Your Studio &amp; Work Portfolio
        </h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Build a shareable public profile showcasing your expertise, indicative rates, service radius, and past projects.
        </p>
      </div>

      {!currentUser && (
        <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          Please{" "}
          <Link href="/login" className="font-bold underline">
            sign in with Mobile OTP
          </Link>{" "}
          before saving your professional portfolio to PostgreSQL.
        </div>
      )}

      {errorMsg && (
        <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {errorMsg}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-6 rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm sm:p-8"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[var(--foreground)]">
              Business / Studio / Practice Name
            </label>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g., Aarav Interiors & Woodwork"
              className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3.5 py-2.5 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--foreground)]">
              Primary City
            </label>
            <select
              value={citySlug}
              onChange={(e) => setCitySlug(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3.5 py-2.5 text-sm"
            >
              {CITIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--foreground)]">
            Headline
          </label>
          <input
            type="text"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder="e.g., Architectural Interior Planning & Modular Kitchens"
            className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3.5 py-2.5 text-sm"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--foreground)]">
            Practice Bio &amp; Approach
          </label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Describe your experience, material standards, and quotation transparency..."
            className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[var(--foreground)]">
              Specialties (comma-separated)
            </label>
            <input
              type="text"
              value={specialtiesText}
              onChange={(e) => setSpecialtiesText(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--foreground)]">
              Indicative Pricing / Rate
            </label>
            <input
              type="text"
              value={indicativeRate}
              onChange={(e) => setIndicativeRate(e.target.value)}
              placeholder="e.g., From ₹1,350 / sq.ft or Quote on request"
              className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--foreground)]">
              Years of Experience
            </label>
            <input
              type="number"
              min={0}
              value={experienceYears}
              onChange={(e) => setExperienceYears(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--foreground)]">
              Service Radius (km)
            </label>
            <input
              type="number"
              min={1}
              value={serviceRadiusKm}
              onChange={(e) => setServiceRadiusKm(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--foreground)]">
            Credentials / Registrations (Optional)
          </label>
          <input
            type="text"
            value={credentials}
            onChange={(e) => setCredentials(e.target.value)}
            placeholder="e.g., B.Arch / B.E. Civil / GST Registered Independent Practice"
            className="mt-1.5 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3.5 py-2.5 text-sm"
          />
        </div>

        {/* Optional Portfolio Case Study */}
        <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--background)] p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground)]">
              Past Project Case Study (Optional)
            </h2>
            <button
              type="button"
              onClick={() => setShowCaseStudy(!showCaseStudy)}
              className="rounded-lg border border-[var(--border-warm)] bg-white px-3 py-1 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--terracotta)]"
            >
              {showCaseStudy ? "Hide" : "+ Add Case Study"}
            </button>
          </div>
          {showCaseStudy && (
            <div className="mt-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={projTitle}
                  onChange={(e) => setProjTitle(e.target.value)}
                  placeholder="Project title (e.g., Warm Teak 3 BHK Residence)"
                  className="rounded-xl border border-[var(--border-warm)] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={projLocation}
                  onChange={(e) => setProjLocation(e.target.value)}
                  placeholder="Locality & city (e.g., Vijay Nagar, Indore)"
                  className="rounded-xl border border-[var(--border-warm)] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={projCategory}
                  onChange={(e) => setProjCategory(e.target.value)}
                  placeholder="Category"
                  className="rounded-xl border border-[var(--border-warm)] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={projYear}
                  onChange={(e) => setProjYear(e.target.value)}
                  placeholder="Year (e.g., 2026)"
                  className="rounded-xl border border-[var(--border-warm)] bg-white px-3 py-2 text-xs"
                />
              </div>
              <input
                type="text"
                value={projScope}
                onChange={(e) => setProjScope(e.target.value)}
                placeholder="Scope summary (area, materials, completion timeline)"
                className="mt-3 w-full rounded-xl border border-[var(--border-warm)] bg-white px-3 py-2 text-xs"
              />
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-xl bg-[var(--espresso)] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-[var(--terracotta)] disabled:opacity-60"
        >
          {saving ? "Publishing..." : "Save & Publish Portfolio"}
        </button>
      </form>
    </div>
  );
}
