import React from "react";
import { useNavigate } from "react-router-dom";

const HomePage = () => {
  const navigate = useNavigate();

  const pass = import.meta.env.VITE_PASSKEY || "event";

  const handlePassword = () => {
    const input = prompt("Enter PassKey");
    if (input === pass) return 1;
    alert("Incorrect PassKey");
  };

  const handleNavigate = (path) => {
    if (import.meta.env.VITE_APP_ON === "test") {
      navigate(path);
    } else {
      handlePassword() && navigate(path);
    }
  };

  return (
    <div className="relative h-full overflow-hidden text-white">



      {/* Background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-linear-to-br from-indigo-700 via-blue-700 to-slate-950" />
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
      </div>

      {/* Page layout */}
      <div className="relative mx-auto flex h-full w-full max-w-lg flex-col justify-center px-4 py-6">

        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-extrabold tracking-tight">Event Manager</h1>
          <p className="mt-2 text-sm text-white/70">
            Quick actions for registration, ID printing, and attendance.
          </p>
        </div>

        {/* Content (center) */}
        <div className="flex flex-1 items-center">
          <div className="w-full rounded-3xl bg-white/10 backdrop-blur-xl border border-white/15 shadow-2xl p-4 sm:p-6">
            <div className="grid gap-3">
              <button
                className="w-full rounded-2xl py-4 px-4 text-base font-semibold
                           bg-white text-slate-900 hover:bg-white/95 active:scale-[0.99] transition
                           shadow-lg shadow-black/20
                           focus:outline-none focus:ring-4 focus:ring-white/30"
                onClick={() => navigate("register")}
              >
                Register
                <span className="block text-xs font-medium text-slate-600 mt-1">
                  Create a new participant entry
                </span>
              </button>

              <button
                className="w-full rounded-2xl py-4 px-4 text-base font-semibold
                           bg-white/10 text-white border border-white/15
                           hover:bg-white/15 active:scale-[0.99] transition
                           focus:outline-none focus:ring-4 focus:ring-white/20"
                onClick={() => handleNavigate("printid")}
              >
                Print ID
                <span className="block text-xs font-medium text-white/70 mt-1">
                  Generate and print ID cards
                </span>
              </button>

              <button
                className="w-full rounded-2xl py-4 px-4 text-base font-semibold
                           bg-white/10 text-white border border-white/15
                           hover:bg-white/15 active:scale-[0.99] transition
                           focus:outline-none focus:ring-4 focus:ring-white/20"
                onClick={() => handleNavigate("attendance")}
              >
                Attendance
                <span className="block text-xs font-medium text-white/70 mt-1">
                  Mark attendance quickly
                </span>
              </button>
            </div>

            <div className="mt-5 flex items-center justify-between text-xs text-white/60">
              <span className="rounded-full bg-white/10 px-3 py-1 border border-white/10">
                Mobile-first UI
              </span>
              <span className="opacity-80">Tap a card to continue</span>
            </div>
          </div>
        </div>

        </div>
    </div>
  );
};

export default HomePage;
