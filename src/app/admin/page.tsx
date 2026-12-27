"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BadgeCheck,
  Check,
  FileWarning,
  Layers,
  Search,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { CATEGORIES, CITIES } from "@/lib/marketplace";
import { useMarketplace } from "@/components/MarketplaceContext";

type AdminTab = "moderation" | "reports" | "verifications" | "users" | "taxonomy" | "audit";

interface QueueEntry {
  id: string;
  title: string;
  city: string;
  kind: string;
  submittedBy: string;
  status: "PENDING_MODERATION" | "APPROVED" | "REJECTED";
  reason?: string;
}

interface ReportEntry {
  id: string;
  reasonCode: string;
  details: string | null;
  status: "OPEN" | "UNDER_REVIEW" | "RESOLVED" | "DISMISSED";
  listing: { id: string; title: string; status: string } | null;
  reporter: { id: string; name: string };
}

interface AuditEntry {
  id: string;
  action: string;
  entity: string;
  entityId: string;
  createdAt: string;
  actor: { name: string };
}

interface OverviewMetrics {
  activeListings: number;
  pendingModeration: number;
  expiredListings: number;
  verifiedAccounts: number;
  activeRequirements: number;
  openReports: number;
}

interface AdminUserEntry {
  id: string;
  name: string;
  phoneMasked: string;
  mobileVerified: boolean;
  isSuspended: boolean;
  roles: string[];
  createdAt: string;
}

interface AdminVerificationEntry {
  id: string;
  type: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  evidenceRef: string | null;
  notes: string | null;
  user: {
    id: string;
    name: string;
    phoneMasked: string;
    mobileVerified: boolean;
  };
}

const PREVIEW_QUEUE: QueueEntry[] = [
  {
    id: "mod-101",
    title: "2 BHK Flat in Palasia — Owner Direct",
    city: "Indore",
    kind: "PROPERTY_OFFER",
    submittedBy: "User #482 (Mobile OTP Verified)",
    status: "PENDING_MODERATION",
  },
  {
    id: "mod-102",
    title: "Exterior Elevation & Waterproofing Contractor",
    city: "Jabalpur",
    kind: "SERVICE_OFFER",
    submittedBy: "User #519 (Mobile OTP + Business Docs)",
    status: "PENDING_MODERATION",
  },
];

const PREVIEW_REPORTS: ReportEntry[] = [
  {
    id: "rep-201",
    reasonCode: "MISLEADING_PRICING",
    details: "Brokerage fee omitted from description",
    status: "OPEN",
    listing: { id: "preview-prop-1", title: "Sample Flagged Listing", status: "ACTIVE" },
    reporter: { id: "u-1", name: "Verified Seeker" },
  },
];

