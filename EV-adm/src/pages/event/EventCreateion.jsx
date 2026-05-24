import React ,{useRef , useState} from 'react'
import { useNavigate } from 'react-router-dom'
import {baseURL} from '../../constants/url.js'
import {useMutation} from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { validatePassword } from '../../utils/authValidation.js'

import EventCoordinatorInput from './EventCoordinatorInput.jsx'
import { GrTableAdd } from "react-icons/gr";
import SubEvents from './SubEvents.jsx'

const sanitizeCoordinatorEntries = (entries) =>
  entries
    .map((item) => ({
      name: item?.name?.trim() || '',
      email: item?.email?.trim().toLowerCase() || '',
      phone: item?.phone?.trim() || '',
    }))
    .filter((item) => item.name || item.email || item.phone);

const sanitizeSubEvents = (entries) =>
  entries
    .map((item) => ({
      evName: item?.evName?.trim() || '',
      evDesc: item?.evDesc?.trim() || '',
    }))
    .filter((item) => item.evName);

const labelClass = "mb-2 block text-sm font-semibold text-[#314152]";
const inputClass = "h-11 w-full border border-[#bcc6d1] bg-white px-3 text-[#18212b] outline-none transition focus:border-[#275483] focus:ring-2 focus:ring-[#dce7f2]";

const EventCreateion = () => {
  const navigate = useNavigate();
  const [coordinators, setCoordinators] = useState([]);
  const [subEvents , setSubEvents] = useState([])

  const eventNameRef = useRef();
  const eventDetailsRef = useRef();
  const eventDateRef = useRef();
  const eventCountRef = useRef();
  const eventForRef = useRef();
  const managerPasswordRef = useRef();
  
  const {mutate : createEvent} = useMutation({
    mutationFn : async(e) => {
      e.preventDefault();
      const eventDate = eventDateRef.current.value;
      
      const data = {
        eventName : eventNameRef.current.value.trim(),
        eventDetails : eventDetailsRef.current.value.trim(),
        eventDate : eventDate ? new Date(eventDate).toISOString() : '',
        expectedParticipantCount : parseFloat(eventCountRef.current.value),
        eventCoordinators : sanitizeCoordinatorEntries(coordinators),
        eventFor : eventForRef.current.value,
        subEvents : sanitizeSubEvents(subEvents),
        managerPassword: managerPasswordRef.current.value,
      }
      
      if(!data.eventName) throw new Error('event name missing')
      if(!data.eventDetails) throw new Error('event details missing')
      if(!eventDate) throw new Error('event date missing')
      if(Number.isNaN(data.expectedParticipantCount) || data.expectedParticipantCount < 0) {
        throw new Error('invalid participant count')
      }
      if(!data.managerPassword) throw new Error('event password missing')
      if(!validatePassword(data.managerPassword)) {
        throw new Error('event password must include uppercase, lowercase and number')
      }
  
      const res = await fetch(`${baseURL}/api/event/create`,{
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials : 'include',
        body: JSON.stringify(data)
      })
      const resData = await res.json();

      if(!res.ok) throw new Error(resData.error || 'something went worng')
      return resData
    },
    onSuccess : () => {
      toast.success('Event Created')
      eventNameRef.current.value = '';
      eventDetailsRef.current.value = '';
      eventDateRef.current.value = '';
      eventCountRef.current.value = '';
      eventForRef.current.value = '';
      managerPasswordRef.current.value = '';
      setCoordinators([]);
      setSubEvents([]);
      navigate('/allevents');
    },
    onError: (err) => {
      toast.error(err.message)
    }
  })

  return (
    <div className="min-h-dvh bg-[#eef1f5] px-4 py-6">
      <div className="mx-auto max-w-6xl border border-[#c8d0da] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
        <div className="border-b border-[#d7dde5] bg-[#f7f8fa] px-6 py-4">
          <h1 className="text-2xl font-bold text-[#18212b]">Event Setup</h1>
          <p className="mt-1 text-sm text-[#62707f]">Create and configure a new event record.</p>
        </div>

        <div className="p-6">
          <form onSubmit={createEvent} className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <label htmlFor="name" className={labelClass}>Event Name</label>
                <input type="text" id="name" ref={eventNameRef} required className={inputClass} />
              </div>

              <div>
                <label htmlFor="select" className={labelClass}>Event For</label>
                <select id="select" ref={eventForRef} className={inputClass}>
                  <option value="Students">Students</option>
                  <option value="Staffs">Staffs</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="detail" className={labelClass}>Event Description</label>
              <textarea
                id="detail"
                ref={eventDetailsRef}
                required
                className="min-h-[120px] w-full border border-[#bcc6d1] bg-white px-3 py-3 text-[#18212b] outline-none transition focus:border-[#275483] focus:ring-2 focus:ring-[#dce7f2]"
              />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <label htmlFor="Date" className={labelClass}>Event Date</label>
                <input type="date" id="Date" ref={eventDateRef} required min={new Date().toISOString().split('T')[0]} className={inputClass} />
              </div>

              <div>
                <label htmlFor="ParticipantCount" className={labelClass}>Expected Participants</label>
                <input type="number" id="ParticipantCount" ref={eventCountRef} required min="0" className={inputClass} />
              </div>
            </div>

            <div>
              <label htmlFor="managerPassword" className={labelClass}>Event Password</label>
              <input
                type="password"
                id="managerPassword"
                ref={managerPasswordRef}
                required
                className={inputClass}
              />
              <p className="mt-2 text-xs text-[#677484]">
                This password is used in the event manager application for Print ID and Attendance access.
              </p>
              <p className="mt-1 text-xs text-[#677484]">
                Minimum 8 characters with uppercase, lowercase, and number.
              </p>
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
              <div className="border border-[#cfd6df] bg-[#fbfcfd]">
                <EventCoordinatorInput inputs={coordinators} setInputs={setCoordinators} />
              </div>
              <div className="border border-[#cfd6df] bg-[#fbfcfd]">
                <SubEvents inputs={subEvents} setInputs={setSubEvents} />
              </div>
            </div>

            <div className="border-t border-[#d7dde5] pt-5">
              <button
                type="submit"
                className="inline-flex h-11 items-center gap-2 border border-[#20476f] bg-[#275483] px-5 text-sm font-semibold text-white hover:bg-[#1f456b]"
              >
                <GrTableAdd />
                Create Event
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default EventCreateion
