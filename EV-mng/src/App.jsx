import React, { useMemo, useState } from "react";
import { Route, Routes, Outlet, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";

import HomePage from "./HomePage";
import IDprintPage from "./IDprint/IDprintPage.jsx";
import QRscan from "./IDprint/QRscan.jsx";
import AttendanceEvent from "./Register/AttendanceEvent.jsx";
import { EventContext } from "./context/eventContext.jsx";
import RegisterForm from "./Register/RegisterForm.jsx";
import { baseURL } from "./constant/url.js";
import AccessGate from "./components/AccessGate.jsx";

const ProtectedManagerRoute = ({ children }) => {
  const { managerAccess } = React.useContext(EventContext);

  if (!managerAccess) {
    return (
      <AccessGate
        title="Manager verification required"
        description="Attendance and ID printing are protected for this event."
      />
    );
  }

  return children;
};

const EventLayout = () => {
  const { evid } = useParams();
  const storageKey = `ev-mng-access:${evid}`;
  const [managerAccess, setManagerAccess] = useState(
    () => sessionStorage.getItem(storageKey) === "granted"
  );

  const { data: eventDetail, isLoading, error } = useQuery({
    queryKey: ["eventDetails", evid],
    queryFn: async () => {
      const response = await fetch(`${baseURL}/api/event/${evid}`, {
        method: "GET",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to fetch event details");
      return data;
    },
    enabled: !!evid,
    retry: false,
  });

  const unlockManager = (value) => {
    return fetch(`${baseURL}/api/event/${evid}/access`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: value }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "access denied");
        }
        sessionStorage.setItem(storageKey, "granted");
        setManagerAccess(true);
        return true;
      })
      .catch(() => false);
  };

  const lockManager = () => {
    sessionStorage.removeItem(storageKey);
    setManagerAccess(false);
  };

  const providerValue = useMemo(
    () => ({
      eventDetail,
      managerAccess,
      unlockManager,
      lockManager,
    }),
    [eventDetail, managerAccess]
  );

  if (isLoading) {
    return (
      <div className="min-h-dvh bg-[#f6f7fb] px-5 py-10 text-[#1f2937]">
        <div className="mx-auto max-w-md rounded-[28px] border border-white/70 bg-white/85 p-6 text-center shadow-[0_20px_55px_rgba(15,23,42,0.10)] backdrop-blur">
          <div className="mx-auto h-12 w-12 animate-pulse rounded-2xl bg-[#ffd7d2]" />
          <p className="mt-4 text-sm font-medium text-[#6b7280]">Loading event details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-dvh bg-[#f6f7fb] px-5 py-10 text-[#1f2937]">
        <div className="mx-auto max-w-md rounded-[28px] border border-[#f2c9c5] bg-white p-6 text-center shadow-[0_20px_55px_rgba(15,23,42,0.08)]">
          <p className="text-sm font-semibold text-[#9f2f21]">Error: {error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <EventContext.Provider value={providerValue}>
      <div className="h-dvh overflow-hidden bg-[#f5f6fb] text-[#1f2937]">
        <div className="pointer-events-none fixed inset-0">
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#fffaf5_0%,#f6f7fb_45%,#eef3f8_100%)]" />
          <div className="absolute -top-20 left-1/2 h-60 w-60 -translate-x-1/2 rounded-full bg-[#ffd9c7]/50 blur-3xl" />
          <div className="absolute right-[-80px] top-[35%] h-56 w-56 rounded-full bg-[#d9ebff]/60 blur-3xl" />
          <div className="absolute bottom-[-70px] left-[-40px] h-48 w-48 rounded-full bg-[#dff4ea]/70 blur-3xl" />
        </div>

        <header className="fixed top-0 left-0 z-50 w-full border-b border-white/65 bg-white/78 backdrop-blur-xl">
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-center px-4 text-[13px] font-bold uppercase tracking-[0.22em] text-[#475569] sm:text-sm">
            {import.meta.env.VITE_HEADER_NAME || "EVENT MANAGEMENT SYSTEM"}
          </div>
        </header>

        <main className="h-dvh pt-14 pb-14">
          <div className="relative h-full overflow-y-auto">
            <Outlet />
          </div>
        </main>

        <footer className="fixed bottom-0 left-0 z-50 w-full border-t border-white/65 bg-white/80 backdrop-blur-xl">
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-center px-4 text-center text-[12px] font-semibold uppercase tracking-[0.18em] text-[#64748b] sm:text-sm">
            {eventDetail?.event?.eventName || "NAME OF EVENT"}
          </div>
        </footer>
      </div>
    </EventContext.Provider>
  );
};

const App = () => {
  return (
    <>
      <Routes>
        <Route path="/:evid" element={<EventLayout />}>
          <Route index element={<HomePage />} />
          <Route
            path="printid"
            element={
              <ProtectedManagerRoute>
                <IDprintPage />
              </ProtectedManagerRoute>
            }
          />
          <Route path="register" element={<RegisterForm />} />
          <Route
            path="attendance"
            element={
              <ProtectedManagerRoute>
                <AttendanceEvent />
              </ProtectedManagerRoute>
            }
          />
          <Route
            path="qrscan"
            element={
              <ProtectedManagerRoute>
                <QRscan />
              </ProtectedManagerRoute>
            }
          />
          <Route path="*" element={<div>404 - Page Not Found</div>} />
        </Route>
        <Route path="*" element={<div>404 - Page Not Found</div>} />
      </Routes>
      <Toaster />
    </>
  );
};

export default App;
