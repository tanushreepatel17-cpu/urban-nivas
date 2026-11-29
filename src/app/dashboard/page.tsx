"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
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

type DashTab = "listings" | "contacts" | "visits" | "messages" | "favorites" | "alerts";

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
  const [notice, setNotice] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    if (!currentUser) return;
    const [lRes, cRes, convRes, fRes, vRes, sRes] = await Promise.all([
      fetch("/api/listings/mine", { cache: "no-store" }),
      fetch("/api/contact-requests", { cache: "no-store" }),
      fetch("/api/conversations", { cache: "no-store" }),
      fetch("/api/favorites", { cache: "no-store" }),
      fetch("/api/visits", { cache: "no-store" }),
      fetch("/api/saved-searches", { cache: "no-store" }),
    ]);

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
  }, [currentUser]);

  useEffect(() => {
    let active = true;
    if (!currentUser) return;
    Promise.all([
      fetch("/api/listings/mine", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)),
      fetch("/api/contact-requests", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)),
      fetch("/api/conversations", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)),
      fetch("/api/favorites", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)),
      fetch("/api/visits", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)),
      fetch("/api/saved-searches", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([lData, cData, convData, fData, vData, sData]) => {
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
      })
      .catch(() => {});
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
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [activeConvId]);

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 text-center sm:px-6">
        <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-8 shadow-sm">
          <UserCheck className="mx-auto h-10 w-10 text-[var(--terracotta)]" />
          <h1 className="mt-3 text-xl font-bold text-[var(--foreground)]">
            Sign in to view your Dashboard
          </h1>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Manage your listings, 7-day availability confirmations, private contact requests, and messages.
          </p>
          <Link
            href="/login"
            className="mt-5 inline-block rounded-xl bg-[var(--terracotta)] px-6 py-2.5 text-sm font-semibold text-white"
          >
            Login with Mobile OTP
          </Link>
        </div>
      </div>
    );
  }

  const handleConfirmAvailability = async (id: string) => {
    const res = await fetch(`/api/listings/${encodeURIComponent(id)}/confirm`, {
      method: "POST",
    });
    if (res.ok) {
      setNotice("Availability confirmed for another 7 days.");
      await loadDashboard();
    }
  };

  const handleLifecycle = async (id: string, action: "PAUSE" | "RESUME" | "CLOSE") => {
    const res = await fetch(`/api/listings/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action,
        ...(action === "CLOSE" ? { closureReason: "fulfilled" } : {}),
      }),
    });
    if (res.ok) {
      setNotice(`Listing updated (${action.toLowerCase()}).`);
      await loadDashboard();
    }
  };

  const handleContactDecision = async (id: string, status: "ACCEPTED" | "DECLINED") => {
    const res = await fetch("/api/contact-requests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      await loadDashboard();
    }
  };

  const handleVisitDecision = async (
    id: string,
    status: "ACCEPTED" | "CANCELLED"
  ) => {
    const res = await fetch("/api/visits", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setNotice(`Visit updated (${status.toLowerCase()}).`);
      await loadDashboard();
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConvId || !draftMsg.trim()) return;
    const res = await fetch(
      `/api/conversations/${encodeURIComponent(activeConvId)}/messages`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: draftMsg }),
      }
    );
    if (res.ok) {
      setDraftMsg("");
      const msgRes = await fetch(
        `/api/conversations/${encodeURIComponent(activeConvId)}/messages`,
        { cache: "no-store" }
      );
      if (msgRes.ok) {
        const data = await msgRes.json();
        setMessages(data.messages ?? []);
      }
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--foreground)]">
            Welcome, {currentUser.name}
          </h1>
          <p className="text-xs text-[var(--muted-foreground)]">
            {currentUser.phone} • Single two-way account (Offer & Seek)
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "listings", label: `My Listings (${myListings.length})` },
              { id: "contacts", label: `Contacts (${incoming.length + outgoing.length})` },
              { id: "visits", label: `Visits (${incomingVisits.length + outgoingVisits.length})` },
              { id: "messages", label: `Messages (${conversations.length})` },
              { id: "favorites", label: `Saved (${favorites.length})` },
              { id: "alerts", label: `Alerts (${savedSearches.length})` },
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
      </div>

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
                    <span className="rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5">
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
                    onClick={async () => {
                      await fetch("/api/saved-searches", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id: s.id, alertOn: !s.alertOn }),
                      });
                      await loadDashboard();
                    }}
                    className="rounded-lg border border-[var(--border-warm)] px-3 py-1.5 font-semibold"
                  >
                    {s.alertOn ? "Pause Alert" : "Resume Alert"}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/saved-searches?id=${encodeURIComponent(s.id)}`, {
                        method: "DELETE",
                      });
                      await loadDashboard();
                    }}
                    className="rounded-lg border border-red-200 px-3 py-1.5 font-semibold text-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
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
