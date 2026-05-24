import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { baseURL } from '../../constants/url.js'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { SlLogin } from "react-icons/sl";
import {
  MdEmail,
  MdPassword,
  MdPersonAddAlt1,
  MdOutlineVisibility,
  MdOutlineVisibilityOff,
} from "react-icons/md";
import { validateEmail } from '../../utils/authValidation.js';

const Login = () => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);

  const { mutate: loginFn, isPending } = useMutation({
    mutationFn: async () => {
      const payload = {
        email: form.email.trim().toLowerCase(),
        password: form.password,
      };

      if (!payload.email) throw new Error('email missing');
      if (!validateEmail(payload.email)) throw new Error('enter a valid email');
      if (!payload.password) throw new Error('password missing');

      const res = await fetch(`${baseURL}/api/admin/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || 'something went wrong');
      return resData;
    },
    onSuccess: (resData) => {
      toast.success(`Welcome ${resData?.user?.username || ''}`.trim());
      queryClient.invalidateQueries({ queryKey: ['authAdmin'] });
    },
    onError: (err) => {
      toast.error(err.message);
    }
  });

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const canSubmit = validateEmail(form.email) && form.password.length >= 8 && !isPending;

  return (
    <div className="min-h-dvh bg-[#e7ebf0] px-4 py-10">
      <div className="mx-auto max-w-5xl rounded-sm border border-[#bfc8d3] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.12)]">
        <div className="grid lg:grid-cols-[320px_1fr]">
          <aside className="border-b border-[#cfd6df] bg-[#f4f6f8] p-8 lg:border-b-0 lg:border-r">
            <div className="text-xs font-bold uppercase tracking-[0.28em] text-[#556170]">Event Admin</div>
            <h1 className="mt-4 text-3xl font-bold text-[#1d2733]">Administration Console</h1>
            <p className="mt-3 text-sm leading-6 text-[#5d6977]">
              Secure access for event coordinators, dashboards, publishing tools, and event records.
            </p>

            <div className="mt-8 space-y-3">
              <div className="border border-[#cfd6df] bg-white px-4 py-3 text-sm text-[#334155]">
                Session-backed authentication
              </div>
              <div className="border border-[#cfd6df] bg-white px-4 py-3 text-sm text-[#334155]">
                Centralized event administration
              </div>
              <div className="border border-[#cfd6df] bg-white px-4 py-3 text-sm text-[#334155]">
                Operator-first desktop workflow
              </div>
            </div>
          </aside>

          <section className="p-8 sm:p-10">
            <div className="border-b border-[#d7dde5] pb-5">
              <h2 className="text-2xl font-bold text-[#18212b]">Sign In</h2>
              <p className="mt-1 text-sm text-[#657181]">Enter your administrative credentials.</p>
            </div>

            <form className="mt-8 space-y-6" onSubmit={(e) => {
              e.preventDefault();
              loginFn();
            }}>
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#334155]">
                  <MdEmail className="text-[#5f6b78]" />
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="name@company.com"
                  value={form.email}
                  onChange={handleChange('email')}
                  className="h-11 w-full rounded-none border border-[#bfc8d3] bg-white px-3 text-[#18212b] outline-none transition focus:border-[#275483] focus:ring-2 focus:ring-[#d6e3f1]"
                  required
                />
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#334155]">
                  <MdPassword className="text-[#5f6b78]" />
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter password"
                    value={form.password}
                    onChange={handleChange('password')}
                    className="h-11 w-full rounded-none border border-[#bfc8d3] bg-white px-3 pr-10 text-[#18212b] outline-none transition focus:border-[#275483] focus:ring-2 focus:ring-[#d6e3f1]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-lg text-[#5f6b78]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <MdOutlineVisibilityOff /> : <MdOutlineVisibility />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between border border-[#d7dde5] bg-[#f7f8fa] px-4 py-3 text-xs text-[#5d6977]">
                <span>Use your registered administrator email.</span>
                <span>Local session</span>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 border border-[#20476f] bg-[#275483] px-4 text-sm font-semibold text-white transition hover:bg-[#1f456b] disabled:cursor-not-allowed disabled:border-[#8ca0b5] disabled:bg-[#a6b4c2]"
                >
                  <SlLogin />
                  {isPending ? 'Signing In...' : 'Sign In'}
                </button>

                <Link to="/signup" className="flex-1">
                  <button
                    type="button"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 border border-[#b7c2cd] bg-[#f6f8fb] px-4 text-sm font-semibold text-[#233142] transition hover:bg-[#edf2f7]"
                  >
                    <MdPersonAddAlt1 />
                    Create Account
                  </button>
                </Link>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  )
}

export default Login
