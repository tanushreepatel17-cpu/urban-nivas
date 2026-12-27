"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  Heart,
  MessageSquare,
  PauseCircle,
  PlayCircle,
  Send,
  UserCheck,
  XCircle,
} from "lucide-react";
import { MarketplaceItem } from "@/lib/marketplace";
import { useMarketplace } from "@/components/MarketplaceContext";

type DashTab = "listings" | "contacts" | "visits" | "messages" | "favorites" | "alerts" | "verifications";

interface VerificationItem {
  id: string;
  type: "IDENTITY" | "OWNERSHIP_EVIDENCE" | "BUSINESS_CREDENTIALS";
  status: "PENDING" | "APPROVED" | "REJECTED";
  evidenceRef: string | null;
  notes: string | null;
  createdAt: string;
}

interface SavedSearchItem {
  id: string;
  label: string;
  alertOn: boolean;
}

interface VisitItem {
  id: string;
  slotStart: string;
  slotEnd: string;
  status: string;
  listing: { id: string; title: string };
  seeker?: { id: string; name: string; mobileVerified: boolean };
}

interface MyListing extends MarketplaceItem {
  rawStatus: string;
  rejectionReason?: string | null;
}

interface IncomingContact {
  id: string;
  status: "PENDING" | "ACCEPTED" | "DECLINED";
  message: string | null;
  listing: { id: string; title: string };
  requester: { id: string; name: string; mobileVerified: boolean };
}

interface OutgoingContact {
  id: string;
  status: "PENDING" | "ACCEPTED" | "DECLINED";
  message: string | null;
  listingId: string;
  listingTitle: string;
  ownerName: string;
  ownerPhone: string | null;
}

interface ConversationSummary {
  id: string;
  listingTitle: string;
  participants: string[];
  lastMessage: string | null;
}

interface ChatMessage {
  id: string;
  senderName: string;
  isMine: boolean;
  body: string;
  createdAt: string;
}

