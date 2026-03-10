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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const data = {
      name: nameRef.current.value?.trim(),
      email: emailRef.current.value?.trim(),
      phone: phoneRef.current.value?.trim(),
      college: collegeRef.current.value?.trim(),
      regno: regnoRef.current.value?.trim(),
      gender: genderRef.current.value,
      department: departmentRef.current.value?.trim(),
      eventName: eventDetail?.event?.eventName || "- Event -",
    };

    if (!data.name) {
      toast.error("Name missing");
      nameRef.current.focus();
      return;
    } else if (!data.email) {
      toast.error("Email missing");
      emailRef.current.focus();
      return;
    } else if (!data.phone) {
      toast.error("Phone missing");
      phoneRef.current.focus();
      return;
    } else if (!data.college) {
      toast.error("College missing");
      collegeRef.current.focus();
      return;
    } else if (eventDetail?.event?.eventFor === "Students" && !data.regno) {
      toast.error("Register number missing");
      regnoRef.current.focus();
      return;
    }
    
    try {
      setSubmitting(true);
      console.log("before call:\n"+eventDetail.event);
      const res = await fetch(
        `${baseURL}/api/participant/${eventDetail?.event?._id}/register`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      );
      console.log("after call");
      const responseData = await res.json();
      if (!res.ok) throw new Error(responseData.error || "Something went wrong");

      toast.success("Registration success");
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
        <div className="w-full max-w-lg rounded-3xl bg-white/90 backdrop-blur border border-emerald-200 shadow-xl p-6 sm:p-8 text-center">
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-emerald-600 text-white shadow-lg">
            ✓
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Registration completed
          </h1>
          <p className="mt-2 text-slate-600">
            Thank you! Your registration has been submitted successfully.
          </p>
          <button
            type="button"
            onClick={() => setIsRegistered(false)}
            className="mt-6 w-full rounded-2xl py-3 font-semibold text-white
                       bg-linear-to-r from-emerald-600 to-teal-600
                       hover:from-emerald-700 hover:to-teal-700 transition
                       focus:outline-none focus:ring-4 focus:ring-emerald-200/70"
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
      {/* background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-linear-to-br from-emerald-600 via-teal-600 to-slate-900" />
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-black/20 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-xl">
        <div className="rounded-3xl bg-white/90 backdrop-blur-xl border border-white/30 shadow-2xl overflow-hidden">
          {/* header */}
          <div className="px-6 sm:px-10 py-7 bg-linear-to-r from-emerald-600/10 to-teal-600/10 border-b border-slate-200">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 text-center">
              Registration Form
            </h2>
            <p className="mt-2 text-center text-sm text-slate-600">
              {isStudent
                ? "Please fill your student details to register."
                : "Please fill your details to register."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="px-6 sm:px-10 py-8 space-y-5">
            {/* NAME */}
            <div className="form-control">
              <label htmlFor="name" className="label pb-2">
                <span className="label-text font-semibold text-slate-800">Name</span>
              </label>
              <input
                type="text"
                id="name"
                placeholder="Your full name"
                ref={nameRef}
                className="w-full h-12 rounded-2xl bg-white px-4 text-[15px] text-slate-900
                           border border-slate-200 shadow-sm placeholder:text-slate-400
                           focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-200/70
                           transition"
              />
            </div>

            {/* EMAIL */}
            <div className="form-control">
              <label htmlFor="email" className="label pb-2">
                <span className="label-text font-semibold text-slate-800">Email</span>
              </label>
              <input
                type="email"
                id="email"
                placeholder="abc@example.com"
                ref={emailRef}
                className="w-full h-12 rounded-2xl bg-white px-4 text-[15px] text-slate-900
                           border border-slate-200 shadow-sm placeholder:text-slate-400
                           focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-200/70
                           transition"
              />
            </div>

            {/* PHONE */}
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
                className="w-full h-12 rounded-2xl bg-white px-4 text-[15px] text-slate-900
                           border border-slate-200 shadow-sm placeholder:text-slate-400
                           focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-200/70
                           transition"
              />
            </div>

            {/* COLLEGE + DEPARTMENT */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  className="w-full h-12 rounded-2xl bg-white px-4 text-[15px] text-slate-900
                             border border-slate-200 shadow-sm placeholder:text-slate-400
                             focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-200/70
                             transition"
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
                  className="w-full h-12 rounded-2xl bg-white px-4 text-[15px] text-slate-900
                             border border-slate-200 shadow-sm placeholder:text-slate-400
                             focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-200/70
                             transition"
                />
              </div>
            </div>

            {/* GENDER + REGNO */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="form-control">
                <label htmlFor="gender" className="label pb-2">
                  <span className="label-text font-semibold text-slate-800">Gender</span>
                </label>
                <select
                  id="gender"
                  ref={genderRef}
                  defaultValue="M"
                  className="w-full h-12 rounded-2xl bg-white px-4 pr-10 text-[15px] text-slate-900
                             border border-slate-200 shadow-sm
                             focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-200/70
                             transition"
                >
                  <option value="M">Male</option>
                  <option value="F">Female</option>
                  <option value="O">Other</option>
                </select>
              </div>

              {isStudent && (
                <div className="form-control">
                  <label htmlFor="regno" className="label pb-2">
                    <span className="label-text font-semibold text-slate-800">
                      Register Number
                    </span>
                  </label>
                  <input
                    type="text"
                    id="regno"
                    placeholder="Your register number"
                    ref={regnoRef}
                    className="w-full h-12 rounded-2xl bg-white px-4 text-[15px] text-slate-900
                               border border-slate-200 shadow-sm placeholder:text-slate-400
                               focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-200/70
                               transition"
                  />
                </div>
              )}
            </div>

            {/* SUBMIT */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-2xl py-3.5 font-semibold text-white
                         bg-linear-to-r from-emerald-600 to-teal-600
                         hover:from-emerald-700 hover:to-teal-700
                         disabled:opacity-60 disabled:cursor-not-allowed
                         shadow-lg shadow-emerald-600/20 transition
                         focus:outline-none focus:ring-4 focus:ring-emerald-200/70"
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