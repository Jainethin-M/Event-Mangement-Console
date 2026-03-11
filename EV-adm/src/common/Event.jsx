import React, { useMemo } from "react";
import { baseURL, eventURL } from "../constants/url";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { FaRegTrashAlt } from "react-icons/fa";
import { FaXmark } from "react-icons/fa6";
import { MdContentCopy } from "react-icons/md";

const Event = ({ event }) => {
  const { data: authAdmin } = useQuery({ queryKey: ["authAdmin"] });
  const eventLink = `${eventURL}/${event._id}`;
  const queryClient = useQueryClient();

  const isOwner = authAdmin?._id && authAdmin._id === event?.createdBy?._id;

  const handleCopy = () => {
    navigator.clipboard
      .writeText(eventLink)
      .then(() => toast.success("Link copied"))
      .catch(() => toast.error("Failed to copy link"));
  };

  const handleDeleteEvent = async () => {
    try {
      const res = await fetch(`${baseURL}/api/event/delete/${event._id}`, {
        method: "DELETE",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });

      const resData = await res.json();
      if (!res.ok) throw new Error(resData?.error || "Something went wrong");

      toast.success("Deleted");
      queryClient.invalidateQueries({ queryKey: ["getEvents"] });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const notifyYesNo = () => {
    toast.custom((t) => (
      <div className="border border-[#c8d0da] bg-white p-5 shadow-lg">
        <p className="text-base font-semibold text-[#18212b]">Delete this event?</p>
        <p className="mt-1 text-sm text-[#667382]">This action cannot be undone.</p>
        <div className="mt-4 flex gap-3">
          <button
            onClick={() => {
              toast.dismiss(t.id);
              handleDeleteEvent();
            }}
            className="inline-flex h-9 items-center gap-2 border border-[#a74646] bg-[#9f2f2f] px-4 text-sm font-semibold text-white"
          >
            <FaRegTrashAlt /> Delete
          </button>
          <button
            onClick={() => toast.dismiss(t.id)}
            className="inline-flex h-9 items-center gap-2 border border-[#c2cad4] bg-[#f6f8fb] px-4 text-sm font-semibold text-[#233142]"
          >
            <FaXmark /> Cancel
          </button>
        </div>
      </div>
    ));
  };

  const formattedEventDate = useMemo(() => {
    const d = new Date(event?.eventDate);
    if (isNaN(d.getTime())) return "-";
    return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "2-digit" });
  }, [event]);

  const formattedCreatedAt = useMemo(() => {
    const d = new Date(event?.createdAt);
    if (isNaN(d.getTime())) return "-";
    return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "2-digit" });
  }, [event]);

  const coordinatorsCount = Array.isArray(event?.eventCoordinators) ? event.eventCoordinators.length : 0;
  const subEvents = Array.isArray(event?.subEvents) ? event.subEvents : [];

  return (
    <div className="border border-[#cfd6df] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.08)]">
      <div className="border-b border-[#d7dde5] bg-[#f7f8fa] px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-bold text-[#18212b]">{event?.eventName || "Untitled Event"}</h3>
            <div className="mt-1 text-sm text-[#5d6977]">{formattedEventDate}</div>
          </div>

          <div className="flex gap-2">
            {isOwner && (
              <button
                className="inline-flex h-9 w-9 items-center justify-center border border-[#d4b0b0] bg-[#fff5f5] text-[#9f2f2f]"
                onClick={notifyYesNo}
                title="Delete"
              >
                <FaRegTrashAlt />
              </button>
            )}
            <button
              className="inline-flex h-9 w-9 items-center justify-center border border-[#c2cad4] bg-[#f6f8fb] text-[#334155]"
              onClick={handleCopy}
              title="Copy link"
            >
              <MdContentCopy />
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <p className="min-h-[48px] text-sm leading-6 text-[#5d6977]">{event?.eventDetails || "-"}</p>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="border border-[#d7dde5] bg-[#fafbfd] px-3 py-3">
            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#718090]">Audience</div>
            <div className="mt-1 font-semibold text-[#233142]">{event?.eventFor || "-"}</div>
          </div>
          <div className="border border-[#d7dde5] bg-[#fafbfd] px-3 py-3">
            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#718090]">Capacity</div>
            <div className="mt-1 font-semibold text-[#233142]">{event?.expectedParticipantCount ?? "-"}</div>
          </div>
          <div className="border border-[#d7dde5] bg-[#fafbfd] px-3 py-3">
            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#718090]">Coordinators</div>
            <div className="mt-1 font-semibold text-[#233142]">{coordinatorsCount}</div>
          </div>
          <div className="border border-[#d7dde5] bg-[#fafbfd] px-3 py-3">
            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#718090]">Sub Events</div>
            <div className="mt-1 font-semibold text-[#233142]">{subEvents.length}</div>
          </div>
        </div>

        <div className="border border-[#d7dde5] bg-[#fbfcfd]">
          <div className="border-b border-[#e3e8ee] px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#677484]">Sub Event Names</div>
          <div className="flex flex-wrap gap-2 p-4">
            {subEvents.length === 0 ? (
              <span className="text-sm text-[#667382]">No sub events configured.</span>
            ) : (
              subEvents.slice(0, 4).map((s, index) => (
                <span key={s._id || `${s.evName}-${index}`} className="border border-[#cfd6df] bg-white px-3 py-1 text-xs font-semibold text-[#334155]">
                  {s.evName}
                </span>
              ))
            )}
          </div>
        </div>

        <div className="flex items-end justify-between gap-3 border-t border-[#e5e9ef] pt-4">
          <div className="text-xs text-[#6b7785]">
            <div>Owner: <span className="font-semibold text-[#334155]">{event?.createdBy?.username || "-"}</span></div>
            <div className="mt-1">Created: {formattedCreatedAt}</div>
          </div>

          <a
            href={eventLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center border border-[#20476f] bg-[#275483] px-4 text-sm font-semibold text-white hover:bg-[#1f456b]"
          >
            Open
          </a>
        </div>
      </div>
    </div>
  );
};

export default Event;