function DashboardContent() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as DashTab) || "listings";
  const initialConv = searchParams.get("conv");

  const { currentUser } = useMarketplace();
  const [tab, setTab] = useState<DashTab>(initialTab);
  const [myListings, setMyListings] = useState<MyListing[]>([]);
  const [incoming, setIncoming] = useState<IncomingContact[]>([]);
  const [outgoing, setOutgoing] = useState<OutgoingContact[]>([]);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(initialConv);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draftMsg, setDraftMsg] = useState("");
  const [favorites, setFavorites] = useState<MarketplaceItem[]>([]);
  const [incomingVisits, setIncomingVisits] = useState<VisitItem[]>([]);
  const [outgoingVisits, setOutgoingVisits] = useState<VisitItem[]>([]);
  const [savedSearches, setSavedSearches] = useState<SavedSearchItem[]>([]);
  const [verifications, setVerifications] = useState<VerificationItem[]>([]);
  const [verifType, setVerifType] = useState<VerificationItem["type"]>("IDENTITY");
  const [verifRef, setVerifRef] = useState("");
  const [verifNotes, setVerifNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    if (!currentUser) return;
    setErrorMsg(null);
    try {
      const [lRes, cRes, convRes, fRes, vRes, sRes, verRes] = await Promise.all([
        fetch("/api/listings/mine", { cache: "no-store" }),
        fetch("/api/contact-requests", { cache: "no-store" }),
        fetch("/api/conversations", { cache: "no-store" }),
        fetch("/api/favorites", { cache: "no-store" }),
        fetch("/api/visits", { cache: "no-store" }),
        fetch("/api/saved-searches", { cache: "no-store" }),
        fetch("/api/verifications", { cache: "no-store" }),
      ]);

      const anyServerError = [lRes, cRes, convRes, fRes, vRes, sRes, verRes].some(
        (r) => !r.ok && r.status !== 401
      );
      if (anyServerError) {
        setErrorMsg("Some dashboard data could not be loaded. Check database connectivity and try again.");
      }

      if (lRes.ok) {
        const data = await lRes.json();
        setMyListings(data.listings ?? []);
      }
      if (cRes.ok) {
        const data = await cRes.json();
        setIncoming(data.incoming ?? []);
        setOutgoing(data.outgoing ?? []);
      }
      if (convRes.ok) {
        const data = await convRes.json();
        setConversations(data.conversations ?? []);
      }
      if (fRes.ok) {
        const data = await fRes.json();
        setFavorites(data.favorites ?? []);
      }
      if (vRes.ok) {
        const data = await vRes.json();
        setIncomingVisits(data.incoming ?? []);
        setOutgoingVisits(data.outgoing ?? []);
      }
      if (sRes.ok) {
        const data = await sRes.json();
        setSavedSearches(data.savedSearches ?? []);
      }
      if (verRes.ok) {
        const data = await verRes.json();
        setVerifications(data.requests ?? []);
      }
    } catch {
      setErrorMsg("Network error loading dashboard data.");
    }
  }, [currentUser]);

  useEffect(() => {
    let active = true;
    if (!currentUser) return;
    Promise.all([
      fetch("/api/listings/mine", { cache: "no-store" }),
      fetch("/api/contact-requests", { cache: "no-store" }),
      fetch("/api/conversations", { cache: "no-store" }),
      fetch("/api/favorites", { cache: "no-store" }),
      fetch("/api/visits", { cache: "no-store" }),
      fetch("/api/saved-searches", { cache: "no-store" }),
      fetch("/api/verifications", { cache: "no-store" }),
    ])
      .then(async ([lRes, cRes, convRes, fRes, vRes, sRes, verRes]) => {
        if (!active) return;
        const anyServerError = [lRes, cRes, convRes, fRes, vRes, sRes, verRes].some(
          (r) => !r.ok && r.status !== 401
        );
        if (anyServerError) {
          setErrorMsg("Some dashboard data could not be loaded. Check database connectivity.");
        } else {
          setErrorMsg(null);
        }

        const [lData, cData, convData, fData, vData, sData, verData] = await Promise.all([
          lRes.ok ? lRes.json() : null,
          cRes.ok ? cRes.json() : null,
          convRes.ok ? convRes.json() : null,
          fRes.ok ? fRes.json() : null,
          vRes.ok ? vRes.json() : null,
          sRes.ok ? sRes.json() : null,
          verRes.ok ? verRes.json() : null,
        ]);
        if (!active) return;
        if (lData) setMyListings(lData.listings ?? []);
        if (cData) {
          setIncoming(cData.incoming ?? []);
          setOutgoing(cData.outgoing ?? []);
        }
        if (convData) setConversations(convData.conversations ?? []);
        if (fData) setFavorites(fData.favorites ?? []);
        if (vData) {
          setIncomingVisits(vData.incoming ?? []);
          setOutgoingVisits(vData.outgoing ?? []);
        }
        if (sData) setSavedSearches(sData.savedSearches ?? []);
        if (verData) setVerifications(verData.requests ?? []);
      })
      .catch(() => {
        if (active) setErrorMsg("Network error loading dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentUser]);

  useEffect(() => {
    if (!activeConvId) return;
    let active = true;
    fetch(`/api/conversations/${encodeURIComponent(activeConvId)}/messages`, {
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.messages) setMessages(data.messages);
      })
      .catch(() => {
        if (active) setErrorMsg("Unable to load messages for this conversation.");
      });
    return () => {
      active = false;
    };
  }, [activeConvId]);

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 text-center sm:px-6">
        <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-8 shadow-sm">
          <UserCheck className="mx-auto h-10 w-10 text-[var(--terracotta)]" />
          <h1 className="font-editorial mt-3 text-2xl font-semibold text-[var(--espresso)]">
            Sign in to view your Dashboard
          </h1>
          <p className="mt-2 text-xs text-[var(--muted-foreground)] sm:text-sm">
            Manage your listings, 7-day confirmations, private contact requests, and messages.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              href="/login"
              className="rounded-xl bg-[var(--terracotta)] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[var(--terracotta-dark)]"
            >
              Login with Mobile OTP
            </Link>
            <Link
              href="/explore"
              className="rounded-xl border border-[var(--border-warm)] px-6 py-2.5 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--terracotta)]"
            >
              Browse Marketplace
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const runDashboardMutation = async (
    request: () => Promise<Response>,
    successMessage: string | null
  ) => {
    if (actionBusy) return;
    setErrorMsg(null);
    setNotice(null);
    setActionBusy(true);
    try {
      const res = await request();
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setErrorMsg(data.error ?? "Action failed. Please try again.");
        return false;
      }
      if (successMessage) setNotice(successMessage);
      await loadDashboard();
      return true;
    } catch {
      setErrorMsg("Network error completing action.");
      return false;
    } finally {
      setActionBusy(false);
    }
  };

  const handleConfirmAvailability = async (id: string) => {
    await runDashboardMutation(
      () => fetch(`/api/listings/${encodeURIComponent(id)}/confirm`, { method: "POST" }),
      "Availability confirmed for another 7 days."
    );
  };

  const handleLifecycle = async (id: string, action: "PAUSE" | "RESUME" | "CLOSE") => {
    await runDashboardMutation(
      () =>
        fetch(`/api/listings/${encodeURIComponent(id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action,
            ...(action === "CLOSE" ? { closureReason: "fulfilled" } : {}),
          }),
        }),
      `Listing updated (${action.toLowerCase()}).`
    );
  };

  const handleContactDecision = async (id: string, status: "ACCEPTED" | "DECLINED") => {
    await runDashboardMutation(
      () =>
        fetch("/api/contact-requests", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, status }),
        }),
      `Contact request ${status.toLowerCase()}.`
    );
  };

  const handleVisitDecision = async (id: string, status: "ACCEPTED" | "CANCELLED") => {
    await runDashboardMutation(
      () =>
        fetch("/api/visits", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, status }),
        }),
      `Visit updated (${status.toLowerCase()}).`
    );
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConvId || !draftMsg.trim() || actionBusy) return;
    setErrorMsg(null);
    setActionBusy(true);
    try {
      const res = await fetch(
        `/api/conversations/${encodeURIComponent(activeConvId)}/messages`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ body: draftMsg }),
        }
      );
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setErrorMsg(data.error ?? "Failed to send message.");
        return;
      }
      setDraftMsg("");
      const msgRes = await fetch(
        `/api/conversations/${encodeURIComponent(activeConvId)}/messages`,
        { cache: "no-store" }
      );
      if (msgRes.ok) {
        const data = await msgRes.json();
        setMessages(data.messages ?? []);
      }
    } catch {
      setErrorMsg("Network error sending message.");
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--terracotta)]">
            <UserCheck className="h-4 w-4" />
            Publisher Dashboard
          </span>
          <h1 className="font-editorial mt-1 text-3xl font-semibold text-[var(--espresso)]">
            Welcome, {currentUser.name}
          </h1>
          <p className="text-xs text-[var(--muted-foreground)]">
            {currentUser.phone} • Manage your listings, inquiries, visits, and studio profile
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/post"
            className="rounded-xl bg-[var(--terracotta)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--terracotta-dark)]"
          >
            + Post Listing
          </Link>
          <Link
            href="/professionals/manage"
            className="rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--terracotta)]"
          >
            Studio Portfolio
          </Link>
          <Link
            href="/wishlist"
            className="rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--terracotta)]"
          >
            User Wishlist →
          </Link>
          {currentUser.roles.some((r) => r === "ADMIN" || r === "MODERATOR") && (
            <Link
              href="/admin"
              className="rounded-xl bg-[var(--espresso)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--terracotta)]"
            >
              Admin Dashboard →
            </Link>
          )}
        </div>
      </div>

      {/* Publisher Overview Stats */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Total Listings", value: myListings.length },
          {
            label: "Active Live",
            value: myListings.filter((l) => l.rawStatus === "ACTIVE").length,
          },
          {
            label: "Pending Moderation",
            value: myListings.filter((l) => l.rawStatus === "PENDING_MODERATION").length,
          },
          {
            label: "Incoming Inquiries",
            value: incoming.filter((c) => c.status === "PENDING").length + incomingVisits.length,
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

      <div className="mt-6 flex flex-wrap gap-2">
          {(
            [
              { id: "listings", label: `My Listings (${myListings.length})` },
              { id: "contacts", label: `Contacts (${incoming.length + outgoing.length})` },
              { id: "visits", label: `Visits (${incomingVisits.length + outgoingVisits.length})` },
              { id: "messages", label: `Messages (${conversations.length})` },
              { id: "favorites", label: `Saved (${favorites.length})` },
              { id: "alerts", label: `Alerts (${savedSearches.length})` },
              { id: "verifications", label: `Verifications (${verifications.length})` },
            ] as { id: DashTab; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                tab === item.id
                  ? "bg-[var(--terracotta)] text-white"
                  : "border border-[var(--border-warm)] bg-[var(--surface)] text-[var(--foreground)]"
              }`}
            >
              {item.label}
            </button>
          ))}
      </div>

      {errorMsg && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="rounded-lg border border-red-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50"
          >
            Retry
          </button>
        </div>
      )}

      {loading && (
        <div className="mt-4 text-xs text-[var(--muted-foreground)]">
          Loading account activity...
        </div>
      )}

      {notice && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {notice}
        </div>
      )}

      {tab === "listings" && (
        <div className="mt-6 space-y-4">
          {myListings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-warm)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted-foreground)]">
              You haven&apos;t posted any listings or requirements yet.{" "}
              <Link href="/post" className="font-semibold text-[var(--terracotta)] underline">
                Post Free Ad
              </Link>
            </div>
          ) : (
            myListings.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span className="rounded-md bg-[var(--surface-muted)] px-2.5 py-0.5">
                      {item.rawStatus}
                    </span>
                    <span className="text-[var(--muted-foreground)]">
                      {item.locality}, {item.cityName}
                    </span>
                  </div>
                  <Link
                    href={`/listings/${item.id}`}
                    className="mt-1 block text-base font-bold text-[var(--foreground)] hover:text-[var(--terracotta)]"
                  >
                    {item.title}
                  </Link>
                  {item.rejectionReason && (
                    <p className="mt-1 text-xs text-red-700">
                      Moderation note: {item.rejectionReason}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(item.rawStatus === "ACTIVE" || item.rawStatus === "EXPIRED") && (
                    <button
                      type="button"
                      onClick={() => handleConfirmAvailability(item.id)}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      <Clock className="h-3.5 w-3.5" />
                      Confirm 7-Day Availability
                    </button>
                  )}
                  {item.rawStatus === "ACTIVE" && (
                    <button
                      type="button"
                      onClick={() => handleLifecycle(item.id, "PAUSE")}
                      className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-warm)] px-3 py-1.5 text-xs font-semibold"
                    >
                      <PauseCircle className="h-3.5 w-3.5" />
                      Pause
                    </button>
                  )}
                  {item.rawStatus === "PAUSED" && (
                    <button
                      type="button"
                      onClick={() => handleLifecycle(item.id, "RESUME")}
                      className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-warm)] px-3 py-1.5 text-xs font-semibold"
                    >
                      <PlayCircle className="h-3.5 w-3.5" />
                      Resume
                    </button>
                  )}
                  {item.rawStatus !== "CLOSED" && (
                    <button
                      type="button"
                      onClick={() => handleLifecycle(item.id, "CLOSE")}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Mark Closed
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "contacts" && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[var(--foreground)]">
              Incoming Contact Requests
            </h2>
            {incoming.length === 0 ? (
              <p className="text-xs text-[var(--muted-foreground)]">No incoming requests yet.</p>
            ) : (
              incoming.map((req) => (
                <div
                  key={req.id}
                  className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-4 text-xs"
                >
                  <div className="font-bold">{req.requester.name}</div>
                  <div className="text-[var(--muted-foreground)]">
                    For: {req.listing.title}
                  </div>
                  {req.message && <p className="mt-1.5">{req.message}</p>}
                  <div className="mt-3 flex items-center gap-2">
                    {req.status === "PENDING" ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleContactDecision(req.id, "ACCEPTED")}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 font-semibold text-white"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => handleContactDecision(req.id, "DECLINED")}
                          className="rounded-lg border border-red-200 px-3 py-1.5 font-semibold text-red-700"
                        >
                          Decline
                        </button>
                      </>
                    ) : (
                      <span className="font-semibold text-[var(--terracotta)]">
                        {req.status}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[var(--foreground)]">
              Outgoing Requests
            </h2>
            {outgoing.length === 0 ? (
              <p className="text-xs text-[var(--muted-foreground)]">No outgoing requests yet.</p>
            ) : (
              outgoing.map((req) => (
                <div
                  key={req.id}
                  className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-4 text-xs"
                >
                  <div className="font-bold">{req.listingTitle}</div>
                  <div className="text-[var(--muted-foreground)]">
                    Poster: {req.ownerName} • Status: {req.status}
                  </div>
                  {req.ownerPhone && (
                    <div className="mt-2 font-semibold text-emerald-700">
                      Approved Contact: {req.ownerPhone}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === "messages" && (
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            {conversations.length === 0 ? (
              <p className="text-xs text-[var(--muted-foreground)]">No conversations yet.</p>
            ) : (
              conversations.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveConvId(c.id)}
                  className={`w-full rounded-2xl border p-3.5 text-left text-xs ${
                    activeConvId === c.id
                      ? "border-[var(--terracotta)] bg-[var(--surface)]"
                      : "border-[var(--border-warm)] bg-[var(--surface)]"
                  }`}
                >
                  <div className="font-bold text-[var(--foreground)]">
                    {c.participants.join(", ") || "Conversation"}
                  </div>
                  <div className="truncate text-[var(--muted-foreground)]">
                    {c.listingTitle}
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="md:col-span-2 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-4">
            {!activeConvId ? (
              <div className="flex h-48 items-center justify-center text-xs text-[var(--muted-foreground)]">
                <MessageSquare className="mr-2 h-4 w-4" /> Select a conversation to view messages.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-xs ${
                        m.isMine
                          ? "ml-auto bg-[var(--terracotta)] text-white"
                          : "bg-[var(--background)] text-[var(--foreground)]"
                      }`}
                    >
                      <div className="font-semibold opacity-80">{m.senderName}</div>
                      <p className="mt-0.5">{m.body}</p>
                    </div>
                  ))}
                </div>
                <form onSubmit={handleSendMessage} className="flex gap-2 border-t border-[var(--border-warm)] pt-3">
                  <input
                    type="text"
                    value={draftMsg}
                    onChange={(e) => setDraftMsg(e.target.value)}
                    placeholder="Write a message..."
                    className="flex-1 rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-xl bg-[var(--terracotta)] px-4 py-2 text-xs font-semibold text-white"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "visits" && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[var(--foreground)]">
              Incoming Visit Requests
            </h2>
            {incomingVisits.length === 0 ? (
              <p className="text-xs text-[var(--muted-foreground)]">
                No incoming visit requests yet.
              </p>
            ) : (
              incomingVisits.map((v) => (
                <div
                  key={v.id}
                  className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-4 text-xs"
                >
                  <div className="font-bold">{v.listing.title}</div>
                  <div className="text-[var(--muted-foreground)]">
                    Seeker: {v.seeker?.name ?? "User"} •{" "}
                    {new Date(v.slotStart).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    {v.status === "REQUESTED" ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleVisitDecision(v.id, "ACCEPTED")}
                          className="rounded-lg bg-emerald-700 px-3 py-1.5 font-semibold text-white"
                        >
                          Accept Slot
                        </button>
                        <button
                          type="button"
                          onClick={() => handleVisitDecision(v.id, "CANCELLED")}
                          className="rounded-lg border border-red-200 px-3 py-1.5 font-semibold text-red-700"
                        >
                          Decline
                        </button>
                      </>
                    ) : (
                      <span className="font-semibold text-[var(--terracotta)]">
                        {v.status}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[var(--foreground)]">
              My Scheduled Visits
            </h2>
            {outgoingVisits.length === 0 ? (
              <p className="text-xs text-[var(--muted-foreground)]">
                No visits requested yet.
              </p>
            ) : (
              outgoingVisits.map((v) => (
                <div
                  key={v.id}
                  className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-4 text-xs"
                >
                  <div className="font-bold">{v.listing.title}</div>
                  <div className="text-[var(--muted-foreground)]">
                    {new Date(v.slotStart).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}{" "}
                    • Status: <strong>{v.status}</strong>
                  </div>
                  {v.status !== "CANCELLED" && (
                    <button
                      type="button"
                      onClick={() => handleVisitDecision(v.id, "CANCELLED")}
                      className="mt-2 rounded-lg border border-red-200 px-3 py-1 text-[11px] font-semibold text-red-700"
                    >
                      Cancel Visit
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === "favorites" && (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {favorites.length === 0 ? (
            <p className="text-xs text-[var(--muted-foreground)]">No saved listings yet.</p>
          ) : (
            favorites.map((fav) => (
              <Link
                key={fav.id}
                href={`/listings/${fav.id}`}
                className="flex items-center justify-between rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-4 hover:border-[var(--terracotta)]"
              >
                <div>
                  <div className="font-bold text-sm text-[var(--foreground)]">{fav.title}</div>
                  <div className="text-xs text-[var(--muted-foreground)]">
                    {fav.locality}, {fav.cityName} • {fav.priceLabel}
                  </div>
                </div>
                <Heart className="h-4 w-4 fill-[var(--terracotta)] text-[var(--terracotta)]" />
              </Link>
            ))
          )}
        </div>
      )}

      {tab === "alerts" && (
        <div className="mt-6 space-y-3">
          {savedSearches.length === 0 ? (
            <p className="text-xs text-[var(--muted-foreground)]">
              No saved search alerts yet. Save one from{" "}
              <Link href="/explore" className="font-semibold text-[var(--terracotta)] underline">
                Explore Marketplace
              </Link>
              .
            </p>
          ) : (
            savedSearches.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-4 text-xs"
              >
                <div>
                  <div className="font-bold text-[var(--foreground)]">{s.label}</div>
                  <div className="text-[var(--muted-foreground)]">
                    Alerts: {s.alertOn ? "Active" : "Paused"}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() =>
                      runDashboardMutation(
                        () =>
                          fetch("/api/saved-searches", {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ id: s.id, alertOn: !s.alertOn }),
                          }),
                        s.alertOn ? "Search alert paused." : "Search alert resumed."
                      )
                    }
                    className="rounded-lg border border-[var(--border-warm)] px-3 py-1.5 font-semibold disabled:opacity-60"
                  >
                    {s.alertOn ? "Pause Alert" : "Resume Alert"}
                  </button>
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() =>
                      runDashboardMutation(
                        () =>
                          fetch(`/api/saved-searches?id=${encodeURIComponent(s.id)}`, {
                            method: "DELETE",
                          }),
                        "Saved search alert removed."
                      )
                    }
                    className="rounded-lg border border-red-200 px-3 py-1.5 font-semibold text-red-700 disabled:opacity-60"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
      {tab === "verifications" && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await runDashboardMutation(
                () =>
                  fetch("/api/verifications", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      type: verifType,
                      evidenceRef: verifRef,
                      notes: verifNotes,
                    }),
                  }),
                "Verification request submitted for moderator review."
              );
              if (ok) {
                setVerifRef("");
                setVerifNotes("");
              }
            }}
            className="space-y-3.5 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-5 text-xs"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--espresso)]">
              <BadgeCheck className="h-4 w-4 text-[var(--terracotta)]" />
              Request Account Verification Badge
            </div>
            <p className="text-[11px] text-[var(--muted-foreground)]">
              Badges are never sold. Do not paste full Aadhaar/PAN numbers — share only a masked reference or document summary for human review.
            </p>
            <div>
              <label className="block font-semibold text-[var(--foreground)]">
                Verification Type
              </label>
              <select
                value={verifType}
                onChange={(e) => setVerifType(e.target.value as VerificationItem["type"])}
                className="mt-1 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2 text-xs"
              >
                <option value="IDENTITY">Identity Check</option>
                <option value="OWNERSHIP_EVIDENCE">Property Ownership Evidence</option>
                <option value="BUSINESS_CREDENTIALS">Business / Studio Credentials</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[var(--foreground)]">
                Document Summary / Masked Reference
              </label>
              <input
                type="text"
                value={verifRef}
                onChange={(e) => setVerifRef(e.target.value)}
                placeholder="e.g., Registry Deed #2024/IND or GST Trade Cert (masked)"
                className="mt-1 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2 text-xs"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-[var(--foreground)]">
                Notes for Reviewer (Optional)
              </label>
              <textarea
                rows={2}
                value={verifNotes}
                onChange={(e) => setVerifNotes(e.target.value)}
                placeholder="Any context for verification review..."
                className="mt-1 w-full rounded-xl border border-[var(--border-warm)] bg-[var(--background)] px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={actionBusy}
              className="w-full rounded-xl bg-[var(--espresso)] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[var(--terracotta)] disabled:opacity-60"
            >
              Submit for Verification
            </button>
          </form>

          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[var(--foreground)]">
              Your Verification Status
            </h2>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs">
              <div className="font-bold text-emerald-800">Mobile OTP Verified</div>
              <div className="text-emerald-700">Active on your account</div>
            </div>
            {verifications.map((req) => (
              <div
                key={req.id}
                className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-4 text-xs"
              >
                <div className="flex items-center justify-between gap-2 font-bold">
                  <span>{req.type.replaceAll("_", " ")}</span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] ${
                      req.status === "APPROVED"
                        ? "bg-emerald-50 text-emerald-700"
                        : req.status === "REJECTED"
                        ? "bg-red-50 text-red-700"
                        : "bg-amber-50 text-amber-800"
                    }`}
                  >
                    {req.status}
                  </span>
                </div>
                {req.evidenceRef && (
                  <p className="mt-1 text-[var(--muted-foreground)]">{req.evidenceRef}</p>
                )}
                {req.notes && (
                  <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">{req.notes}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-10 text-sm">Loading dashboard...</div>}>
      <DashboardContent />
    </Suspense>
  );
}
