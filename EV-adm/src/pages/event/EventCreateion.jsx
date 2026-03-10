import React ,{useRef , useState} from 'react'
import {baseURL} from '../../constants/url.js'
import {useMutation} from '@tanstack/react-query'
import toast from 'react-hot-toast'

import EventCoordinatorInput from './EventCoordinatorInput.jsx'
// icons
import { GrTableAdd } from "react-icons/gr";
import SubEvents from './SubEvents.jsx'


const EventCreateion = () => {
  const [coordinators, setCoordinators] = useState([]);
  const [subEvents , setSubEvents] = useState([])

    const eventNameRef = useRef();
    const eventDetailsRef = useRef();
    const eventDateRef = useRef();
    const eventCountRef = useRef();
    const eventForRef = useRef();
  
    const {mutate : createEvent} = useMutation({
        mutationFn : async(e) => {
            e.preventDefault();
            
            const data = {
              eventName : eventNameRef.current.value,
              eventDetails : eventDetailsRef.current.value,
              eventDate : new Date(eventDateRef.current.value).toISOString(),
              expectedParticipantCount : parseFloat(eventCountRef.current.value),
              eventCoordinators : coordinators,
              eventFor : eventForRef.current.value,
              subEvents : subEvents,
    
            }
            
            if(!data.eventName){
                toast.error('event name missing')
                return
            }else if(!data.eventDetails){
                toast.error('event details missing')
                return
            }
            console.log('Data being sent:', JSON.stringify(data));
    
            try {
              const res = await fetch(`${baseURL}/api/event/create`,{
                method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    credentials : 'include',
                    body: JSON.stringify(data)
              })
              const resData = await res.json();
    
              if(!res.ok){
                throw new Error(res.error || 'something went worng')
              }
              toast.success('Event Created')
              return resData
            } catch (err) {
                toast.error(err.message)
            }
        },
        onSuccess : () => {
            
            eventNameRef.current.value = '';
            eventDetailsRef.current.value = '';
            eventDateRef.current.value = '';
            eventCountRef.current.value = '';
            eventForRef.current.value = '';
            setCoordinators([]);
            setSubEvents([]);
        }
    })

    
  return (
    <div className="relative h-dvh overflow-x-hidden overflow-y-scroll scroll-smooth bg-gradient-to-br from-yellow-500 via-amber-500 to-orange-500 px-4 py-10 [scrollbar-gutter:stable] [&::-webkit-scrollbar]:w-3

  [&::-webkit-scrollbar-track]:rounded-full
  [&::-webkit-scrollbar-thumb]:rounded-full
  
 
  
  [&::-webkit-scrollbar-thumb]:border-amber-100
 
 [&::-webkit-scrollbar-thumb]:bg-amber-300">


  {/* subtle glows */}
  <div className="pointer-events-none absolute inset-0 opacity-25 blur-3xl">
    <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-white/40" />
    <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-black/20" />
  </div>

  <div className="mx-auto w-full max-w-xl">

    <div className="rounded-3xl bg-white/85 backdrop-blur-xl shadow-2xl ring-1 ring-white/30 overflow-hidden">
      {/* header */}
      <div className="px-6 sm:px-10 pt-8 pb-6 bg-gradient-to-r from-yellow-600/10 to-orange-600/10 border-b border-white/40">
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-center text-gray-900">
          Create Event
        </h2>
        <p className="mt-2 text-center text-sm sm:text-base text-gray-600">
          Fill in the details to publish a new event
        </p>
      </div>

      <div className="px-6 sm:px-10 py-8">
        <form onSubmit={createEvent} className="space-y-5">
          {/* Event Name */}
          <div className="form-control">
            <label htmlFor="name" className="label pb-2">
              <span className="label-text font-semibold text-gray-800">Event Name</span>
            </label>
            <input
              type="text"
              placeholder="Enter event name"
              id="name"
              ref={eventNameRef}
              required
              className="w-full h-14 rounded-2xl bg-white/80 px-4 text-[15px] text-gray-900
                         border border-white/30 shadow-sm placeholder:text-gray-400
                         focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-200/70
                         transition"
            />
          </div>

          {/* Event Description */}
          <div className="form-control">
            <label htmlFor="detail" className="label pb-2">
              <span className="label-text font-semibold text-gray-800">Event Description</span>
            </label>
            <textarea
              placeholder="Enter event details"
              id="detail"
              ref={eventDetailsRef}
              required
              className="w-full min-h-[120px] rounded-2xl bg-white/80 px-4 py-3 text-[15px] text-gray-900
                         border border-white/30 shadow-sm placeholder:text-gray-400
                         focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-200/70
                         transition resize-y"
            />
          </div>

          {/* Date + Participant Count */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="form-control">
              <label htmlFor="Date" className="label pb-2">
                <span className="label-text font-semibold text-gray-800">Event Date</span>
              </label>
              <input
                type="date"
                id="Date"
                ref={eventDateRef}
                required
                className="w-full h-14 rounded-2xl bg-white/80 px-4 text-[15px] text-gray-900
                           border border-white/30 shadow-sm
                           focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-200/70
                           transition"
              />
            </div>

            <div className="form-control">
              <label htmlFor="ParticipantCount" className="label pb-2">
                <span className="label-text font-semibold text-gray-800">Expected Participants</span>
              </label>
              <input
                type="number"
                placeholder="e.g. 150"
                id="ParticipantCount"
                ref={eventCountRef}
                required
                className="w-full h-14 rounded-2xl bg-white/80 px-4 text-[15px] text-gray-900
                           border border-white/30 shadow-sm placeholder:text-gray-400
                           focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-200/70
                           transition"
              />
            </div>
          </div>

          {/* Coordinators */}
          <div className="form-control">
            <label className="label pb-2">
              <span className="label-text font-semibold text-gray-800">Event Coordinators</span>
            </label>
            <div className="rounded-2xl bg-white/70 border border-white/30 shadow-sm p-3">
              <EventCoordinatorInput inputs={coordinators} setInputs={setCoordinators} />
            </div>
          </div>

          {/* Event For */}
          <div className="form-control">
            <label htmlFor="select" className="label pb-2">
              <span className="label-text font-semibold text-gray-800">Event For</span>
            </label>
            <select
              name="select"
              id="select"
              ref={eventForRef}
              className="w-full h-14 rounded-2xl bg-white/80 px-4 text-[15px] text-gray-900
                         border border-white/30 shadow-sm
                         focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-200/70
                         transition"
            >
              <option value="Students">Students</option>
              <option value="Staffs">Staffs</option>
            </select>
          </div>

          {/* Sub Events */}
          <div className="form-control">
            <label className="label pb-2">
              <span className="label-text font-semibold text-gray-800">Sub Events</span>
            </label>
            <div className="rounded-2xl bg-white/70 border border-white/30 shadow-sm p-3">
              <SubEvents inputs={subEvents} setInputs={setSubEvents} />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="btn w-full h-12 sm:h-13 rounded-2xl border-0 text-white font-semibold tracking-wide
                       bg-gradient-to-r from-yellow-500 to-amber-500
                       hover:from-amber-500 hover:to-orange-500
                       active:scale-[0.99] transition-all duration-200
                       shadow-lg shadow-amber-500/25
                       focus:outline-none focus:ring-4 focus:ring-amber-200/70"
          >
            <span className="inline-flex items-center gap-2">
              <GrTableAdd />
              CREATE
            </span>
          </button>
        </form>
      </div>
    </div>
  </div>
</div>

  )
}

export default EventCreateion