import React, { useContext, useState } from "react";
import toast from "react-hot-toast";
import { MdLockOutline } from "react-icons/md";
import { EventContext } from "../context/eventContext.jsx";

const AccessGate = ({
  title = "Restricted area",
  description = "Enter the manager passkey to continue.",
}) => {
  const { unlockManager } = useContext(EventContext);
  const [passkey, setPasskey] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    const success = await unlockManager(passkey);
    setSubmitting(false);

    if (!success) {
      toast.error("Incorrect password");
      return;
    }

    toast.success("Access granted");
    setPasskey("");
  };

  return (
    <div className="min-h-full px-4 py-8">
      <div className="mx-auto w-full max-w-md rounded-[30px] border border-white/70 bg-white/90 p-6 text-[#1b2430] shadow-[0_24px_60px_rgba(15,23,42,0.10)] backdrop-blur">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[linear-gradient(135deg,#fff1e8_0%,#eef7ff_100%)] text-[#476072]">
          <MdLockOutline className="text-3xl" />
        </div>
        <h2 className="mt-4 text-center text-2xl font-bold tracking-tight">{title}</h2>
        <p className="mt-2 text-center text-sm leading-6 text-[#5f6c79]">{description}</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#32404e]" htmlFor="manager-passkey">
              Event Password
            </label>
            <input
              id="manager-passkey"
              type="password"
              value={passkey}
              onChange={(e) => setPasskey(e.target.value)}
              placeholder="Enter password"
              className="h-12 w-full rounded-2xl border border-[#d7e0e6] bg-[#fbfcfe] px-4 text-[#18212b] outline-none transition focus:border-[#7ca0b9] focus:ring-4 focus:ring-[#d8e4ec]"
            />
          </div>

          <button
            type="submit"
            disabled={!passkey.trim() || submitting}
            className="w-full rounded-2xl bg-[linear-gradient(135deg,#ff9e7a_0%,#ff7d6b_45%,#f26a7d_100%)] py-3 text-sm font-semibold tracking-wide text-white transition hover:brightness-[0.98] disabled:cursor-not-allowed disabled:bg-[#c9cfd6]"
          >
            {submitting ? "VERIFYING..." : "UNLOCK"}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-[#7a8693]">
          Access is scoped to the current event session.
        </p>
      </div>
    </div>
  );
};

export default AccessGate;
