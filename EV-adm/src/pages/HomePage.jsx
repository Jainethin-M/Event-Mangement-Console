import React from 'react'
import { useMutation , useQueryClient , useQuery } from '@tanstack/react-query'
import { baseURL } from '../constants/url'
import {Link} from 'react-router-dom'
import toast from 'react-hot-toast'
import { HiViewGridAdd } from "react-icons/hi";
import { MdEventNote } from "react-icons/md";
import { SlLogout } from "react-icons/sl";
import { HiMiniArrowTrendingUp } from "react-icons/hi2";

const metricCard = "border border-[#cfd6df] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(0,0,0,0.08)]";

const HomePage = () => {
  const queryClient = useQueryClient();
  const {data : authAdmin} = useQuery({queryKey : ['authAdmin']})
  const {data: events = []} = useQuery({
    queryKey: ['getEvents'],
    queryFn: async () => {
      const res = await fetch(`${baseURL}/api/event/allevents`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });
      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || 'something went wrong');
      return Array.isArray(resData) ? resData : [];
    },
    retry: false,
  });

  const {mutate : logoutFn} = useMutation({
    mutationFn : async() => {
      const res = await fetch(`${baseURL}/api/admin/logout`,{
        method : 'POST',
        credentials : 'include',
        headers : { 'Content-Type' : 'application/json' }
      })
      const resData = await res.json();
      if(!res.ok) throw new Error(resData.error || "something went wrong")
    },
    onSuccess : () =>{
      toast.success('logged out');
      queryClient.invalidateQueries({ queryKey : ['authAdmin'] })
    },
    onError: (err) => {
      toast.error(err.message);
    }
  })

  const now = new Date();
  const upcomingEvents = events
    .filter((event) => new Date(event.eventDate) >= now)
    .sort((a, b) => new Date(a.eventDate) - new Date(b.eventDate))
    .slice(0, 5);
  const totalParticipants = events.reduce((sum, event) => sum + Number(event.expectedParticipantCount || 0), 0);

  return (
    <div className="min-h-dvh bg-[#eef1f5] px-4 py-6">
      <div className="mx-auto max-w-7xl">
        <div className="border border-[#c8d0da] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
          <div className="border-b border-[#cfd6df] bg-[#f7f8fa] px-6 py-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-[0.24em] text-[#647180]">Event Administration</div>
                <h1 className="mt-1 text-2xl font-bold text-[#18212b]">Dashboard Overview</h1>
                <p className="mt-1 text-sm text-[#5d6977]">
                  Operator: <span className="font-semibold text-[#213041]">{authAdmin?.username}</span>
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Link to="/create">
                  <button className="inline-flex h-10 items-center gap-2 border border-[#2a5787] bg-[#275483] px-4 text-sm font-semibold text-white hover:bg-[#1f456b]">
                    <HiViewGridAdd />
                    New Event
                  </button>
                </Link>
                <Link to="/allevents">
                  <button className="inline-flex h-10 items-center gap-2 border border-[#b7c2cd] bg-[#f5f7fa] px-4 text-sm font-semibold text-[#223142] hover:bg-[#edf2f7]">
                    <MdEventNote />
                    Event Registry
                  </button>
                </Link>
                <button
                  className="inline-flex h-10 items-center gap-2 border border-[#a74646] bg-[#9f2f2f] px-4 text-sm font-semibold text-white hover:bg-[#812626]"
                  onClick={logoutFn}
                >
                  <SlLogout />
                  Sign Out
                </button>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="grid gap-4 md:grid-cols-3">
              <div className={metricCard}>
                <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#677484]">Total Events</div>
                <div className="mt-3 text-3xl font-bold text-[#18212b]">{events.length}</div>
                <div className="mt-2 text-sm text-[#62707f]">Registered in the current workspace</div>
              </div>
              <div className={metricCard}>
                <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#677484]">Upcoming Schedule</div>
                <div className="mt-3 text-3xl font-bold text-[#18212b]">{upcomingEvents.length}</div>
                <div className="mt-2 text-sm text-[#62707f]">Open events with future dates</div>
              </div>
              <div className={metricCard}>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#677484]">
                  <HiMiniArrowTrendingUp />
                  Planned Capacity
                </div>
                <div className="mt-3 text-3xl font-bold text-[#18212b]">{totalParticipants}</div>
                <div className="mt-2 text-sm text-[#62707f]">Expected participants across events</div>
              </div>
            </div>

            <div className="mt-6 grid gap-6 xl:grid-cols-[1.45fr_0.85fr]">
              <section className="border border-[#cfd6df] bg-white">
                <div className="border-b border-[#d7dde5] bg-[#f7f8fa] px-5 py-3">
                  <div className="text-sm font-bold text-[#213041]">Upcoming Events</div>
                </div>
                <div className="p-5">
                  {upcomingEvents.length === 0 ? (
                    <div className="border border-dashed border-[#c7d0da] bg-[#fafbfd] px-4 py-6 text-sm text-[#607080]">
                      No upcoming events are scheduled.
                    </div>
                  ) : (
                    <div className="overflow-hidden border border-[#d7dde5]">
                      <table className="w-full border-collapse text-sm">
                        <thead className="bg-[#eef2f6] text-left text-[#445262]">
                          <tr>
                            <th className="border-b border-[#d7dde5] px-4 py-3 font-semibold">Event</th>
                            <th className="border-b border-[#d7dde5] px-4 py-3 font-semibold">Audience</th>
                            <th className="border-b border-[#d7dde5] px-4 py-3 font-semibold">Date</th>
                            <th className="border-b border-[#d7dde5] px-4 py-3 font-semibold">Capacity</th>
                          </tr>
                        </thead>
                        <tbody>
                          {upcomingEvents.map((event) => (
                            <tr key={event._id} className="hover:bg-[#fafbfd]">
                              <td className="border-b border-[#eef2f5] px-4 py-3 font-medium text-[#1f2d3a]">{event.eventName}</td>
                              <td className="border-b border-[#eef2f5] px-4 py-3 text-[#5e6a78]">{event.eventFor || '-'}</td>
                              <td className="border-b border-[#eef2f5] px-4 py-3 text-[#5e6a78]">{new Date(event.eventDate).toLocaleDateString()}</td>
                              <td className="border-b border-[#eef2f5] px-4 py-3 text-[#5e6a78]">{event.expectedParticipantCount || 0}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </section>

              <section className="border border-[#cfd6df] bg-white">
                <div className="border-b border-[#d7dde5] bg-[#f7f8fa] px-5 py-3">
                  <div className="text-sm font-bold text-[#213041]">Operations Notes</div>
                </div>
                <div className="space-y-4 p-5 text-sm text-[#5d6977]">
                  <div className="border border-[#d7dde5] bg-[#fafbfd] px-4 py-4">
                    Confirm coordinator contacts before publishing event links.
                  </div>
                  <div className="border border-[#d7dde5] bg-[#fafbfd] px-4 py-4">
                    Keep event names stable to avoid duplicate operational records.
                  </div>
                  <div className="border border-[#d7dde5] bg-[#fafbfd] px-4 py-4">
                    Review participant targets regularly for overbooked sessions.
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HomePage
