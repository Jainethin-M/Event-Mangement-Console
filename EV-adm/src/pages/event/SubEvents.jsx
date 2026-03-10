import React from 'react'
import { GrFormAdd, GrFormClose } from "react-icons/gr";


const SubEvents = ({inputs , setInputs}) => {
  const handleAddInput = () => {
      setInputs((prevInputs) => [
        ...prevInputs,
        { evName : "" , evDesc : "" },
      ]);
    };
  
    const handleInputChange = (index, field, value) => {
      setInputs((prevInputs) =>
        prevInputs.map((input, i) =>
          i === index ? { ...input, [field]: value } : input
        )
      );
    };
  
    const handleRemoveInput = (index) => {
      setInputs((prevInputs) => prevInputs.filter((_, i) => i !== index));
    };
  
    
  
    return (
     <div className="w-full rounded-3xl bg-white/85 backdrop-blur border border-amber-200 shadow-sm overflow-hidden">
  {/* Header */}
  <div className="px-6 sm:px-8 py-6 border-b border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50">
    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-center text-slate-900">
      Sub Events
    </h2>
    <p className="mt-1 text-center text-sm text-slate-600">
      Add one or more sub events for this event
    </p>
  </div>

  <div className="p-6 sm:p-8">
    <div className="space-y-4">
      {inputs.map((input, index) => (
        <div
          key={index}
          className="rounded-2xl border border-amber-200 bg-white shadow-sm p-5"
        >
          {/* Name */}
          <div className="form-control mb-4">
            <label className="label pb-2">
              <span className="label-text font-semibold text-slate-800">Name</span>
            </label>
            <input
              type="text"
              value={input.evName}
              onChange={(e) => handleInputChange(index, "evName", e.target.value)}
              placeholder="Enter name"
              className="w-full h-12 rounded-xl bg-white px-4 text-[15px] text-slate-900
                         border border-amber-200 shadow-sm placeholder:text-slate-400
                         focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-200/70
                         transition"
            />
          </div>

          {/* Description */}
          <div className="form-control mb-4">
            <label className="label pb-2">
              <span className="label-text font-semibold text-slate-800">Description</span>
            </label>
            <textarea
              placeholder="Enter event details"
              onChange={(e) => handleInputChange(index, "evDesc", e.target.value)}
              value={input.evDesc}
              required
              className="w-full min-h-[110px] rounded-xl bg-white px-4 py-3 text-[15px] text-slate-900
                         border border-amber-200 shadow-sm placeholder:text-slate-400
                         focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-200/70
                         transition resize-y"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => handleRemoveInput(index)}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold
                         bg-rose-600 text-white hover:bg-rose-700 transition
                         focus:outline-none focus:ring-4 focus:ring-rose-200/70"
            >
              <GrFormClose className="text-lg" /> Remove
            </button>
          </div>
        </div>
      ))}
    </div>

    {/* Add button */}
    <div className="mt-6">
      <button
        type="button"
        onClick={handleAddInput}
        className="w-full rounded-2xl px-5 py-4 font-semibold text-white
                   bg-gradient-to-r from-yellow-500 to-amber-500
                   hover:from-amber-500 hover:to-orange-500
                   shadow-lg shadow-orange-500/20 transition
                   focus:outline-none focus:ring-4 focus:ring-amber-200/70"
      >
        <span className="inline-flex items-center justify-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15 ring-1 ring-white/25">
            <GrFormAdd className="text-xl" />
          </span>
          <span>Add Event</span>
        </span>
      </button>
    </div>
  </div>
</div>

    );
}

export default SubEvents