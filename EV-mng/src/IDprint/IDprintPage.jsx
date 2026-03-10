import React, { useState, useRef, useContext, useEffect } from "react";
import { baseURL } from "../constant/url.js";
import { BiQrScan } from "react-icons/bi";
import { scanner } from "../util/Functionalities.jsx";
import { useReactToPrint } from "react-to-print";
import toast from "react-hot-toast";
import { EventContext } from "../context/eventContext.jsx";

const IDprintPage = () => {
  const { eventDetail } = useContext(EventContext);

  const [id, setId] = useState("");
  const [QRimg, setQRimg] = useState("");
  const [detail, setDetail] = useState({});
  const [isThere, setIsThere] = useState("");

  // ✅ overlay scanner
  const [openScanner, setOpenScanner] = useState(false);
  const cleanupRef = useRef(null);

  const inputRef = useRef(null);
  const printRef = useRef(null);

  const scannerRef = useRef(null);
  const qrCodeRegionId = "qr-reader-print";

  const handleSearch = async () => {
    if (!id) {
      toast.error("no id entered");
      setIsThere("");
      return;
    }

    try {
      const res = await fetch(
        `${baseURL}/api/provider/${eventDetail?.event?._id || "test"}/printid/${id}`,
        {
          method: "GET",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
        }
      );

      const participant = await res.json();
      if (!res.ok) throw new Error(participant.error || "data not found");

      setDetail(participant);
      setIsThere(participant.name);

      const img = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${id}`;
      setQRimg(img);
    } catch (err) {
      console.log("IDprint: "+err);
      toast.error("data not found");
      setIsThere("");
    }
  };

  const stopScanner = async () => {
    try {
      await cleanupRef.current?.();
    } catch (err){
      console.log("stopscanner: "+err);
    }
    cleanupRef.current = null;
  };

  const openScan = async () => {
    setOpenScanner(true);

    // ✅ start in user gesture
    const el = document.getElementById(qrCodeRegionId);
    if (el) el.innerHTML = "";

    await stopScanner();
    cleanupRef.current = scanner(scannerRef, qrCodeRegionId, setId);
  };

  const closeScan = async () => {
    await stopScanner();
    setOpenScanner(false);
  };

  // close overlay automatically after scan fills ID (optional nice UX)
  useEffect(() => {
    if (!openScanner) return;
    if (!id) return;

    (async () => {
      await closeScan();
      inputRef.current?.focus();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // cleanup on unmount
  useEffect(() => {
    return () => {
      stopScanner();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePrint = async () => {
    if (isThere === "") {
      toast("Nothing to print");
      return;
    }

    try {
      print();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const print = useReactToPrint({
    contentRef: printRef,
    onAfterPrint: () => {
      toast.success("done ✔");
      setId("");
      setQRimg("");
      setDetail({});
      setIsThere("");
      inputRef.current?.focus();
    },
  });

  return (
    <div className="relative min-h-dvh overflow-hidden bg-slate-950 text-white px-4 py-10">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-linear-to-br from-slate-900 via-indigo-900 to-slate-950" />
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-indigo-400/10 blur-3xl" />
      </div>

      {/* ✅ Full-screen scanner overlay (Attendance-style) */}
      <div
        className={`fixed inset-0 z-999 bg-black text-white transition ${
          openScanner ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="absolute top-0 left-0 right-0 z-10 p-4">
          <div className="mx-auto max-w-xl rounded-2xl bg-black/60 backdrop-blur border border-white/10 px-4 py-3 flex items-center justify-between">
            <div className="font-extrabold flex items-center gap-2">
              <BiQrScan className="text-xl" /> Scan ID
            </div>
            <button
              type="button"
              onClick={closeScan}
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

      {/* Content */}
      <div className="relative mx-auto w-full max-w-5xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Print Participant ID
          </h1>
          <p className="mt-2 text-sm sm:text-base text-white/70">
            Scan or enter an ID, preview details, then print.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
          {/* Left: Actions */}
          <div className="rounded-3xl bg-white/10 backdrop-blur-xl border border-white/15 shadow-2xl overflow-hidden">
            <div className="px-6 sm:px-8 py-6 border-b border-white/10 bg-white/5">
              <h2 className="text-lg font-extrabold">Find Participant</h2>
              <p className="text-xs text-white/60 mt-1">
                Use Scan for faster input (best on mobile).
              </p>
            </div>

            <div className="px-6 sm:px-8 py-7 space-y-5">
              {/* Input + scan */}
              <div className="form-control">
                <label htmlFor="Printid" className="label pb-2">
                  <span className="label-text font-semibold text-white/90">
                    Participant ID
                  </span>
                </label>

                <div className="flex gap-3">
                  <input
                    type="text"
                    id="Printid"
                    value={id}
                    onChange={(e) => setId(e.target.value)}
                    ref={inputRef}
                    placeholder="Enter ID"
                    className="flex-1 h-12 rounded-2xl bg-white/10 px-4 text-white placeholder:text-white/50
                               border border-white/15 shadow-sm
                               focus:outline-none focus:ring-4 focus:ring-indigo-300/20 focus:border-indigo-300/50
                               transition"
                  />

                  <button
                    type="button"
                    onClick={openScan}
                    className="h-12 w-12 rounded-2xl grid place-items-center
                               bg-white text-slate-900 hover:bg-white/95 transition
                               focus:outline-none focus:ring-4 focus:ring-white/30"
                    aria-label="Scan QR"
                    title="Scan QR"
                  >
                    <BiQrScan className="text-2xl" />
                  </button>
                </div>

                <div className="mt-2 flex items-center justify-between text-xs text-white/60">
                  <span>Tip: Scan is fastest</span>
                  <button
                    type="button"
                    onClick={() => setId("")}
                    className="hover:text-white transition"
                  >
                    Clear
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleSearch}
                  className="h-12 rounded-2xl font-extrabold tracking-wide text-white
                             bg-linear-to-r from-indigo-500 to-blue-500
                             hover:from-indigo-600 hover:to-blue-600
                             active:scale-[0.99] transition
                             shadow-lg shadow-indigo-500/20
                             focus:outline-none focus:ring-4 focus:ring-indigo-200/30"
                >
                  Search
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="h-12 rounded-2xl font-extrabold tracking-wide text-white
                             bg-linear-to-r from-emerald-500 to-teal-500
                             hover:from-emerald-600 hover:to-teal-600
                             active:scale-[0.99] transition
                             shadow-lg shadow-emerald-500/20
                             focus:outline-none focus:ring-4 focus:ring-emerald-200/30"
                >
                  Print
                </button>
              </div>

              {/* Status */}
              <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <div className="text-xs text-white/60">Status</div>
                <div className="font-semibold text-white">
                  {isThere ? `Found: ${isThere}` : "No participant loaded"}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Preview */}
          <div className="rounded-3xl bg-white/10 backdrop-blur-xl border border-white/15 shadow-2xl overflow-hidden">
            <div className="px-6 sm:px-8 py-6 border-b border-white/10 bg-white/5">
              <h2 className="text-lg font-extrabold">Preview</h2>
              <p className="text-xs text-white/60 mt-1">
                Confirm details before printing.
              </p>
            </div>

            <div className="px-6 sm:px-8 py-7">
              {!isThere ? (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
                  <p className="text-white font-semibold">No preview yet</p>
                  <p className="mt-2 text-sm text-white/60">
                    Search a participant ID to see the preview here.
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-start">
                    <div className="rounded-2xl bg-white p-3">
                      <img
                        src={QRimg}
                        alt={id}
                        className="w-36 h-36 object-contain"
                      />
                    </div>

                    <div className="flex-1 space-y-2">
                      <div className="text-xs text-white/60">Name</div>
                      <div className="text-lg font-extrabold">{detail?.name}</div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                        <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                          <div className="text-xs text-white/60">Reg No</div>
                          <div className="font-semibold">{detail?.regno || "—"}</div>
                        </div>
                        <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                          <div className="text-xs text-white/60">Phone</div>
                          <div className="font-semibold">{detail?.phone || "—"}</div>
                        </div>
                        <div className="rounded-xl bg-white/5 border border-white/10 p-3 sm:col-span-2">
                          <div className="text-xs text-white/60">College</div>
                          <div className="font-semibold">{detail?.college || "—"}</div>
                        </div>
                        <div className="rounded-xl bg-white/5 border border-white/10 p-3 sm:col-span-2">
                          <div className="text-xs text-white/60">Email</div>
                          <div className="font-semibold break-all">{detail?.email || "—"}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 text-xs text-white/50">
                    Tip: Tap <span className="text-white font-semibold">Print</span> once verified.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Hidden print content */}
        <div className="hidden">
          <div ref={printRef} className="p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Participant Details
            </h2>
            <img src={QRimg} alt={id} className="w-32 h-32 mb-4" />
            <p className="text-gray-700">Name: {detail.name}</p>
            <p className="text-gray-700">Reg No: {detail?.regno}</p>
            <p className="text-gray-700">Phone: {detail.phone}</p>
            <p className="text-gray-700">College: {detail.college}</p>
            <p className="text-gray-700">Email: {detail.email}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IDprintPage;
