import React, { useRef } from 'react'
import {Link} from 'react-router-dom'
import {baseURL} from '../../constants/url.js'
import { useMutation , useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
// icons
import { SlLogin } from "react-icons/sl";

import { MdEmail , MdPassword ,MdPersonAddAlt1} from "react-icons/md";

const Login = () => {

  const queryClient =  useQueryClient();
  
  const emailRef = useRef();
  const passRef = useRef();

  const {mutate : loginFn , isPending , error} = useMutation({
    mutationFn : async(e) => {
      e.preventDefault()
      const data = {
        email : emailRef.current.value,
        password : passRef.current.value
      }
      if(!data.email){
        toast.error('email missing');
        return
      } else if(!data.password){
        toast.error('email missing');
        return
      }
  
      try {
        const res = await fetch(`${baseURL}/api/admin/login`,{
          method : 'POST',
          credentials : 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data)
        })
        const resData = await res.json();
        if(!res.ok){
          throw new Error(resData.error || 'something went worng')
        }
        console.log(resData)
        toast.success('logged in');
    
      }catch(err) {
        toast.error(err.message)
      }
    },
    onSuccess : () => {
      
      queryClient.invalidateQueries({
        queryKey : ['authAdmin']
      })
    }
  });

   

  return (
  <div className="relative h-dvh overflow-hidden flex items-center justify-center bg-linear-to-br from-purple-600 via-fuchsia-600 to-cyan-600 px-4">
  {/* soft glows */}
  <div className="pointer-events-none absolute inset-0 opacity-30 blur-3xl">
    <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-white/40" />
    <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-black/20" />
  </div>

  <div className="relative w-full max-w-md sm:max-w-lg">
    <div className="rounded-3xl bg-white/85 backdrop-blur-xl shadow-2xl ring-1 ring-white/30 overflow-hidden">
      {/* header */}
      <div className="px-6 sm:px-10 pt-8 pb-6 bg-linear-to-r from-indigo-600/10 to-fuchsia-600/10 border-b border-white/40">
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-center text-gray-900">
          Welcome back
        </h2>
        <p className="mt-2 text-center text-sm sm:text-base text-gray-600">
          Sign in to continue
        </p>
      </div>

      <div className="px-6 sm:px-10 py-8">
        <form className="space-y-5">
          {/* Email */}
          <div className="form-control">
            <label className="label pb-2">
              <span className="label-text font-semibold text-gray-800 flex items-center gap-2">
                <MdEmail className="text-gray-500" />
                Email
              </span>
            </label>

            {/* input shell for nicer look */}
            <div className="relative">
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
          </div>

          {/* Password */}
          <div className="form-control">
            <label className="label pb-2">
              <span className="label-text font-semibold text-gray-800 flex items-center gap-2">
                <MdPassword className="text-gray-500" />
                Password
              </span>
            </label>

            <div className="relative">
              <input
                type="password"
                placeholder="Enter your password"
                ref={passRef}
                className="w-full h-14 rounded-2xl bg-white/80 px-4 text-[15px] text-gray-900
                          border border-white/30 shadow-sm
                          placeholder:text-gray-400
                          focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-200/70
                          transition"

                required
              />
            </div>
          </div>

          {/* Login button */}
          <button
            type="submit"
            className="btn w-full h-12 sm:h-13 rounded-2xl border-0 text-white font-semibold
                       bg-linear-to-r from-indigo-600 to-purple-600
                       hover:from-indigo-700 hover:to-purple-700
                       active:scale-[0.99] transition-all duration-200
                       shadow-lg shadow-purple-500/25"
            onClick={(e) => loginFn(e)}
          >
            <span className="inline-flex items-center gap-2">
              <SlLogin />
              Login
            </span>
          </button>
        </form>

        {/* divider */}
        <div className="my-7 flex items-center gap-3">
          <div className="h-px w-full bg-gray-200/70" />
          <span className="text-xs text-gray-500 font-semibold tracking-wide">OR</span>
          <div className="h-px w-full bg-gray-200/70" />
        </div>

        {/* Sign up */}
        <p className="text-center text-sm sm:text-base text-gray-700 mb-4">
          Don&apos;t have an account?
        </p>

        <Link to="/signup" className="block">
          <button
            className="btn w-full h-12 sm:h-13 rounded-2xl border-0 text-white font-semibold
                       bg-linear-to-r from-fuchsia-600 to-purple-600
                       hover:from-fuchsia-700 hover:to-purple-700
                       active:scale-[0.99] transition-all duration-200
                       shadow-lg shadow-fuchsia-500/20"
          >
            <span className="inline-flex items-center gap-2">
              <MdPersonAddAlt1 />
              Sign Up
            </span>
          </button>
        </Link>

        <p className="mt-6 text-center text-xs sm:text-sm text-gray-500">
          By continuing, you agree to our{" "}
          <span className="underline underline-offset-2 decoration-gray-400 hover:text-gray-700 transition">
            Terms
          </span>
          .
        </p>
      </div>
    </div>
  </div>
</div>

  )
}

export default Login