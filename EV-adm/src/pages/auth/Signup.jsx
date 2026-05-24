import React, { useState } from 'react'
import { Link } from 'react-router-dom';
import {baseURL} from '../../constants/url.js'
import { useQueryClient , useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { SlLogin } from "react-icons/sl";
import {
  MdEmail,
  MdPassword,
  MdOutlineDriveFileRenameOutline,
  MdPersonAddAlt1,
  MdOutlineVisibility,
  MdOutlineVisibilityOff,
} from "react-icons/md";
import { validateEmail, validatePassword } from '../../utils/authValidation.js';

const Signup = () => {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const queryClient = useQueryClient();

  const {mutate : SignUpFn, isPending} = useMutation({
    mutationFn : async() => {
      const data = {
        username : form.username.trim(),
        email : form.email.trim().toLowerCase(),
        password : form.password
      }

      if(!data.username) throw new Error('name missing')
      if(data.username.length < 3) throw new Error('username must have at least 3 characters')
      if(!data.email) throw new Error('email missing')
      if(!validateEmail(data.email)) throw new Error('enter a valid email')
      if(!data.password) throw new Error('password missing')
      if(!validatePassword(data.password)) throw new Error('use 8+ chars with upper, lower and number')
      if(form.confirmPassword !== data.password) throw new Error('passwords do not match')
      
      const res = await fetch(`${baseURL}/api/admin/signup`,{
        method : 'POST', 
        credentials : 'include' ,
        headers : { 'Content-Type': 'application/json' },
        body : JSON.stringify(data)
      })
      const resData = await res.json();
      if(!res.ok) throw new Error(resData.error || 'something went wrong');
      return resData;
    },
    onSuccess : () => {
      toast.success('account created');
      setForm({ username: '', email: '', password: '', confirmPassword: '' });
      queryClient.invalidateQueries({ queryKey : ['authAdmin'] });
    },
    onError: (err) => {
      toast.error(err.message);
    }
  });

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const canSubmit =
    form.username.trim().length >= 3 &&
    validateEmail(form.email) &&
    validatePassword(form.password) &&
    form.confirmPassword === form.password &&
    !isPending;
  
  return (
    <div className="min-h-dvh bg-[#e7ebf0] px-4 py-10">
      <div className="mx-auto max-w-5xl rounded-sm border border-[#bfc8d3] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.12)]">
        <div className="grid lg:grid-cols-[320px_1fr]">
          <aside className="border-b border-[#cfd6df] bg-[#f4f6f8] p-8 lg:border-b-0 lg:border-r">
            <div className="text-xs font-bold uppercase tracking-[0.28em] text-[#556170]">Event Admin</div>
            <h1 className="mt-4 text-3xl font-bold text-[#1d2733]">Provision New Administrator</h1>
            <p className="mt-3 text-sm leading-6 text-[#5d6977]">
              Standard administrative onboarding with clear validation and controlled account creation.
            </p>

            <div className="mt-8 border border-[#cfd6df] bg-white p-4 text-sm text-[#4b5663]">
              Passwords require uppercase, lowercase, and numeric characters.
            </div>
          </aside>

          <section className="p-8 sm:p-10">
            <div className="border-b border-[#d7dde5] pb-5">
              <h2 className="text-2xl font-bold text-[#18212b]">Create Account</h2>
              <p className="mt-1 text-sm text-[#657181]">Register a new operator for the admin console.</p>
            </div>

            <form className="mt-8 space-y-6" onSubmit={(e) => {
              e.preventDefault();
              SignUpFn();
            }}>
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#334155]">
                    <MdOutlineDriveFileRenameOutline className="text-[#5f6b78]" />
                    Username
                  </label>
                  <input
                    type="text"
                    value={form.username}
                    onChange={handleChange('username')}
                    className="h-11 w-full border border-[#bfc8d3] bg-white px-3 text-[#18212b] outline-none transition focus:border-[#275483] focus:ring-2 focus:ring-[#d6e3f1]"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#334155]">
                    <MdEmail className="text-[#5f6b78]" />
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={handleChange('email')}
                    className="h-11 w-full border border-[#bfc8d3] bg-white px-3 text-[#18212b] outline-none transition focus:border-[#275483] focus:ring-2 focus:ring-[#d6e3f1]"
                    required
                  />
                </div>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#334155]">
                    <MdPassword className="text-[#5f6b78]" />
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={form.password}
                      onChange={handleChange('password')}
                      className="h-11 w-full border border-[#bfc8d3] bg-white px-3 pr-10 text-[#18212b] outline-none transition focus:border-[#275483] focus:ring-2 focus:ring-[#d6e3f1]"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-lg text-[#5f6b78]"
                    >
                      {showPassword ? <MdOutlineVisibilityOff /> : <MdOutlineVisibility />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#334155]">
                    <MdPassword className="text-[#5f6b78]" />
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={form.confirmPassword}
                      onChange={handleChange('confirmPassword')}
                      className="h-11 w-full border border-[#bfc8d3] bg-white px-3 pr-10 text-[#18212b] outline-none transition focus:border-[#275483] focus:ring-2 focus:ring-[#d6e3f1]"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-lg text-[#5f6b78]"
                    >
                      {showConfirmPassword ? <MdOutlineVisibilityOff /> : <MdOutlineVisibility />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="border border-[#d7dde5] bg-[#f7f8fa] p-4 text-xs text-[#5d6977]">
                Password policy: minimum 8 characters with uppercase, lowercase, and numeric values.
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 border border-[#20476f] bg-[#275483] px-4 text-sm font-semibold text-white transition hover:bg-[#1f456b] disabled:cursor-not-allowed disabled:border-[#8ca0b5] disabled:bg-[#a6b4c2]"
                >
                  <MdPersonAddAlt1 />
                  {isPending ? 'Creating...' : 'Create Account'}
                </button>

                <Link to="/login" className="flex-1">
                  <button
                    type="button"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 border border-[#b7c2cd] bg-[#f6f8fb] px-4 text-sm font-semibold text-[#233142] transition hover:bg-[#edf2f7]"
                  >
                    <SlLogin />
                    Back To Login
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

export default Signup
