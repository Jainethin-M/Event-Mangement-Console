import React, { useState, useRef, useEffect, useContext, useMemo } from "react";
import { baseURL, eventURL } from "../constant/url.js";
import toast from "react-hot-toast";

import { BiQrScan } from "react-icons/bi";
import { EventContext } from "../context/eventContext.jsx";

// ✅ IMPORTANT: you forgot this import
import { scanner } from "../util/Functionalities.jsx";

const AttendanceEvent = () => {
  const { eventDetail } = useContext(EventContext);

  const [id, setId] = useState("");
  const [event, setEvent] = useState("");
  const [recent, setRecent] = useState([]);
  const [isPosting, setIsPosting] = useState(false);

  // ✅ Scanner overlay
  const [openScanner, setOpenScanner] = useState(false);
  const [scanned, setScanned] = useState("");
  const scannerRef = useRef(null);

  // ✅ Keep the scanner region stable
  const qrCodeRegionId = "qr-attendance-full";
  const cleanupRef = useRef(null);

  // ✅ Auto-close toggle (6 seconds)
  const [autoCloseScan, setAutoCloseScan] = useState(true);
  const autoCloseTimerRef = useRef(null);

  const events = eventDetail?.event?.subEvents || [];

  const inputRef = useRef();
  const eventRef = useRef();

  // ---- helpers: beep + vibrate ----
  const feedback = () => {
    if (navigator.vibrate) navigator.vibrate([60, 30, 60]);

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g);
      g.connect(ctx.destination);
      o.type = "sine";
      o.frequency.value = 880;
      g.gain.value = 0.05;
      o.start();
      setTimeout(() => {
        o.stop();
        ctx.close();
      }, 120);
    } catch (err){
      console.log("beep: "+err);
    }
  };

  const outNotify = (status) => {
    if (status.kit) return toast(`its ${status.kit}'s kit`);
    if (status.food) return toast(`its ${status.food}'s food`);
    if (status.msg) return toast(status.msg);

    toast.success("registered : " + status.added);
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
    const usedId = (overrideId ?? id)?.trim();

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

  // ✅ Auto-add rule
  const shouldAutoAdd = useMemo(() => {
    const v = id.trim();
    return v.length >= 6 && !/\s/.test(v);
  }, [id]);

  // ✅ Auto-add debounce
  const lastAutoIdRef = useRef("");
  useEffect(() => {
    if (!event) return;
    if (!shouldAutoAdd) return;
    if (isPosting) return;

    const v = id.trim();
    if (!v) return;
    if (lastAutoIdRef.current === v) return;

    const t = setTimeout(() => {
      lastAutoIdRef.current = v;
      handleAdd(v);
    }, 350);

    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, event, shouldAutoAdd, isPosting]);

  // ---------- Scanner controls ----------
  const clearAutoCloseTimer = () => {
    if (autoCloseTimerRef.current) {
      clearTimeout(autoCloseTimerRef.current);
      autoCloseTimerRef.current = null;
    }
  };

  const stopScanner = async () => {
    clearAutoCloseTimer();

    try {
      await cleanupRef.current?.(); // your scanner util returns cleanup
    } catch (err){
      console.log("stopscanner: "+err);
    }
    cleanupRef.current = null;
  };

  const closeScanner = async () => {
    await stopScanner();
    setOpenScanner(false);
  };

  const openScan = async () => {
    // must have event selected? optional. If you want to enforce:
    // if (!event) { toast.error("select event first"); eventRef.current?.focus(); return; }

    setScanned("");
    setOpenScanner(true);

    // ✅ IMPORTANT: do NOT use setTimeout here (breaks user gesture in some cases)
    // The overlay and container are already in DOM (we render it always below),
    // so we can start immediately.
    const el = document.getElementById(qrCodeRegionId);
    if (el) el.innerHTML = "";

    // stop any previous instance
    await stopScanner();

    // start scanner
    cleanupRef.current = scanner(scannerRef, qrCodeRegionId, setScanned);

    // ✅ auto-close only if toggle ON
    clearAutoCloseTimer();
    if (autoCloseScan) {
      autoCloseTimerRef.current = setTimeout(() => {
        closeScanner();
      }, 6000);
    }
  };

  // When scanned -> set id + close overlay
  useEffect(() => {
    if (!scanned) return;

    setId(scanned);
    pushRecent(scanned);

    (async () => {
      await closeScanner();
      setTimeout(() => inputRef.current?.focus(), 0);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scanned]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopScanner();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="relative min-h-full overflow-hidden px-4 py-8 text-white">
      {/* ✅ Scanner overlay: ALWAYS mounted (so camera can start immediately on click) */}
      <div
        className={`fixed inset-0 z-999 bg-black text-white transition ${
          openScanner ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="absolute top-0 left-0 right-0 z-10 p-4">
          <div className="mx-auto max-w-xl rounded-2xl bg-black/60 backdrop-blur border border-white/10 px-4 py-3 flex items-center justify-between">
            <div className="font-extrabold">Scan QR</div>

            <button
              type="button"
              onClick={closeScanner}
              className="rounded-xl px-3 py-2 text-sm font-semibold bg-white/10 border border-white/10 hover:bg-white/15 transition"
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

      {/* background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-linear-to-br from-slate-900 via-emerald-900 to-slate-950" />
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-3xl">
        <div className="mb-6 text-center">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Attendance
          </h1>
          <p className="mt-2 text-sm text-white/70">
            Scan QR or type ID, select event, then add.
          </p>
        </div>

        <div className="rounded-3xl bg-white/10 backdrop-blur-xl border border-white/15 shadow-2xl overflow-hidden">
          {/* top bar */}
          <div className="px-6 sm:px-8 py-6 border-b border-white/10 bg-white/5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-white/60">Selected</div>
                <div className="text-lg font-extrabold">{event || "—"}</div>
              </div>

              <button
                type="button"
                onClick={openScan}
                className="inline-flex items-center gap-2 rounded-2xl px-4 py-2 font-semibold
                           bg-white text-slate-900 hover:bg-white/95 transition
                           focus:outline-none focus:ring-4 focus:ring-white/30"
              >
                <BiQrScan className="text-xl" />
                Scan
              </button>
            </div>

            {/* Toggle row */}
            <div className="mt-3 flex items-center justify-between text-xs">
              <span className="text-white/70">
                Scanner auto-close after{" "}
                <span className="font-bold text-white">6s</span>
              </span>

              <button
                type="button"
                onClick={() => setAutoCloseScan((v) => !v)}
                className={`rounded-full px-3 py-1.5 font-semibold border transition
                  ${
                    autoCloseScan
                      ? "bg-emerald-500/20 border-emerald-300/30 text-emerald-100"
                      : "bg-white/10 border-white/10 text-white/80 hover:bg-white/15"
                  }`}
              >
                {autoCloseScan ? "Auto Close: ON" : "Auto Close: OFF"}
              </button>
            </div>
          </div>

          <div className="px-6 sm:px-8 py-7 space-y-5">
            {/* ID input */}
            <div className="form-control">
              <label htmlFor="id" className="label pb-2">
                <span className="label-text font-semibold text-white/90">
                  Participant ID
                </span>
              </label>

              <input
                id="id"
                type="text"
                onChange={(e) => setId(e.target.value)}
                value={id}
                ref={inputRef}
                placeholder="Enter / scan ID"
                className="w-full h-12 rounded-2xl bg-white/10 px-4 text-white placeholder:text-white/50
                           border border-white/15 shadow-sm
                           focus:outline-none focus:border-emerald-300/60 focus:ring-4 focus:ring-emerald-300/20
                           transition"
              />

              <div className="mt-2 flex items-center justify-between text-xs text-white/60">
                <span>
                  Auto-add:{" "}
                  <span className={shouldAutoAdd ? "text-emerald-300" : "text-white/50"}>
                    {shouldAutoAdd ? "Ready" : "Waiting…"}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setId("")}
                  className="hover:text-white transition"
                >
                  Clear
                </button>
              </div>
            </div>

            {/* Event select */}
            <div className="form-control">
              <label htmlFor="event" className="label pb-2">
                <span className="label-text font-semibold text-white/90">
                  Select Event
                </span>
              </label>

              <select
                name="event"
                id="event"
                ref={eventRef}
                value={event}
                onChange={(e) => setEvent(e.target.value)}
                className="w-full h-12 rounded-2xl bg-white/10 px-4 pr-10 text-white
                           border border-white/15 shadow-sm
                           focus:outline-none focus:border-emerald-300/60 focus:ring-4 focus:ring-emerald-300/20
                           transition"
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
                  <option value="food" className="text-slate-900">food</option>
                  <option value="kit" className="text-slate-900">kit</option>
                </optgroup>
              </select>

              <p className="mt-2 text-xs text-white/60">
                Tip: choose “food/kit” for distribution tracking.
              </p>
            </div>

            {/* Add button */}
            <button
              type="button"
              onClick={() => handleAdd()}
              disabled={isPosting}
              className="w-full rounded-2xl py-3.5 font-extrabold tracking-wide text-white
                         bg-linear-to-r from-emerald-500 to-teal-500
                         hover:from-emerald-600 hover:to-teal-600
                         disabled:opacity-60 disabled:cursor-not-allowed
                         active:scale-[0.99] transition
                         shadow-lg shadow-emerald-500/20
                         focus:outline-none focus:ring-4 focus:ring-emerald-200/40"
            >
              {isPosting ? "ADDING..." : "ADD"}
            </button>

            {/* Recent */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">Recent</p>
                <button
                  type="button"
                  onClick={() => setRecent([])}
                  className="text-xs text-white/60 hover:text-white transition"
                >
                  Clear list
                </button>
              </div>

              {recent.length === 0 ? (
                <p className="mt-2 text-xs text-white/60">No scans yet. Use the Scan button.</p>
              ) : (
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {recent.map((x) => (
                    <button
                      key={x}
                      type="button"
                      onClick={() => setId(x)}
                      className="text-left rounded-xl px-3 py-2 bg-white/10 border border-white/10
                                 hover:bg-white/15 transition"
                    >
                      <div className="text-xs text-white/60">ID</div>
                      <div className="font-semibold">{x}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <p className="text-center text-xs text-white/50">
              Best experience on mobile. Allow camera permission for scanning.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceEvent;
