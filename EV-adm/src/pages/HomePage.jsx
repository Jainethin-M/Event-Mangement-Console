import React from 'react'
import { useMutation , useQueryClient , useQuery } from '@tanstack/react-query'
import { baseURL } from '../constants/url'
import {Link} from 'react-router-dom'
import toast from 'react-hot-toast'
// icons
import { HiViewGridAdd } from "react-icons/hi";
import { MdEventNote } from "react-icons/md";
import { SlLogout } from "react-icons/sl";



const HomePage = () => {
  const queryClient = useQueryClient();
  const {data : authAdmin} = useQuery({queryKey : ['authAdmin']})

  const {mutate : logoutFn , isPending , error} = useMutation({
    mutationFn : async() => {
      try {
        const res = await fetch(`${baseURL}/api/admin/logout`,{
          method : 'POST',
          credentials : 'include',
          headers : {
            'Content-Type' : 'application/json'
          }
        })
        const resData = await res.json();
        if(!res.ok){
					throw new Error(resData.error || "something went wrong")
				}
      } catch (err) {
        console.log('error in homepage.js : ',err.message)
        
      }
    },
    onSuccess : () =>{
      toast.success('logged out');
      queryClient.invalidateQueries({
        queryKey : ['authAdmin']
      })
    
    }
  })
  return (
    <div className="min-h-dvh bg-linear-to-br from-emerald-600 via-teal-600 to-cyan-600 px-4 py-10 overflow-x-hidden">
  <div className="mx-auto w-full max-w-5xl">
    {/* Top card */}
    <div className="rounded-3xl bg-white/85 backdrop-blur-xl shadow-2xl ring-1 ring-white/30 overflow-hidden">
      {/* Header */}
      <div className="px-6 sm:px-10 py-10 border-b border-white/40 bg-linear-to-r from-emerald-600/10 to-cyan-600/10">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900">
              Welcome, <span className="text-emerald-700">{authAdmin?.username}</span>
              
            </h2>
            <p className="mt-2 text-sm sm:text-base text-gray-600">
              Manage events, create new ones, and keep everything organized.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-2xl bg-white/70 px-4 py-2 ring-1 ring-gray-200">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-sm font-medium text-gray-700">Admin Console</span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="px-6 sm:px-10 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link to="/create" className="block">
            <button
              className="w-full rounded-2xl border border-gray-200 bg-white/90 text-gray-900 font-semibold
                         px-5 py-4 shadow-sm hover:shadow-md transition
                         focus:outline-none focus:ring-4 focus:ring-emerald-200/70"
            >
              <div className="flex items-center gap-3">
                <span className="grid place-items-center h-10 w-10 rounded-xl bg-emerald-600 text-white">
                  <HiViewGridAdd />
                </span>
                <div className="text-left">
                  <div className="text-base">Create Event</div>
                  <div className="text-sm text-gray-600 font-normal">
                    Add a new event with details and schedule
                  </div>
                </div>
              </div>
            </button>
          </Link>

          <Link to="/allevents" className="block">
            <button
              className="w-full rounded-2xl border border-gray-200 bg-white/90 text-gray-900 font-semibold
                         px-5 py-4 shadow-sm hover:shadow-md transition
                         focus:outline-none focus:ring-4 focus:ring-teal-200/70"
            >
              <div className="flex items-center gap-3">
                <span className="grid place-items-center h-10 w-10 rounded-xl bg-teal-600 text-white">
                  <MdEventNote size="20" />
                </span>
                <div className="text-left">
                  <div className="text-base">Events</div>
                  <div className="text-sm text-gray-600 font-normal">
                    View, edit, and manage all events
                  </div>
                </div>
              </div>
            </button>
          </Link>
        </div>

        {/* Footer actions */}
        <div className="mt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <p className="text-sm text-gray-600">
            Quick tip: keep event titles consistent for easier searching.
          </p>

          <button
            className="inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 font-semibold
                       bg-rose-600 text-white shadow-sm hover:bg-rose-700 transition
                       focus:outline-none focus:ring-4 focus:ring-rose-200/70"
            onClick={logoutFn}
          >
            <SlLogout />
            Logout
          </button>
        </div>
      </div>
    </div>
  </div>
</div>

  )
}

export default HomePage