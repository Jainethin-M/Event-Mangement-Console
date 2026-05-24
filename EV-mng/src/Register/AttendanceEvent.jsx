import React, { useState, useRef, useEffect, useContext, useMemo } from "react";
import { baseURL, eventURL } from "../constant/url.js";
import toast from "react-hot-toast";
import { BiQrScan } from "react-icons/bi";
import { EventContext } from "../context/eventContext.jsx";
import { scanner } from "../util/Functionalities.jsx";

const AttendanceEvent = () => {
  const { eventDetail } = useContext(EventContext);
  const [id, setId] = useState("");
  const [event, setEvent] = useState("");
  const [recent, setRecent] = useState([]);
  const [isPosting, setIsPosting] = useState(false);
  const [openScanner, setOpenScanner] = useState(false);
  const [scanned, setScanned] = useState("");
  const [autoCloseScan, setAutoCloseScan] = useState(true);

  const scannerRef = useRef(null);
  const cleanupRef = useRef(null);
  const autoCloseTimerRef = useRef(null);
  const inputRef = useRef();
  const eventRef = useRef();
  const qrCodeRegionId = "qr-attendance-full";

  const events = eventDetail?.event?.subEvents || [];

  const feedback = () => {
    if (navigator.vibrate) navigator.vibrate([60, 30, 60]);
  };

  const outNotify = (status) => {
    if (status.kit) return toast(`its ${status.kit}'s kit`);
    if (status.food) return toast(`its ${status.food}'s food`);
    if (status.msg) return toast(status.msg);

    toast.success(`registered : ${status.added}`);
    feedback();
  };

  const pushRecent = (val) => {
    if (!val) return;
    setRecent((prev) => {
      const next = [val, ...prev.filter((x) => x !== val)];
      return next.slice(0, 5);
    });
  };

  const handleAdd = async (overrideId) => {
    const usedId = (overrideId ?? id)?.trim().toUpperCase();

    if (!event) {
      toast.error("select event");
      eventRef.current?.focus();
      return;
    }
    if (!usedId) {
      toast.error("enter ID");
      inputRef.current?.focus();
      return;
    }
    if (isPosting) return;

    try {
      setIsPosting(true);

      const res = await fetch(
        `${baseURL}/api/event/${eventDetail?.event?._id || eventURL}/${event}/${usedId}`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
        }
      );

      const status = await res.json();
      if (!res.ok) throw new Error(status.error || "participant not found");

      outNotify(status);
      pushRecent(usedId);
      setId("");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsPosting(false);
      inputRef.current?.focus();
    }
  };

  const shouldAutoAdd = useMemo(() => {
    const value = id.trim();
    return value.length >= 6 && !/\s/.test(value);
  }, [id]);

  const lastAutoIdRef = useRef("");
  useEffect(() => {
    if (!event || !shouldAutoAdd || isPosting) return;

    const value = id.trim().toUpperCase();
    if (!value || lastAutoIdRef.current === value) return;

    const timer = setTimeout(() => {
      lastAutoIdRef.current = value;
      handleAdd(value);
    }, 350);

    return () => clearTimeout(timer);
  }, [id, event, shouldAutoAdd, isPosting]);

  const clearAutoCloseTimer = () => {
    if (autoCloseTimerRef.current) {
      clearTimeout(autoCloseTimerRef.current);
      autoCloseTimerRef.current = null;
    }
  };

  const stopScanner = async () => {
    clearAutoCloseTimer();
    try {
      await cleanupRef.current?.();
    } catch (err) {
      console.log("stopscanner: " + err);
    }
    cleanupRef.current = null;
  };

  const closeScanner = async () => {
    await stopScanner();
    setOpenScanner(false);
  };

  const openScan = async () => {
    setScanned("");
    setOpenScanner(true);

    const el = document.getElementById(qrCodeRegionId);
    if (el) el.innerHTML = "";

    await stopScanner();
    cleanupRef.current = scanner(scannerRef, qrCodeRegionId, setScanned);

    clearAutoCloseTimer();
    if (autoCloseScan) {
      autoCloseTimerRef.current = setTimeout(() => {
        closeScanner();
      }, 6000);
    }
  };

  useEffect(() => {
    if (!scanned) return;

    const normalized = scanned.trim().toUpperCase();
    setId(normalized);
    pushRecent(normalized);

    (async () => {
      await closeScanner();
      setTimeout(() => inputRef.current?.focus(), 0);
    })();
  }, [scanned]);

  useEffect(() => () => {
    stopScanner();
  }, []);

  return (
    <div className="relative min-h-full overflow-hidden px-4 py-8 text-[#1f2937]">
      <div
        className={`fixed inset-0 z-50 bg-black text-white transition ${
          openScanner ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div className="absolute top-0 left-0 right-0 z-10 p-4">
          <div className="mx-auto flex max-w-xl items-center justify-between rounded-2xl border border-white/10 bg-black/60 px-4 py-3 backdrop-blur">
            <div className="font-extrabold">Scan QR</div>
            <button
              type="button"
              onClick={closeScanner}
              className="rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm font-semibold transition hover:bg-white/15"
            >
              Close
            </button>
          </div>
        </div>

        <div className="absolute inset-0">
          <div
            ref={scannerRef}
            id={qrCodeRegionId}
            className="h-full w-full bg-black [&_video]:h-full [&_video]:w-full [&_video]:object-contain"
          />
        </div>

        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="h-64 w-64 rounded-3xl border-2 border-white/40 shadow-[0_0_0_9999px_rgba(0,0,0,0.40)]" />
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#fffaf5_0%,#f6f7fb_50%,#edf4fb_100%)]" />
        <div className="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#ffd7c3]/55 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-[#d5ebff]/75 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-3xl">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#1f2937] sm:text-3xl">
            Attendance
          </h1>
          <p className="mt-2 text-sm text-[#66758a]">
            Scan QR or type ID, select event, then add.
          </p>
        </div>

        <div className="overflow-hidden rounded-[30px] border border-white/70 bg-white/90 shadow-[0_26px_60px_rgba(15,23,42,0.10)] backdrop-blur-xl">
          <div className="border-b border-[#edf0f4] bg-[linear-gradient(135deg,#fff4eb_0%,#fffaf7_60%,#f5fbff_100%)] px-6 py-6 sm:px-8">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-[#7b8896]">Selected</div>
                <div className="text-lg font-extrabold text-[#1f2937]">{event || "-"}</div>
              </div>

              <button
                type="button"
                onClick={openScan}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#1f2937] px-4 py-2 font-semibold text-white transition hover:bg-[#111827] focus:outline-none focus:ring-4 focus:ring-[#d9dfe7]"
              >
                <BiQrScan className="text-xl" />
                Scan
              </button>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs">
              <span className="text-[#6f7d8d]">
                Scanner auto-close after <span className="font-bold text-[#1f2937]">6s</span>
              </span>

              <button
                type="button"
                onClick={() => setAutoCloseScan((value) => !value)}
                className={`rounded-full border px-3 py-1.5 font-semibold transition ${
                  autoCloseScan
                    ? "border-[#dcefe4] bg-[#eef8f1] text-[#2b7a4d]"
                    : "border-[#e4e8ee] bg-white text-[#64748b] hover:bg-[#f8fafc]"
                }`}
              >
                {autoCloseScan ? "Auto Close: ON" : "Auto Close: OFF"}
              </button>
            </div>
          </div>

          <div className="space-y-5 px-6 py-7 sm:px-8">
            <div className="form-control">
              <label htmlFor="id" className="label pb-2">
                <span className="label-text font-semibold text-[#32404e]">Participant ID</span>
              </label>

              <input
                id="id"
                type="text"
                onChange={(e) => setId(e.target.value.toUpperCase())}
                value={id}
                ref={inputRef}
                placeholder="Enter / scan ID"
                className="h-12 w-full rounded-2xl border border-[#dde4eb] bg-[#fbfcfe] px-4 text-[#1f2937] placeholder:text-[#94a3b8] shadow-sm transition focus:border-[#7ca0b9] focus:outline-none focus:ring-4 focus:ring-[#d8e4ec]"
              />

              <div className="mt-2 flex items-center justify-between text-xs text-[#6f7d8d]">
                <span>
                  Auto-add:{" "}
                  <span className={shouldAutoAdd ? "text-[#2b7a4d]" : "text-[#94a3b8]"}>
                    {shouldAutoAdd ? "Ready" : "Waiting..."}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setId("")}
                  className="transition hover:text-[#1f2937]"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="form-control">
              <label htmlFor="event" className="label pb-2">
                <span className="label-text font-semibold text-[#32404e]">Select Event</span>
              </label>

              <select
                name="event"
                id="event"
                ref={eventRef}
                value={event}
                onChange={(e) => setEvent(e.target.value)}
                className="h-12 w-full rounded-2xl border border-[#dde4eb] bg-[#fbfcfe] px-4 pr-10 text-[#1f2937] shadow-sm transition focus:border-[#7ca0b9] focus:outline-none focus:ring-4 focus:ring-[#d8e4ec]"
              >
                <option value="" className="text-slate-900">
                  --SELECT EVENT--
                </option>

                {events.length > 0 && (
                  <optgroup label="Events">
                    {events.map((eve, index) => (
                      <option value={eve.evName} key={index} className="text-slate-900">
                        {eve.evName || "Event"}
                      </option>
                    ))}
                  </optgroup>
                )}

                <optgroup label="Others">
                  <option value="food" className="text-slate-900">
                    food
                  </option>
                  <option value="kit" className="text-slate-900">
                    kit
                  </option>
                </optgroup>
              </select>

              <p className="mt-2 text-xs text-[#6f7d8d]">
                Tip: choose "food/kit" for distribution tracking.
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleAdd()}
              disabled={isPosting}
              className="w-full rounded-2xl bg-[linear-gradient(135deg,#ff9e7a_0%,#ff7d6b_45%,#f26a7d_100%)] py-3.5 font-extrabold tracking-wide text-white shadow-lg shadow-[#ff8c7b]/20 transition hover:brightness-[0.98] focus:outline-none focus:ring-4 focus:ring-[#ffd7cf] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPosting ? "ADDING..." : "ADD"}
            </button>

            <div className="rounded-[24px] border border-[#edf0f4] bg-[#fbfcfe] p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-[#1f2937]">Recent</p>
                <button
                  type="button"
                  onClick={() => setRecent([])}
                  className="text-xs text-[#6f7d8d] transition hover:text-[#1f2937]"
                >
                  Clear list
                </button>
              </div>

              {recent.length === 0 ? (
                <p className="mt-2 text-xs text-[#6f7d8d]">No scans yet. Use the Scan button.</p>
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {recent.map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setId(value)}
                      className="rounded-xl border border-[#e5eaf0] bg-white px-3 py-2 text-left transition hover:bg-[#f8fafc]"
                    >
                      <div className="text-xs text-[#6f7d8d]">ID</div>
                      <div className="font-semibold text-[#1f2937]">{value}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <p className="text-center text-xs text-[#7b8896]">
              Best experience on mobile. Allow camera permission for scanning.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceEvent;
