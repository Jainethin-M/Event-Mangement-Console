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
      setQRimg(`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${id}`);
    } catch (err) {
      console.log("IDprint: " + err);
      toast.error("data not found");
      setIsThere("");
    }
  };

  const stopScanner = async () => {
    try {
      await cleanupRef.current?.();
    } catch (err) {
      console.log("stopscanner: " + err);
    }
    cleanupRef.current = null;
  };

  const openScan = async () => {
    setOpenScanner(true);

    const el = document.getElementById(qrCodeRegionId);
    if (el) el.innerHTML = "";

    await stopScanner();
    cleanupRef.current = scanner(scannerRef, qrCodeRegionId, setId);
  };

  const closeScan = async () => {
    await stopScanner();
    setOpenScanner(false);
  };

  useEffect(() => {
    if (!openScanner || !id) return;

    (async () => {
      await closeScan();
      inputRef.current?.focus();
    })();
  }, [id, openScanner]);

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  const print = useReactToPrint({
    contentRef: printRef,
    onAfterPrint: () => {
      toast.success("Print completed");
      setId("");
      setQRimg("");
      setDetail({});
      setIsThere("");
      inputRef.current?.focus();
    },
  });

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

  return (
    <div className="relative min-h-dvh overflow-hidden px-4 py-8 text-[#1f2937]">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#fffaf5_0%,#f6f7fb_50%,#edf4fb_100%)]" />
        <div className="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#ffd7c3]/55 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-[#d5ebff]/75 blur-3xl" />
      </div>

      <div
        className={`fixed inset-0 z-50 bg-black text-white transition ${
          openScanner ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div className="absolute top-0 left-0 right-0 z-10 p-4">
          <div className="mx-auto flex max-w-xl items-center justify-between rounded-2xl border border-white/10 bg-black/60 px-4 py-3 backdrop-blur">
            <div className="flex items-center gap-2 font-extrabold">
              <BiQrScan className="text-xl" /> Scan ID
            </div>
            <button
              type="button"
              onClick={closeScan}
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

      <div className="relative mx-auto w-full max-w-5xl">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#1f2937] sm:text-4xl">
            Print Participant ID
          </h1>
          <p className="mt-2 text-sm text-[#66758a] sm:text-base">
            Scan or enter an ID, preview details, then print.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
          <div className="overflow-hidden rounded-[30px] border border-white/70 bg-white/90 shadow-[0_26px_60px_rgba(15,23,42,0.10)] backdrop-blur-xl">
            <div className="border-b border-[#edf0f4] bg-[linear-gradient(135deg,#fff4eb_0%,#fffaf7_60%,#f5fbff_100%)] px-6 py-6 sm:px-8">
              <h2 className="text-lg font-extrabold text-[#1f2937]">Find Participant</h2>
              <p className="mt-1 text-xs text-[#6f7d8d]">
                Use Scan for faster input when working from mobile.
              </p>
            </div>

            <div className="space-y-5 px-6 py-7 sm:px-8">
              <div className="form-control">
                <label htmlFor="Printid" className="label pb-2">
                  <span className="label-text font-semibold text-[#32404e]">Participant ID</span>
                </label>

                <div className="flex gap-3">
                  <input
                    type="text"
                    id="Printid"
                    value={id}
                    onChange={(e) => setId(e.target.value)}
                    ref={inputRef}
                    placeholder="Enter ID"
                    className="h-12 flex-1 rounded-2xl border border-[#dde4eb] bg-[#fbfcfe] px-4 text-[#1f2937] placeholder:text-[#94a3b8] shadow-sm transition focus:border-[#7ca0b9] focus:outline-none focus:ring-4 focus:ring-[#d8e4ec]"
                  />

                  <button
                    type="button"
                    onClick={openScan}
                    className="grid h-12 w-12 place-items-center rounded-2xl bg-[#1f2937] text-white transition hover:bg-[#111827] focus:outline-none focus:ring-4 focus:ring-[#d9dfe7]"
                    aria-label="Scan QR"
                    title="Scan QR"
                  >
                    <BiQrScan className="text-2xl" />
                  </button>
                </div>

                <div className="mt-2 flex items-center justify-between text-xs text-[#6f7d8d]">
                  <span>Tip: Scan is fastest</span>
                  <button
                    type="button"
                    onClick={() => setId("")}
                    className="transition hover:text-[#1f2937]"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleSearch}
                  className="h-12 rounded-2xl bg-[#1f2937] font-extrabold tracking-wide text-white transition hover:bg-[#111827] active:scale-[0.99] focus:outline-none focus:ring-4 focus:ring-[#d9dfe7]"
                >
                  Search
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="h-12 rounded-2xl bg-[linear-gradient(135deg,#ff9e7a_0%,#ff7d6b_45%,#f26a7d_100%)] font-extrabold tracking-wide text-white shadow-lg shadow-[#ff8c7b]/20 transition hover:brightness-[0.98] active:scale-[0.99] focus:outline-none focus:ring-4 focus:ring-[#ffd7cf]"
                >
                  Print
                </button>
              </div>

              <div className="rounded-[24px] border border-[#edf0f4] bg-[#fbfcfe] px-4 py-3">
                <div className="text-xs text-[#6f7d8d]">Status</div>
                <div className="font-semibold text-[#1f2937]">
                  {isThere ? `Found: ${isThere}` : "No participant loaded"}
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-[30px] border border-white/70 bg-white/90 shadow-[0_26px_60px_rgba(15,23,42,0.10)] backdrop-blur-xl">
            <div className="border-b border-[#edf0f4] bg-[linear-gradient(135deg,#fff4eb_0%,#fffaf7_60%,#f5fbff_100%)] px-6 py-6 sm:px-8">
              <h2 className="text-lg font-extrabold text-[#1f2937]">Preview</h2>
              <p className="mt-1 text-xs text-[#6f7d8d]">Confirm details before printing.</p>
            </div>

            <div className="px-6 py-7 sm:px-8">
              {!isThere ? (
                <div className="rounded-[24px] border border-[#edf0f4] bg-[#fbfcfe] p-6 text-center">
                  <p className="font-semibold text-[#1f2937]">No preview yet</p>
                  <p className="mt-2 text-sm text-[#6f7d8d]">
                    Search a participant ID to see the preview here.
                  </p>
                </div>
              ) : (
                <div className="rounded-[24px] border border-[#edf0f4] bg-[#fbfcfe] p-5">
                  <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
                    <div className="rounded-2xl bg-white p-3 shadow-sm">
                      <img src={QRimg} alt={id} className="h-36 w-36 object-contain" />
                    </div>

                    <div className="flex-1 space-y-2">
                      <div className="text-xs text-[#6f7d8d]">Name</div>
                      <div className="text-lg font-extrabold text-[#1f2937]">{detail?.name}</div>

                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="rounded-xl border border-[#e7ebf0] bg-white p-3">
                          <div className="text-xs text-[#6f7d8d]">Reg No</div>
                          <div className="font-semibold text-[#1f2937]">{detail?.regno || "-"}</div>
                        </div>
                        <div className="rounded-xl border border-[#e7ebf0] bg-white p-3">
                          <div className="text-xs text-[#6f7d8d]">Phone</div>
                          <div className="font-semibold text-[#1f2937]">{detail?.phone || "-"}</div>
                        </div>
                        <div className="rounded-xl border border-[#e7ebf0] bg-white p-3 sm:col-span-2">
                          <div className="text-xs text-[#6f7d8d]">College</div>
                          <div className="font-semibold text-[#1f2937]">{detail?.college || "-"}</div>
                        </div>
                        <div className="rounded-xl border border-[#e7ebf0] bg-white p-3 sm:col-span-2">
                          <div className="text-xs text-[#6f7d8d]">Email</div>
                          <div className="break-all font-semibold text-[#1f2937]">
                            {detail?.email || "-"}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 text-xs text-[#7b8896]">
                    Tip: Tap <span className="font-semibold text-[#1f2937]">Print</span> once verified.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="hidden">
          <div ref={printRef} className="p-6">
            <h2 className="mb-4 text-xl font-semibold text-gray-800">Participant Details</h2>
            <img src={QRimg} alt={id} className="mb-4 h-32 w-32" />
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
