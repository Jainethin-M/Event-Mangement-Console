import React, { useRef } from 'react'
import { Link } from 'react-router-dom';
import {baseURL} from '../../constants/url.js'
import { useQueryClient , useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
// icons
import { SlLogin } from "react-icons/sl";

import { MdEmail , MdPassword ,MdOutlineDriveFileRenameOutline ,MdPersonAddAlt1} from "react-icons/md";

const Signup = () => {
  const nameRef = useRef();
  const emailRef = useRef();
  const passwordRef = useRef();

  const queryClient = useQueryClient();

  const {mutate : SignUpFn} = useMutation({
    mutationFn : async(e) => {
      e.preventDefault();
      const data = {
        username : nameRef.current.value,
        email : emailRef.current.value,
        password : passwordRef.current.value
      }

      if(!data.username){
        toast.error('name missing')
        nameRef.current.focus();
        return
    }else if(!data.email){
        toast.error('email missing')
        emailRef.current.focus();
        return        
    }else if(!data.password){
        toast.error('password missing')
        passwordRef.current.focus();
        return
    
    }


      
      try {
        const res = await fetch(`${baseURL}/api/admin/signup`,{
          method : 'POST', 
          credentials : 'include' ,
          headers : {
            'Content-Type': 'application/json',
          },
          body : JSON.stringify(data)
        })
        const resData = await res.json();
        // console.log(resData)
        if(!res.ok){
          throw new Error(resData.error || 'something went wrong');
        }
        toast.success('logged in');
      } catch (err) {
        toast.error(err.message)
        console.log('error : ',err.message)
      }
      
  },
  onSuccess : () => {
    
    queryClient.invalidateQueries({
      queryKey : ['authAdmin']
    });
  }
  });

  
  return (
 <div className="relative h-dvh overflow-hidden flex items-center justify-center bg-linear-to-br from-emerald-600 via-teal-600 to-cyan-600 px-4">


  {/* soft glows */}
  <div className="pointer-events-none absolute inset-0 opacity-30 blur-3xl">
    <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-white/40" />
    <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-black/20" />
  </div>

  <div className="relative w-full max-w-md sm:max-w-lg">
    <div className="rounded-3xl bg-white/85 backdrop-blur-xl shadow-2xl ring-1 ring-white/30 overflow-hidden">
      {/* header */}
      <div className="px-6 sm:px-10 pt-8 pb-6 bg-linear-to-r from-emerald-600/10 to-cyan-600/10 border-b border-white/40">
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-center text-gray-900">
          Create account
        </h2>
        <p className="mt-2 text-center text-sm sm:text-base text-gray-600">
          Join us in a few seconds
        </p>
      </div>

      <div className="px-6 sm:px-10 py-8">
        <form className="space-y-5">
          {/* Username */}
          <div className="form-control">
            <label className="label pb-2">
              <span className="label-text font-semibold text-gray-800 flex items-center gap-2">
                <MdOutlineDriveFileRenameOutline className="text-gray-500" />
                Username
              </span>
            </label>
            <input
              type="text"
              placeholder="Enter your username"
              ref={nameRef}
              className="w-full h-14 rounded-2xl bg-white/80 px-4 text-[15px] text-gray-900
                        border border-white/30 shadow-sm
                        placeholder:text-gray-400
                        focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-200/70
                        transition"

              required
            />
          </div>

          {/* Email */}
          <div className="form-control">
            <label className="label pb-2">
              <span className="label-text font-semibold text-gray-800 flex items-center gap-2">
                <MdEmail className="text-gray-500" />
                Email
              </span>
            </label>
            <input
              type="email"
              placeholder="Enter your email"
              ref={emailRef}
              className="w-full h-14 rounded-2xl bg-white/80 px-4 text-[15px] text-gray-900
                        border border-white/30 shadow-sm
                        placeholder:text-gray-400
                        focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-200/70
                        transition"

              required
            />
          </div>

          {/* Password */}
          <div className="form-control">
            <label className="label pb-2">
              <span className="label-text font-semibold text-gray-800 flex items-center gap-2">
                <MdPassword className="text-gray-500" />
                Password
              </span>
            </label>
            <input
              type="password"
              placeholder="Create a password"
              ref={passwordRef}
              className="w-full h-14 rounded-2xl bg-white/80 px-4 text-[15px] text-gray-900
                        border border-white/30 shadow-sm
                        placeholder:text-gray-400
                        focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-200/70
                        transition"

              required
            />
          </div>

          {/* Sign Up button */}
          <button
            type="submit"
            className="btn w-full h-12 sm:h-13 rounded-2xl border-0 text-white font-semibold tracking-wide
                       bg-linear-to-r from-emerald-600 to-teal-600
                       hover:from-emerald-700 hover:to-teal-700
                       active:scale-[0.99] transition-all duration-200
                       shadow-lg shadow-emerald-500/25"
            onClick={(e) => SignUpFn(e)}
          >
            <span className="inline-flex items-center gap-2">
              <MdPersonAddAlt1 />
              Sign Up
            </span>
          </button>

          {/* divider */}
          <div className="my-2 flex items-center gap-3">
            <div className="h-px w-full bg-gray-200/70" />
            <span className="text-xs text-gray-500 font-semibold tracking-wide">OR</span>
            <div className="h-px w-full bg-gray-200/70" />
          </div>

          {/* Login CTA */}
          <p className="text-center text-sm sm:text-base text-gray-700">
            Already have an account?
          </p>

          <Link to="/login" className="block">
            <button
              type="button"
              className="btn w-full h-12 sm:h-13 rounded-2xl border-0 text-white font-semibold tracking-wide
                         bg-linear-to-r from-teal-600 to-cyan-600
                         hover:from-teal-700 hover:to-cyan-700
                         active:scale-[0.99] transition-all duration-200
                         shadow-lg shadow-cyan-500/20"
            >
              <span className="inline-flex items-center gap-2">
                <SlLogin />
                Login
              </span>
            </button>
          </Link>

          <p className="pt-2 text-center text-xs sm:text-sm text-gray-500">
            By signing up, you agree to our{" "}
            <span className="underline underline-offset-2 decoration-gray-400 hover:text-gray-700 transition">
              Terms
            </span>
            .
          </p>
        </form>
      </div>
    </div>
  </div>
</div>

  )
}

export default Signup