export default function AdminModerationPage() {
  const { refreshListings } = useMarketplace();
  const [tab, setTab] = useState<AdminTab>("moderation");
  const [queue, setQueue] = useState<QueueEntry[]>(PREVIEW_QUEUE);
  const [reports, setReports] = useState<ReportEntry[]>(PREVIEW_REPORTS);
  const [users, setUsers] = useState<AdminUserEntry[]>([]);
  const [verifications, setVerifications] = useState<AdminVerificationEntry[]>([]);
  const [metrics, setMetrics] = useState<OverviewMetrics | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [mode, setMode] = useState<"preview" | "live" | "unauthorized">("preview");
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/moderation", { cache: "no-store" }),
      fetch("/api/admin/overview", { cache: "no-store" }),
      fetch("/api/admin/reports", { cache: "no-store" }),
      fetch("/api/admin/users", { cache: "no-store" }),
      fetch("/api/admin/verifications", { cache: "no-store" }),
    ])
      .then(async ([mRes, oRes, rRes, uRes, vRes]) => {
        if (!active) return;
        if (mRes.status === 401 || mRes.status === 403) {
          setMode("unauthorized");
          setQueue([]);
          setReports([]);
          setUsers([]);
          setVerifications([]);
          return;
        }
        const [mData, oData, rData, uData, vData] = await Promise.all([
          mRes.ok ? mRes.json() : null,
          oRes.ok ? oRes.json() : null,
          rRes.ok ? rRes.json() : null,
          uRes.ok ? uRes.json() : null,
          vRes.ok ? vRes.json() : null,
        ]);
        if (!active) return;
        if (mData?.source === "postgresql") {
          setMode("live");
          setQueue(mData.queue ?? []);
        }
        if (oData?.metrics) {
          setMetrics(oData.metrics);
          setAuditLogs(oData.recentAuditLogs ?? []);
        }
        if (rData?.source === "postgresql") {
          setReports(rData.reports ?? []);
        }
        if (uData?.users) {
          setUsers(uData.users);
        }
        if (vData?.requests) {
          setVerifications(vData.requests);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const handleDecision = async (
    id: string,
    status: "APPROVED" | "REJECTED",
    reason?: string
  ) => {
    setNotice(null);
    if (mode === "live") {
      try {
        const res = await fetch("/api/admin/moderation", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            listingId: id,
            decision: status === "APPROVED" ? "APPROVE" : "REJECT",
            reason,
          }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setNotice(data.error ?? "Failed to update moderation status.");
          return;
        }
        await refreshListings();
      } catch {
        setNotice("Network error updating moderation decision.");
        return;
      }
    }

    setQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status, reason } : item))
    );
  };

  const handleReportAction = async (
    reportId: string,
    status: "RESOLVED" | "DISMISSED"
  ) => {
    setNotice(null);
    if (mode === "live") {
      const res = await fetch("/api/admin/reports", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId, status }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setNotice(data.error ?? "Failed to update report.");
        return;
      }
    }
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status } : r))
    );
  };

  const handleUserAction = async (
    userId: string,
    action: "TOGGLE_SUSPEND" | "GRANT_ROLE",
    role?: "MODERATOR" | "SUPPORT" | "USER"
  ) => {
    setNotice(null);
    if (mode !== "live") {
      setNotice("Connect PostgreSQL & sign in as ADMIN to modify account roles or suspensions.");
      return;
    }
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, action, role }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice(data.error ?? "Failed to update user account.");
        return;
      }
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== userId) return u;
          if (action === "TOGGLE_SUSPEND") {
            return { ...u, isSuspended: Boolean(data.isSuspended) };
          }
          if (role && !u.roles.includes(role)) {
            return { ...u, roles: [...u.roles, role] };
          }
          return u;
        })
      );
    } catch {
      setNotice("Network error updating user account.");
    }
  };

  const handleVerificationDecision = async (
    requestId: string,
    decision: "APPROVE" | "REJECT"
  ) => {
    setNotice(null);
    if (mode !== "live") {
      setNotice("Connect PostgreSQL & sign in as ADMIN/MODERATOR to review verifications.");
      return;
    }
    try {
      const res = await fetch("/api/admin/verifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, decision }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice(data.error ?? "Failed to update verification request.");
        return;
      }
      setVerifications((prev) =>
        prev.map((v) =>
          v.id === requestId
            ? { ...v, status: decision === "APPROVE" ? "APPROVED" : "REJECTED" }
            : v
        )
      );
    } catch {
      setNotice("Network error updating verification request.");
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredQueue = queue.filter((entry) =>
    !normalizedQuery
      ? true
      : entry.title.toLowerCase().includes(normalizedQuery) ||
        entry.city.toLowerCase().includes(normalizedQuery) ||
        entry.submittedBy.toLowerCase().includes(normalizedQuery)
  );
  const filteredReports = reports.filter((rep) =>
    !normalizedQuery
      ? true
      : rep.reasonCode.toLowerCase().includes(normalizedQuery) ||
        (rep.listing?.title.toLowerCase().includes(normalizedQuery) ?? false) ||
        rep.reporter.name.toLowerCase().includes(normalizedQuery)
  );
  const filteredUsers = users.filter((u) =>
    !normalizedQuery
      ? true
      : u.name.toLowerCase().includes(normalizedQuery) ||
        u.phoneMasked.toLowerCase().includes(normalizedQuery) ||
        u.roles.some((r) => r.toLowerCase().includes(normalizedQuery))
  );
  const filteredVerifications = verifications.filter((v) =>
    !normalizedQuery
      ? true
      : v.user.name.toLowerCase().includes(normalizedQuery) ||
        v.type.toLowerCase().includes(normalizedQuery) ||
        (v.evidenceRef?.toLowerCase().includes(normalizedQuery) ?? false)
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--terracotta)]">
            <ShieldCheck className="h-4 w-4" />
            Admin Dashboard ({mode === "live" ? "Live PostgreSQL" : "Starter View"})
          </span>
          <h1 className="font-editorial mt-1 text-3xl font-semibold text-[var(--espresso)]">
            Governance, Moderation &amp; Taxonomy
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/wishlist"
            className="rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--terracotta)]"
          >
            User Wishlist →
          </Link>
          <Link
            href="/dashboard"
            className="rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--terracotta)]"
          >
            Switch to Publisher Dashboard →
          </Link>
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-900">
            RBAC enforced (`ADMIN` / `MODERATOR`)
          </div>
        </div>
      </div>

      {notice && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {notice}
        </div>
      )}

      {mode === "unauthorized" && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 text-sm text-[var(--muted-foreground)]">
          <span>
            Sign in with an account holding `ADMIN` or `MODERATOR` role to review live moderation items and reports.
          </span>
          <Link
            href="/login"
            className="rounded-xl bg-[var(--terracotta)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--terracotta-dark)]"
          >
            Login with Mobile OTP
          </Link>
        </div>
      )}

      {/* Overview Stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {[
          {
            label: "Active Listings",
            value: metrics ? metrics.activeListings : "Preview",
          },
          {
            label: "Pending Queue",
            value: metrics
              ? metrics.pendingModeration
              : queue.filter((q) => q.status === "PENDING_MODERATION").length,
          },
          {
            label: "Expired / Stale",
            value: metrics ? metrics.expiredListings : 0,
          },
          {
            label: "Verified Accounts",
            value: metrics ? metrics.verifiedAccounts : "—",
          },
          {
            label: "Active Requirements",
            value: metrics ? metrics.activeRequirements : "—",
          },
          {
            label: "Open Reports",
            value: metrics
              ? metrics.openReports
              : reports.filter((r) => r.status === "OPEN").length,
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-4"
          >
            <div className="text-[11px] text-[var(--muted-foreground)]">{stat.label}</div>
            <div className="mt-1 text-xl font-extrabold text-[var(--foreground)]">
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Search & Console Tabs */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "moderation", label: `Moderation Queue (${filteredQueue.length})` },
              { id: "reports", label: `Abuse Reports (${filteredReports.length})` },
              { id: "verifications", label: `Verifications (${filteredVerifications.length})` },
              { id: "users", label: `Users & Roles (${filteredUsers.length})` },
              { id: "taxonomy", label: "Cities & Categories" },
              { id: "audit", label: `Audit Logs (${auditLogs.length})` },
            ] as { id: AdminTab; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                tab === item.id
                  ? "bg-[var(--espresso)] text-white"
                  : "border border-[var(--border-warm)] bg-[var(--surface)] text-[var(--foreground)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <label className="relative flex w-full items-center sm:w-64">
          <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[var(--muted-foreground)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter queue, reports, users..."
            aria-label="Filter console items"
            className="w-full rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] py-2 pl-8 pr-3 text-xs text-[var(--foreground)] focus:border-[var(--terracotta)] focus:outline-none"
          />
        </label>
      </div>

      {tab === "moderation" && (
        <div className="mt-6 space-y-4">
          {filteredQueue.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-warm)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted-foreground)]">
              {queue.length === 0 && mode === "live"
                ? "No listings currently waiting for moderation."
                : "No moderation entries match your filter."}
            </div>
          ) : (
            filteredQueue.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--muted-foreground)]">
                    <span>{entry.kind}</span>
                    <span>•</span>
                    <span>{entry.city}</span>
                    <span>•</span>
                    <span>{entry.submittedBy}</span>
                  </div>
                  <h2 className="mt-1 text-base font-bold text-[var(--foreground)]">
                    {entry.title}
                  </h2>
                  {entry.reason && (
                    <p className="mt-1 text-xs text-red-700">Reason: {entry.reason}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {entry.status === "PENDING_MODERATION" ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleDecision(entry.id, "APPROVED")}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleDecision(
                            entry.id,
                            "REJECTED",
                            "Incomplete pricing or duplicate media flagged for correction"
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject with Reason
                      </button>
                    </>
                  ) : (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                        entry.status === "APPROVED"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      {entry.status}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "reports" && (
        <div className="mt-6 space-y-4">
          {filteredReports.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-warm)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted-foreground)]">
              {reports.length === 0 ? "No abuse reports in queue." : "No abuse reports match your filter."}
            </div>
          ) : (
            filteredReports.map((rep) => (
              <div
                key={rep.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700">
                    <FileWarning className="h-3.5 w-3.5" />
                    {rep.reasonCode} • {rep.status}
                  </div>
                  <div className="mt-1 text-sm font-bold text-[var(--foreground)]">
                    {rep.listing?.title ?? "General User Report"}
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                    Reporter: {rep.reporter.name} {rep.details ? `• "${rep.details}"` : ""}
                  </p>
                </div>

                {rep.status === "OPEN" || rep.status === "UNDER_REVIEW" ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleReportAction(rep.id, "RESOLVED")}
                      className="rounded-xl bg-[var(--espresso)] px-3.5 py-2 text-xs font-semibold text-white"
                    >
                      Mark Resolved
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReportAction(rep.id, "DISMISSED")}
                      className="rounded-xl border border-[var(--border-warm)] px-3.5 py-2 text-xs font-semibold"
                    >
                      Dismiss
                    </button>
                  </div>
                ) : (
                  <span className="rounded-full bg-[var(--surface-muted)] px-3 py-1 text-xs font-semibold">
                    {rep.status}
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === "verifications" && (
        <div className="mt-6 space-y-4">
          {filteredVerifications.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-warm)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted-foreground)]">
              No verification requests awaiting review.
            </div>
          ) : (
            filteredVerifications.map((ver) => (
              <div
                key={ver.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--terracotta)]">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    {ver.type.replaceAll("_", " ")} • {ver.status}
                  </div>
                  <h2 className="mt-1 text-base font-bold text-[var(--foreground)]">
                    {ver.user.name} ({ver.user.phoneMasked})
                  </h2>
                  {ver.evidenceRef && (
                    <p className="mt-0.5 text-xs text-[var(--foreground)]">
                      Reference: {ver.evidenceRef}
                    </p>
                  )}
                  {ver.notes && (
                    <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">{ver.notes}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {ver.status === "PENDING" ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleVerificationDecision(ver.id, "APPROVE")}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve Badge
                      </button>
                      <button
                        type="button"
                        onClick={() => handleVerificationDecision(ver.id, "REJECT")}
                        className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </>
                  ) : (
                    <span
                      className={`rounded-md px-3 py-1 text-xs font-bold ${
                        ver.status === "APPROVED"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {ver.status}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "users" && (
        <div className="mt-6 space-y-4">
          {filteredUsers.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-warm)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted-foreground)]">
              {mode === "live"
                ? "No registered accounts match your filter."
                : "Starter preview mode: connect PostgreSQL and sign in as an ADMIN user to manage accounts and moderator roles."}
            </div>
          ) : (
            filteredUsers.map((account) => (
              <div
                key={account.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--muted-foreground)]">
                    <Users className="h-3.5 w-3.5 text-[var(--terracotta)]" />
                    <span>{account.phoneMasked}</span>
                    <span>•</span>
                    <span>{account.mobileVerified ? "Mobile Verified" : "Unverified"}</span>
                    <span>•</span>
                    <span>Roles: {account.roles.join(", ")}</span>
                  </div>
                  <h2 className="mt-1 text-base font-bold text-[var(--foreground)]">
                    {account.name}{" "}
                    {account.isSuspended && (
                      <span className="ml-2 rounded-md bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700">
                        Suspended
                      </span>
                    )}
                  </h2>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleUserAction(account.id, "TOGGLE_SUSPEND")}
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                      account.isSuspended
                        ? "bg-emerald-700 text-white hover:bg-emerald-800"
                        : "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                    }`}
                  >
                    {account.isSuspended ? "Restore Account" : "Suspend"}
                  </button>
                  {!account.roles.includes("MODERATOR") && (
                    <button
                      type="button"
                      onClick={() => handleUserAction(account.id, "GRANT_ROLE", "MODERATOR")}
                      className="rounded-xl border border-[var(--border-warm)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--terracotta)]"
                    >
                      Grant Moderator
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "taxonomy" && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-5">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--espresso)]">
              <Layers className="h-4 w-4 text-[var(--terracotta)]" />
              Active Rollout Cities ({CITIES.length})
            </h2>
            <ul className="mt-3 space-y-2 text-xs">
              {CITIES.map((c) => (
                <li
                  key={c.slug}
                  className="rounded-xl border border-[var(--border-warm)] bg-[var(--background)] p-3"
                >
                  <div className="font-bold">
                    {c.name} ({c.nameHi}) — {c.state}
                  </div>
                  <div className="text-[var(--muted-foreground)]">
                    Localities: {c.localities.join(", ")}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-5">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--espresso)]">
              <Layers className="h-4 w-4 text-[var(--terracotta)]" />
              Marketplace Categories ({CATEGORIES.length})
            </h2>
            <ul className="mt-3 space-y-2 text-xs">
              {CATEGORIES.map((cat) => (
                <li
                  key={cat.slug}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2"
                >
                  <span className="font-semibold">
                    {cat.name} ({cat.nameHi})
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold border border-[var(--border-warm)]">
                    {cat.group}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {tab === "audit" && (
        <div className="mt-6 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-5 text-xs">
          {auditLogs.length === 0 ? (
            <p className="text-[var(--muted-foreground)]">
              No audit log entries recorded yet (connect PostgreSQL &amp; perform moderator actions to view trail).
            </p>
          ) : (
            <ul className="space-y-2">
              {auditLogs.map((log) => (
                <li
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3.5 py-2.5"
                >
                  <span>
                    <strong>{log.actor.name}</strong> • {log.action} on {log.entity} ({log.entityId})
                  </span>
                  <span className="text-[var(--muted-foreground)]">
                    {new Date(log.createdAt).toLocaleString("en-IN")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
