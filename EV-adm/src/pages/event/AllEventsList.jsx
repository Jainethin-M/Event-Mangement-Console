import React, { useMemo, useState } from "react";
import { baseURL } from "../../constants/url.js";
import Event from "../../common/Event.jsx";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";

const controlClass = "h-10 w-full border border-[#bcc6d1] bg-white px-3 text-sm text-[#18212b] outline-none transition focus:border-[#275483] focus:ring-2 focus:ring-[#dce7f2]";

const AllEventsList = () => {
  const [query, setQuery] = useState("");
  const [timeFilter, setTimeFilter] = useState("all");
  const [audience, setAudience] = useState("all");
  const [minParticipants, setMinParticipants] = useState("");
  const [requireCoordinators, setRequireCoordinators] = useState(false);
  const [requireSubEvents, setRequireSubEvents] = useState(false);
  const [sortBy, setSortBy] = useState("created_desc");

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
    for (const e of events) if (e?.eventFor) set.add(e.eventFor);
    return Array.from(set);
  }, [events]);

  const filteredAndSorted = useMemo(() => {
    const safe = Array.isArray(events) ? [...events] : [];
    const q = query.trim().toLowerCase();
    const minP = minParticipants === "" ? null : Number(minParticipants);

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
      .filter((e) => (audience === "all" ? true : e?.eventFor === audience))
      .filter((e) => {
        if (minP === null || Number.isNaN(minP)) return true;
        const p = getParticipants(e);
        return typeof p === "number" ? p >= minP : false;
      })
      .filter((e) => (!requireCoordinators ? true : Array.isArray(e?.eventCoordinators) && e.eventCoordinators.length > 0))
      .filter((e) => (!requireSubEvents ? true : Array.isArray(e?.subEvents) && e.subEvents.length > 0));

    const byStr = (a, b) => a.localeCompare(b, undefined, { sensitivity: "base" });

    out.sort((a, b) => {
      if (sortBy === "created_desc") return (getCreatedAt(b)?.getTime() ?? -Infinity) - (getCreatedAt(a)?.getTime() ?? -Infinity);
      if (sortBy === "created_asc") return (getCreatedAt(a)?.getTime() ?? Infinity) - (getCreatedAt(b)?.getTime() ?? Infinity);
      if (sortBy === "event_soon") return (getEventDate(a)?.getTime() ?? Infinity) - (getEventDate(b)?.getTime() ?? Infinity);
      if (sortBy === "event_last") return (getEventDate(b)?.getTime() ?? -Infinity) - (getEventDate(a)?.getTime() ?? -Infinity);
      if (sortBy === "name_asc") return byStr(a?.eventName || "", b?.eventName || "");
      if (sortBy === "name_desc") return byStr(b?.eventName || "", a?.eventName || "");
      if (sortBy === "participants_desc") return (getParticipants(b) ?? -Infinity) - (getParticipants(a) ?? -Infinity);
      if (sortBy === "participants_asc") return (getParticipants(a) ?? Infinity) - (getParticipants(b) ?? Infinity);
      return 0;
    });

    return out;
  }, [events, query, timeFilter, audience, minParticipants, requireCoordinators, requireSubEvents, sortBy, now]);

  const clearFilters = () => {
    setQuery("");
    setTimeFilter("all");
    setAudience("all");
    setMinParticipants("");
    setRequireCoordinators(false);
    setRequireSubEvents(false);
    setSortBy("created_desc");
  };

  if (isLoading) {
    return <div className="min-h-dvh grid place-items-center bg-[#eef1f5] text-sm text-[#5d6977]">Loading event registry...</div>;
  }

  if (isError) {
    return (
      <div className="min-h-dvh grid place-items-center bg-[#eef1f5] px-4">
        <div className="w-full max-w-xl border border-[#d2bac1] bg-white p-6 text-sm text-[#7d3843]">
          Failed to load event registry. {error.message}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#eef1f5] px-4 py-6">
      <div className="mx-auto max-w-7xl border border-[#c8d0da] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
        <div className="border-b border-[#d7dde5] bg-[#f7f8fa] px-6 py-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-[#18212b]">Event Registry</h1>
              <p className="mt-1 text-sm text-[#62707f]">Search, filter, and review published events.</p>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center text-sm">
              <div className="border border-[#cfd6df] bg-white px-4 py-3">
                <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#677484]">Total</div>
                <div className="mt-1 text-xl font-bold text-[#18212b]">{stats.total}</div>
              </div>
              <div className="border border-[#cfd6df] bg-white px-4 py-3">
                <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#677484]">Upcoming</div>
                <div className="mt-1 text-xl font-bold text-[#18212b]">{stats.upcoming}</div>
              </div>
              <div className="border border-[#cfd6df] bg-white px-4 py-3">
                <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#677484]">Past</div>
                <div className="mt-1 text-xl font-bold text-[#18212b]">{stats.past}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-b border-[#d7dde5] bg-[#fbfcfd] px-6 py-5">
          <div className="grid gap-4 xl:grid-cols-12">
            <div className="xl:col-span-4">
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by event, description, or owner" className={controlClass} />
            </div>
            <div className="xl:col-span-2">
              <select value={timeFilter} onChange={(e) => setTimeFilter(e.target.value)} className={controlClass}>
                <option value="all">All dates</option>
                <option value="upcoming">Upcoming</option>
                <option value="past">Past</option>
              </select>
            </div>
            <div className="xl:col-span-2">
              <select value={audience} onChange={(e) => setAudience(e.target.value)} className={controlClass}>
                <option value="all">All audiences</option>
                {audienceOptions.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div className="xl:col-span-2">
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className={controlClass}>
                <option value="created_desc">Newest created</option>
                <option value="created_asc">Oldest created</option>
                <option value="event_soon">Soonest event date</option>
                <option value="event_last">Latest event date</option>
                <option value="name_asc">Name A to Z</option>
                <option value="name_desc">Name Z to A</option>
              </select>
            </div>
            <div className="xl:col-span-2">
              <input type="number" value={minParticipants} onChange={(e) => setMinParticipants(e.target.value)} placeholder="Min capacity" className={controlClass} />
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-2 sm:flex-row">
              <button type="button" onClick={() => setRequireCoordinators((v) => !v)} className={`h-10 border px-4 text-sm font-semibold ${requireCoordinators ? "border-[#2e6a46] bg-[#edf6f0] text-[#2f6a46]" : "border-[#c2cad4] bg-white text-[#334155]"}`}>
                Require coordinators
              </button>
              <button type="button" onClick={() => setRequireSubEvents((v) => !v)} className={`h-10 border px-4 text-sm font-semibold ${requireSubEvents ? "border-[#2e6a46] bg-[#edf6f0] text-[#2f6a46]" : "border-[#c2cad4] bg-white text-[#334155]"}`}>
                Require sub events
              </button>
              <button type="button" onClick={clearFilters} className="h-10 border border-[#c2cad4] bg-white px-4 text-sm font-semibold text-[#334155]">
                Clear filters
              </button>
            </div>

            <div className="text-sm text-[#62707f]">
              Showing <span className="font-semibold text-[#18212b]">{filteredAndSorted.length}</span> event(s)
            </div>
          </div>
        </div>

        <div className="p-6">
          {events.length === 0 ? (
            <div className="border border-dashed border-[#c7d0da] bg-[#fafbfd] p-10 text-center text-sm text-[#607080]">
              No events available.
            </div>
          ) : filteredAndSorted.length === 0 ? (
            <div className="border border-dashed border-[#c7d0da] bg-[#fafbfd] p-10 text-center text-sm text-[#607080]">
              No matching events for the current filter set.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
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
