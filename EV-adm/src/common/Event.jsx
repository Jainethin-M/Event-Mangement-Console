import React, { useMemo } from "react";
import { baseURL, eventURL } from "../constants/url";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

// icons
import { FaRegTrashAlt } from "react-icons/fa";
import { FaXmark } from "react-icons/fa6";
import { MdContentCopy, MdEventNote } from "react-icons/md";
import { HiOutlineCalendarDays } from "react-icons/hi2";
import { MdOutlinePeopleAlt, MdOutlineEmojiPeople } from "react-icons/md";
import { TbTargetArrow } from "react-icons/tb";
import { FiUser } from "react-icons/fi";

const Event = ({ event }) => {
  const { data: authAdmin } = useQuery({ queryKey: ["authAdmin"] });
  const eventLink = `${eventURL}/${event._id}`;
  const queryClient = useQueryClient();

  const isOwner = authAdmin?._id && authAdmin._id === event?.createdBy?._id;

  const handleCopy = () => {
    navigator.clipboard
      .writeText(eventLink)
      .then(() => toast.success("Link copied!"))
      .catch(() => toast.error("Failed to copy link!"));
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
      <div className="p-5 rounded-2xl bg-white shadow-xl border border-slate-200">
        <p className="text-slate-900 font-semibold text-center">Delete this event?</p>
        <p className="text-slate-600 text-sm text-center mt-1">This action can’t be undone.</p>
        <div className="mt-4 flex gap-3 justify-center">
          <button
            onClick={() => {
              toast.dismiss(t.id);
              handleDeleteEvent();
            }}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 font-semibold
                       bg-rose-600 text-white hover:bg-rose-700 transition
                       focus:outline-none focus:ring-4 focus:ring-rose-200/70"
          >
            <FaRegTrashAlt /> Delete
          </button>
          <button
            onClick={() => toast.dismiss(t.id)}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 font-semibold
                       bg-slate-200 text-slate-900 hover:bg-slate-300 transition
                       focus:outline-none focus:ring-4 focus:ring-slate-200/70"
          >
            <FaXmark /> Cancel
          </button>
        </div>
      </div>
    ));
  };

  // ---------- derived display ----------
  const formattedEventDate = useMemo(() => {
    const d = new Date(event?.eventDate);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "2-digit" });
  }, [event]);

  const formattedCreatedAt = useMemo(() => {
    const d = new Date(event?.createdAt);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "2-digit" });
  }, [event]);

  const coordinatorsPreview = useMemo(() => {
    const list = Array.isArray(event?.eventCoordinators) ? event.eventCoordinators : [];
    return {
      count: list.length,
      firstTwo: list.slice(0, 2),
      more: Math.max(0, list.length - 2),
    };
  }, [event]);

  const subEventsPreview = useMemo(() => {
    const list = Array.isArray(event?.subEvents) ? event.subEvents : [];
    return {
      count: list.length,
      firstThree: list.slice(0, 3),
      more: Math.max(0, list.length - 3),
    };
  }, [event]);

  return (
    <div className="group w-full max-w-sm">
      <div className="h-full rounded-3xl bg-white/95 backdrop-blur border border-white/20 shadow-lg overflow-hidden transition
                      hover:shadow-2xl hover:-translate-y-0.5">
        {/* Top accent */}
        <div className="h-2 bg-linear-to-r from-indigo-500 via-purple-500 to-fuchsia-500" />

        <div className="p-5">
          {/* Title + actions */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-100">
                  <MdEventNote className="text-xl" />
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 truncate">
                  {event?.eventName || "Untitled Event"}
                </h3>
              </div>

              {/* meta badges */}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                  <HiOutlineCalendarDays className="text-base" />
                  {formattedEventDate}
                </span>

                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                  <TbTargetArrow className="text-base" />
                  {event?.eventFor || "—"}
                </span>

                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                  <MdOutlinePeopleAlt className="text-base" />
                  {event?.expectedParticipantCount ?? "—"}
                </span>

                <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-800">
                  <MdOutlineEmojiPeople className="text-base" />
                  {coordinatorsPreview.count} coord
                </span>

                <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-800">
                  <MdEventNote className="text-base" />
                  {subEventsPreview.count} sub
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {isOwner && (
                <button
                  className="inline-flex items-center justify-center h-10 w-10 rounded-xl
                             bg-rose-50 text-rose-700 border border-rose-100
                             hover:bg-rose-100 transition
                             focus:outline-none focus:ring-4 focus:ring-rose-200/70"
                  onClick={notifyYesNo}
                  title="Delete"
                >
                  <FaRegTrashAlt />
                </button>
              )}

              <button
                className="inline-flex items-center justify-center h-10 w-10 rounded-xl
                           bg-slate-50 text-slate-700 border border-slate-200
                           hover:bg-slate-100 transition
                           focus:outline-none focus:ring-4 focus:ring-slate-200/70"
                onClick={handleCopy}
                title="Copy link"
              >
                <MdContentCopy />
              </button>
            </div>
          </div>

          
         

          {/* Sub events preview */}
          <div className="mt-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
            <div className="text-xs font-semibold text-slate-700 mb-2">Sub Events</div>
            {subEventsPreview.count === 0 ? (
              <div className="text-sm text-slate-600">—</div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {subEventsPreview.firstThree.map((s) => (
                  <span
                    key={s._id}
                    className="inline-flex items-center rounded-full bg-white border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700"
                    title={s.evDesc}
                  >
                    {s.evName}
                  </span>
                ))}
                {subEventsPreview.more > 0 && (
                  <span className="inline-flex items-center rounded-full bg-white/70 border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600">
                    +{subEventsPreview.more} more
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs text-slate-500">Created by</div>
              <div className="text-sm font-semibold text-slate-800 truncate">
                {event?.createdBy?.username || "—"}
              </div>
              <div className="text-xs text-slate-500">Created: {formattedCreatedAt}</div>
            </div>

            <a
              href={eventLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold text-white
                         bg-linear-to-r from-indigo-600 to-purple-600
                         hover:from-indigo-700 hover:to-purple-700 transition
                         focus:outline-none focus:ring-4 focus:ring-indigo-200/70"
            >
              View
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Event;
