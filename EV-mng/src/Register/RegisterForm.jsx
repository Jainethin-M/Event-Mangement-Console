import React, { useRef, useState, useContext } from "react";
import { baseURL } from "../constant/url.js";
import toast from "react-hot-toast";
import { EventContext } from "../context/eventContext.jsx";

const RegisterForm = () => {
  const [isRegistered, setIsRegistered] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { eventDetail } = useContext(EventContext);

  const nameRef = useRef("");
  const emailRef = useRef("");
  const phoneRef = useRef("");
  const collegeRef = useRef("");
  const regnoRef = useRef("");
  const genderRef = useRef("");
  const departmentRef = useRef("");

  const resetForm = () => {
    nameRef.current.value = "";
    emailRef.current.value = "";
    phoneRef.current.value = "";
    collegeRef.current.value = "";
    regnoRef.current.value = "";
    departmentRef.current.value = "";
    genderRef.current.value = "M";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const data = {
      name: nameRef.current.value?.trim(),
      email: emailRef.current.value?.trim().toLowerCase(),
      phone: phoneRef.current.value?.trim(),
      college: collegeRef.current.value?.trim(),
      regno: regnoRef.current.value?.trim().toUpperCase(),
      gender: genderRef.current.value,
      department: departmentRef.current.value?.trim(),
      eventName: eventDetail?.event?.eventName || "- Event -",
    };

    if (!data.name) {
      toast.error("Name missing");
      nameRef.current.focus();
      return;
    }
    if (!data.email) {
      toast.error("Email missing");
      emailRef.current.focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      toast.error("Enter a valid email");
      emailRef.current.focus();
      return;
    }
    if (!data.phone) {
      toast.error("Phone missing");
      phoneRef.current.focus();
      return;
    }
    if (!/^\d{10}$/.test(data.phone)) {
      toast.error("Phone must be 10 digits");
      phoneRef.current.focus();
      return;
    }
    if (!data.college) {
      toast.error("College missing");
      collegeRef.current.focus();
      return;
    }
    if (!data.department) {
      toast.error("Department missing");
      departmentRef.current.focus();
      return;
    }
    if (eventDetail?.event?.eventFor === "Students" && !data.regno) {
      toast.error("Register number missing");
      regnoRef.current.focus();
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch(
        `${baseURL}/api/participant/${eventDetail?.event?._id}/register`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      );
      const responseData = await res.json();
      if (!res.ok) throw new Error(responseData.error || "Something went wrong");

      toast.success("Registration success");
      resetForm();
      setIsRegistered(true);
    } catch (err) {
      toast.error(err.message);
      switch (err.message) {
        case "invalid email format":
        case "email already exists":
          emailRef.current.focus();
          break;
        case "regno already exists":
          regnoRef.current.focus();
          break;
        case "invalid phone number":
          phoneRef.current.focus();
          break;
        default:
          break;
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (isRegistered) {
    return (
      <div className="min-h-full grid place-items-center px-4 py-10">
        <div className="w-full max-w-lg rounded-[30px] border border-white/80 bg-white/90 p-6 text-center shadow-[0_24px_60px_rgba(15,23,42,0.10)] backdrop-blur sm:p-8">
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-[#27b06e] text-white shadow-lg">
            OK
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Registration completed</h1>
          <p className="mt-2 text-slate-600">
            Thank you. The participant has been submitted successfully.
          </p>
          <button
            type="button"
            onClick={() => setIsRegistered(false)}
            className="mt-6 w-full rounded-2xl bg-[linear-gradient(135deg,#ff9e7a_0%,#ff7d6b_45%,#f26a7d_100%)] py-3 font-semibold text-white transition hover:brightness-[0.98] focus:outline-none focus:ring-4 focus:ring-[#ffd7cf]"
          >
            Register another participant
          </button>
        </div>
      </div>
    );
  }

  const isStudent = eventDetail?.event?.eventFor === "Students";

  return (
    <div className="relative min-h-full overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#fffaf5_0%,#f6f7fb_50%,#edf4fb_100%)]" />
        <div className="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#ffd7c3]/55 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-[#d5ebff]/75 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-xl">
        <div className="overflow-hidden rounded-[30px] border border-white/70 bg-white/90 shadow-[0_26px_60px_rgba(15,23,42,0.10)] backdrop-blur-xl">
          <div className="border-b border-slate-200 bg-[linear-gradient(135deg,#fff4eb_0%,#fffaf7_60%,#f5fbff_100%)] px-6 py-7 sm:px-10">
            <h2 className="text-center text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Registration Form
            </h2>
            <p className="mt-2 text-center text-sm text-slate-600">
              {isStudent
                ? "Please fill your student details to register."
                : "Please fill your details to register."}
            </p>
            <div className="mt-4 grid gap-3 rounded-[24px] bg-[#1f2937] px-4 py-4 text-left text-white sm:grid-cols-3">
              <div>
                <div className="text-[11px] uppercase tracking-[0.22em] text-white/45">Event</div>
                <div className="mt-1 text-sm font-bold">{eventDetail?.event?.eventName || "-"}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-[0.22em] text-white/45">Audience</div>
                <div className="mt-1 text-sm font-bold">{eventDetail?.event?.eventFor || "-"}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-[0.22em] text-white/45">Date</div>
                <div className="mt-1 text-sm font-bold">
                  {eventDetail?.event?.eventDate
                    ? new Date(eventDetail.event.eventDate).toLocaleDateString()
                    : "-"}
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 px-6 py-8 sm:px-10">
            <div className="form-control">
              <label htmlFor="name" className="label pb-2">
                <span className="label-text font-semibold text-slate-800">Name</span>
              </label>
              <input
                type="text"
                id="name"
                placeholder="Your full name"
                ref={nameRef}
                className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-[15px] text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-200/70"
              />
            </div>

            <div className="form-control">
              <label htmlFor="email" className="label pb-2">
                <span className="label-text font-semibold text-slate-800">Email</span>
              </label>
              <input
                type="email"
                id="email"
                placeholder="abc@example.com"
                ref={emailRef}
                className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-[15px] text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-200/70"
              />
            </div>

            <div className="form-control">
              <label htmlFor="phone" className="label pb-2">
                <span className="label-text font-semibold text-slate-800">Phone</span>
              </label>
              <input
                type="tel"
                id="phone"
                placeholder="10-digit number"
                ref={phoneRef}
                inputMode="numeric"
                pattern="\d{10}"
                maxLength="10"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-[15px] text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-200/70"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="form-control">
                <label htmlFor="college" className="label pb-2">
                  <span className="label-text font-semibold text-slate-800">
                    {isStudent ? "College Name" : "School / College"}
                  </span>
                </label>
                <input
                  type="text"
                  id="college"
                  placeholder={isStudent ? "Your college name" : "Your institute name"}
                  ref={collegeRef}
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-[15px] text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-200/70"
                />
              </div>

              <div className="form-control">
                <label htmlFor="department" className="label pb-2">
                  <span className="label-text font-semibold text-slate-800">Department</span>
                </label>
                <input
                  type="text"
                  id="department"
                  placeholder="e.g. CSE / IT"
                  ref={departmentRef}
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-[15px] text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-200/70"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="form-control">
                <label htmlFor="gender" className="label pb-2">
                  <span className="label-text font-semibold text-slate-800">Gender</span>
                </label>
                <select
                  id="gender"
                  ref={genderRef}
                  defaultValue="M"
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 pr-10 text-[15px] text-slate-900 shadow-sm transition focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-200/70"
                >
                  <option value="M">Male</option>
                  <option value="F">Female</option>
                  <option value="O">Other</option>
                </select>
              </div>

              {isStudent && (
                <div className="form-control">
                  <label htmlFor="regno" className="label pb-2">
                    <span className="label-text font-semibold text-slate-800">Register Number</span>
                  </label>
                  <input
                    type="text"
                    id="regno"
                    placeholder="Your register number"
                    ref={regnoRef}
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-[15px] text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-200/70"
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-2xl bg-[linear-gradient(135deg,#ff9e7a_0%,#ff7d6b_45%,#f26a7d_100%)] py-3.5 font-semibold text-white shadow-lg shadow-[#ff8c7b]/20 transition hover:brightness-[0.98] focus:outline-none focus:ring-4 focus:ring-[#ffd7cf] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Submit"}
            </button>

            <p className="text-center text-xs text-slate-500">
              By submitting, you confirm the details are correct.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterForm;
