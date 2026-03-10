import React from "react";
import { GrFormAdd, GrFormClose } from "react-icons/gr";

const EventCoordinatorInput = ({inputs,setInputs}) => {
  // const [inputs, setInputs] = useState([]);

  const handleAddInput = () => {
    setInputs((prevInputs) => [
      ...prevInputs,
      { name: "", email: "", phone: "" },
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
    <h2 className="text-2xl font-extrabold tracking-tight text-center text-slate-900">
      Event Coordinators
    </h2>
    <p className="mt-1 text-center text-sm text-slate-600">
      Add one or more coordinators for this event
    </p>
  </div>

  <div className="p-6 sm:p-8">
    {/* List */}
    <div className="space-y-4">
      {inputs.map((input, index) => (
        <div
          key={index}
          className="rounded-2xl border border-amber-200 bg-white shadow-sm p-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Name */}
            <div className="form-control">
              <label className="label pb-2">
                <span className="label-text font-semibold text-slate-800">
                  Name
                </span>
              </label>
              <input
                type="text"
                value={input.name}
                onChange={(e) => handleInputChange(index, "name", e.target.value)}
                placeholder="Enter name"
                className="w-full h-12 rounded-xl bg-white px-4 text-[15px] text-slate-900
                           border border-amber-200 shadow-sm placeholder:text-slate-400
                           focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-200/70
                           transition"
              />
            </div>

            {/* Email */}
            <div className="form-control">
              <label className="label pb-2">
                <span className="label-text font-semibold text-slate-800">
                  Email
                </span>
              </label>
              <input
                type="email"
                value={input.email}
                onChange={(e) => handleInputChange(index, "email", e.target.value)}
                placeholder="Enter email"
                className="w-full h-12 rounded-xl bg-white px-4 text-[15px] text-slate-900
                           border border-amber-200 shadow-sm placeholder:text-slate-400
                           focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-200/70
                           transition"
              />
            </div>

            {/* Phone */}
            <div className="form-control sm:col-span-2">
              <label className="label pb-2">
                <span className="label-text font-semibold text-slate-800">
                  Phone Number
                </span>
              </label>
              <input
                type="tel"
                value={input.phoneNumber}
                onChange={(e) => handleInputChange(index, "phone", e.target.value)}
                placeholder="Enter phone number"
                className="w-full h-12 rounded-xl bg-white px-4 text-[15px] text-slate-900
                           border border-amber-200 shadow-sm placeholder:text-slate-400
                           focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-200/70
                           transition"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="mt-4 flex items-center justify-end">
            <button
              type="button"
              onClick={() => handleRemoveInput(index)}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold
                         bg-rose-600 text-white hover:bg-rose-700 transition
                         focus:outline-none focus:ring-4 focus:ring-rose-200/70"
            >
              <GrFormClose className="text-lg" />
              Remove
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
          <span>Add Coordinator</span>
        </span>
      </button>
    </div>
  </div>
</div>


  );
};

export default EventCoordinatorInput;
