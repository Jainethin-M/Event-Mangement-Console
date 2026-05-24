import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { EventContext } from "./context/eventContext.jsx";
import {
  MdOutlineHowToReg,
  MdOutlineBadge,
  MdOutlineFactCheck,
} from "react-icons/md";

const HomePage = () => {
  const navigate = useNavigate();
  const { managerAccess } = useContext(EventContext);

  const cards = [
    {
      title: "Register",
      desc: "Add participants quickly from mobile",
      icon: <MdOutlineHowToReg className="text-2xl" />,
      path: "register",
      secure: false,
    },
    {
      title: "Print ID",
      desc: "Find an entry and print the participant ID",
      icon: <MdOutlineBadge className="text-2xl" />,
      path: "printid",
      secure: true,
    },
    {
      title: "Attendance",
      desc: "Scan QR or enter ID to mark attendance",
      icon: <MdOutlineFactCheck className="text-2xl" />,
      path: "attendance",
      secure: true,
    },
  ];

  return (
    <div className="relative min-h-full overflow-hidden px-4 py-8 text-[#1f2937]">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#fffaf5_0%,#f6f7fb_50%,#edf4fb_100%)]" />
        <div className="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#ffd7c3]/55 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-[#d5ebff]/75 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-3xl">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#1f2937] sm:text-4xl">
            Event Manager
          </h1>
          <p className="mt-2 text-sm text-[#66758a] sm:text-base">
            Choose a workflow to continue.
          </p>
        </div>

        <section className="overflow-hidden rounded-[30px] border border-white/70 bg-white/90 shadow-[0_26px_60px_rgba(15,23,42,0.10)] backdrop-blur-xl">
          <div className="border-b border-[#edf0f4] bg-[linear-gradient(135deg,#fff4eb_0%,#fffaf7_60%,#f5fbff_100%)] px-6 py-6 sm:px-8">
            <h2 className="text-lg font-extrabold text-[#1f2937]">Quick Actions</h2>
            <p className="mt-1 text-xs text-[#6f7d8d]">
              Open registration, protected ID printing, or attendance tools.
            </p>
          </div>

          <div className="space-y-4 px-6 py-7 sm:px-8">
            {cards.map((card) => (
              <button
                key={card.path}
                type="button"
                onClick={() => navigate(card.path)}
                className="w-full rounded-[24px] border border-[#edf0f4] bg-[#fbfcfe] p-5 text-left transition hover:-translate-y-0.5 hover:bg-white"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#f7f2ed] text-[#6d5a4d]">
                    {card.icon}
                  </div>
                  {card.secure && (
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] ${
                        managerAccess
                          ? "bg-[#ebf8f0] text-[#247a4c]"
                          : "bg-[#fff5e8] text-[#b47424]"
                      }`}
                    >
                      {managerAccess ? "Unlocked" : "Locked"}
                    </span>
                  )}
                </div>

                <h3 className="mt-5 text-2xl font-bold text-[#1f2937]">{card.title}</h3>
                <p className="mt-2 text-base leading-7 text-[#66758a]">{card.desc}</p>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default HomePage;
