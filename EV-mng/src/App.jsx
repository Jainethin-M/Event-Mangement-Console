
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



const EventLayout = () => {
  const { evid } = useParams();

  const { data: eventDetail, isLoading, error } = useQuery({
    queryKey: ["eventDetails", evid],
    queryFn: async () => {
      if (import.meta.env.VITE_APP_ON == "test" && evid === "test") {
        return null;
      }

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

  if (isLoading) return <div className="min-h-dvh grid place-items-center">Loading event details...</div>;
  if (error) return <div className="min-h-dvh grid place-items-center">Error: {error.message}</div>;

 return (
  <EventContext.Provider value={{ eventDetail }}>
    <div className="h-dvh bg-slate-950 text-white overflow-hidden">
      <header className="fixed top-0 left-0 w-full z-50 bg-emerald-600 shadow-md">
        <div className="h-14 flex items-center justify-center px-4 text-sm sm:text-base font-extrabold tracking-wide">
          {import.meta.env.VITE_HEADER_NAME || "EVENT MANAGEMENT SYSTEM"}
        </div>
      </header>

      {/* ✅ exact remaining height */}
      <main className="pt-14 pb-14 h-dvh">
        <div className="h-full overflow-y-auto">
          <Outlet />
        </div>
      </main>


      <footer className="fixed bottom-0 left-0 w-full z-50 bg-emerald-500 shadow-md">
        <div className="h-14 flex items-center justify-center px-4 text-sm sm:text-base uppercase font-extrabold tracking-wide">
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
        {/* All event pages under /:evid */}
        <Route path="/:evid" element={<EventLayout />}>
          <Route index element={<HomePage />} />
          <Route path="printid" element={<IDprintPage />} />
          <Route path="register" element={<RegisterForm />} />
          <Route path="attendance" element={<AttendanceEvent />} />  
          <Route path="qrscan" element={<QRscan />} />
          <Route path="*" element={<div>404 - Page Not Found</div>} />
        </Route>
        <Route path="*" element={<div>404 - Page Not Found</div>} />
      </Routes>

      {/* Keep Toaster only once (global) */}
      <Toaster />
    </>
  );
};


export default App;