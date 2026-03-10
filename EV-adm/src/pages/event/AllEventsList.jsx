import React, { useMemo, useState } from "react";
import { baseURL } from "../../constants/url.js";
import Event from "../../common/Event.jsx";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";

const AllEventsList = () => {
  // Search
  const [query, setQuery] = useState("");

  // Time filter
  const [timeFilter, setTimeFilter] = useState("all"); // all | upcoming | past

  // Audience filter
  const [audience, setAudience] = useState("all"); // all | Students | Staffs

  // Extra filters
  const [minParticipants, setMinParticipants] = useState("");
  const [requireCoordinators, setRequireCoordinators] = useState(false);
  const [requireSubEvents, setRequireSubEvents] = useState(false);

  // Sorting
  const [sortBy, setSortBy] = useState("created_desc");
  // created_desc | created_asc | event_soon | event_last | name_asc | name_desc | participants_desc | participants_asc

  const { data: events = [], isLoading, isError, error } = useQuery({
    queryKey: ["getEvents"],
    queryFn: async () => {
      try {
        const res = await fetch(`${baseURL}/api/event/allevents`, {
          method: "GET",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
        });

        const resData = await res.json();
        if (!res.ok) throw new Error(resData.error || "Something went wrong");

        return resData;
      } catch (err) {
        toast.error(err.message);
        return [];
      }
    },
    retry: false,
  });

  const now = useMemo(() => new Date(), []);

  const parseDate = (raw) => {
    const d = new Date(raw || "");
    return isNaN(d.getTime()) ? null : d;
  };

  const getEventDate = (e) => parseDate(e?.eventDate);
  const getCreatedAt = (e) => parseDate(e?.createdAt);
  const getParticipants = (e) =>
    typeof e?.expectedParticipantCount === "number" ? e.expectedParticipantCount : null;

  const stats = useMemo(() => {
    const safe = Array.isArray(events) ? events : [];
    let upcoming = 0;
    let past = 0;

    for (const e of safe) {
      const d = getEventDate(e);
      if (!d) continue;
      if (d >= now) upcoming += 1;
      else past += 1;
    }

    return { total: safe.length, upcoming, past };
  }, [events, now]);

  const audienceOptions = useMemo(() => {
    const set = new Set();
    for (const e of events) {
      if (e?.eventFor) set.add(e.eventFor);
    }
    return Array.from(set);
  }, [events]);

  const filteredAndSorted = useMemo(() => {
    const safe = Array.isArray(events) ? [...events] : [];
    const q = query.trim().toLowerCase();
    const minP = minParticipants === "" ? null : Number(minParticipants);

    // FILTERS
    let out = safe
      .filter((e) => {
        if (!q) return true;
        const text = `${e?.eventName || ""} ${e?.eventDetails || ""} ${e?.createdBy?.username || ""}`.toLowerCase();
        return text.includes(q);
      })
      .filter((e) => {
        if (timeFilter === "all") return true;
        const d = getEventDate(e);
        if (!d) return false;
        return timeFilter === "upcoming" ? d >= now : d < now;
      })
      .filter((e) => {
        if (audience === "all") return true;
        return e?.eventFor === audience;
      })
      .filter((e) => {
        if (minP === null || Number.isNaN(minP)) return true;
        const p = getParticipants(e);
        return typeof p === "number" ? p >= minP : false;
      })
      .filter((e) => {
        if (!requireCoordinators) return true;
        return Array.isArray(e?.eventCoordinators) && e.eventCoordinators.length > 0;
      })
      .filter((e) => {
        if (!requireSubEvents) return true;
        return Array.isArray(e?.subEvents) && e.subEvents.length > 0;
      });

    // SORT
    const byStr = (a, b) => a.localeCompare(b, undefined, { sensitivity: "base" });

    out.sort((a, b) => {
      if (sortBy === "created_desc") {
        const da = getCreatedAt(a)?.getTime() ?? -Infinity;
        const db = getCreatedAt(b)?.getTime() ?? -Infinity;
        return db - da;
      }
      if (sortBy === "created_asc") {
        const da = getCreatedAt(a)?.getTime() ?? Infinity;
        const db = getCreatedAt(b)?.getTime() ?? Infinity;
        return da - db;
      }
      if (sortBy === "event_soon") {
        const da = getEventDate(a)?.getTime() ?? Infinity;
        const db = getEventDate(b)?.getTime() ?? Infinity;
        return da - db;
      }
      if (sortBy === "event_last") {
        const da = getEventDate(a)?.getTime() ?? -Infinity;
        const db = getEventDate(b)?.getTime() ?? -Infinity;
        return db - da;
      }
      if (sortBy === "name_asc") {
        return byStr(a?.eventName || "", b?.eventName || "");
      }
      if (sortBy === "name_desc") {
        return byStr(b?.eventName || "", a?.eventName || "");
      }
      if (sortBy === "participants_desc") {
        const pa = getParticipants(a) ?? -Infinity;
        const pb = getParticipants(b) ?? -Infinity;
        return pb - pa;
      }
      if (sortBy === "participants_asc") {
        const pa = getParticipants(a) ?? Infinity;
        const pb = getParticipants(b) ?? Infinity;
        return pa - pb;
      }
      return 0;
    });

    return out;
  }, [
    events,
    query,
    timeFilter,
    audience,
    minParticipants,
    requireCoordinators,
    requireSubEvents,
    sortBy,
    now,
  ]);

  const clearFilters = () => {
    setQuery("");
    setTimeFilter("all");
    setAudience("all");
    setMinParticipants("");
    setRequireCoordinators(false);
    setRequireSubEvents(false);
    setSortBy("created_desc");
  };

  // ---- UI states ----
  if (isLoading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 px-4">
        <div className="rounded-3xl bg-white/10 backdrop-blur border border-white/15 px-6 py-5 shadow-sm">
          <p className="text-white text-lg font-semibold">Loading events…</p>
          <p className="text-white/70 text-sm mt-1">Please wait a moment.</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 px-4">
        <div className="max-w-lg w-full rounded-3xl bg-white/10 backdrop-blur border border-white/15 px-6 py-5 shadow-sm">
          <p className="text-white text-lg font-semibold">Something went wrong</p>
          <p className="text-white/70 text-sm mt-2">
            Error: <span className="text-white">{error.message}</span>
          </p>
        </div>
      </div>
    );
  }

  // ---- Main dashboard ----
  return (
    <div className="min-h-dvh overflow-x-hidden bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 px-4 py-10">
      <div className="mx-auto w-full max-w-6xl">
        {/* Header + Stats */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Event Dashboard
            </h1>
            <p className="mt-2 text-sm sm:text-base text-white/70">
              Search, filter, and sort events quickly.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 w-full sm:w-auto">
            <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/15 px-4 py-3 text-center">
              <div className="text-xs text-white/60">Total</div>
              <div className="text-xl font-extrabold text-white">{stats.total}</div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/15 px-4 py-3 text-center">
              <div className="text-xs text-white/60">Upcoming</div>
              <div className="text-xl font-extrabold text-white">{stats.upcoming}</div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/15 px-4 py-3 text-center">
              <div className="text-xs text-white/60">Past</div>
              <div className="text-xl font-extrabold text-white">{stats.past}</div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="mt-8 rounded-3xl bg-white/10 backdrop-blur border border-white/15 p-4 sm:p-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            {/* Search */}
            <div className="lg:col-span-5">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, details, or creator..."
                className="w-full h-12 rounded-2xl bg-white/10 px-4 text-white placeholder:text-white/50
                           border border-white/15 shadow-sm
                           focus:outline-none focus:ring-4 focus:ring-indigo-300/30 focus:border-white/30
                           transition"
              />
            </div>

            {/* Time filter */}
            <div className="lg:col-span-2">
              <select
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value)}
                className="w-full h-12 rounded-2xl bg-white/10 px-4 pr-10 text-white
                           border border-white/15 shadow-sm
                           focus:outline-none focus:ring-4 focus:ring-indigo-300/30 focus:border-white/30
                           transition"
              >
                <option value="all" className="text-slate-900">All</option>
                <option value="upcoming" className="text-slate-900">Upcoming</option>
                <option value="past" className="text-slate-900">Past</option>
              </select>
            </div>

            {/* Audience */}
            <div className="lg:col-span-2">
              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className="w-full h-12 rounded-2xl bg-white/10 px-4 pr-10 text-white
                           border border-white/15 shadow-sm
                           focus:outline-none focus:ring-4 focus:ring-indigo-300/30 focus:border-white/30
                           transition"
              >
                <option value="all" className="text-slate-900">All audiences</option>
                {/* If API only has Students/Staffs, you can hardcode those instead */}
                {audienceOptions.map((a) => (
                  <option key={a} value={a} className="text-slate-900">
                    {a}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <div className="lg:col-span-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full h-12 rounded-2xl bg-white/10 px-4 pr-10 text-white
                           border border-white/15 shadow-sm
                           focus:outline-none focus:ring-4 focus:ring-indigo-300/30 focus:border-white/30
                           transition"
              >
                <option value="created_desc" className="text-slate-900">Newest created</option>
                <option value="created_asc" className="text-slate-900">Oldest created</option>
                <option value="event_soon" className="text-slate-900">Event date (soonest)</option>
                <option value="event_last" className="text-slate-900">Event date (latest)</option>
                <option value="name_asc" className="text-slate-900">Name A → Z</option>
                <option value="name_desc" className="text-slate-900">Name Z → A</option>
                <option value="participants_desc" className="text-slate-900">Participants (high → low)</option>
                <option value="participants_asc" className="text-slate-900">Participants (low → high)</option>
              </select>
            </div>

            {/* Min participants */}
            <div className="lg:col-span-3">
              <input
                type="number"
                value={minParticipants}
                onChange={(e) => setMinParticipants(e.target.value)}
                placeholder="Min participants (e.g. 100)"
                className="w-full h-12 rounded-2xl bg-white/10 px-4 text-white placeholder:text-white/50
                           border border-white/15 shadow-sm
                           focus:outline-none focus:ring-4 focus:ring-indigo-300/30 focus:border-white/30
                           transition"
              />
            </div>

            {/* Toggles */}
            <div className="lg:col-span-6 flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => setRequireCoordinators((v) => !v)}
                className={`h-12 rounded-2xl px-4 text-sm font-semibold border transition
                  ${requireCoordinators
                    ? "bg-white text-slate-900 border-white"
                    : "bg-white/10 text-white border-white/15 hover:bg-white/15"}`}
              >
                Has coordinators
              </button>

              <button
                type="button"
                onClick={() => setRequireSubEvents((v) => !v)}
                className={`h-12 rounded-2xl px-4 text-sm font-semibold border transition
                  ${requireSubEvents
                    ? "bg-white text-slate-900 border-white"
                    : "bg-white/10 text-white border-white/15 hover:bg-white/15"}`}
              >
                Has sub events
              </button>

              <button
                type="button"
                onClick={clearFilters}
                className="h-12 rounded-2xl px-4 text-sm font-semibold border
                           bg-white/10 text-white border-white/15 hover:bg-white/15 transition"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="mt-3 text-sm text-white/60">
            Showing <span className="font-semibold text-white">{filteredAndSorted.length}</span>{" "}
            event(s)
          </div>
        </div>

        {/* Content */}
        <div className="mt-8">
          {events.length === 0 ? (
            <div className="rounded-3xl bg-white/10 backdrop-blur border border-white/15 p-10 text-center">
              <p className="text-white font-semibold text-lg">No events found</p>
              <p className="mt-2 text-white/70 text-sm">
                Create your first event to see it here.
              </p>
            </div>
          ) : filteredAndSorted.length === 0 ? (
            <div className="rounded-3xl bg-white/10 backdrop-blur border border-white/15 p-10 text-center">
              <p className="text-white font-semibold text-lg">No matching events</p>
              <p className="mt-2 text-white/70 text-sm">
                Try changing filters or search terms.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAndSorted.map((event, index) => (
                <Event key={event?._id || event?.id || index} event={event} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AllEventsList;
