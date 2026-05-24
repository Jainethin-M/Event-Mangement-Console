import React from 'react'
import { GrFormAdd, GrFormClose } from "react-icons/gr";

const fieldClass = "w-full border border-[#bcc6d1] bg-white px-3 text-sm text-[#18212b] outline-none transition focus:border-[#275483] focus:ring-2 focus:ring-[#dce7f2]";

const SubEvents = ({inputs , setInputs}) => {
  const handleAddInput = () => {
    setInputs((prevInputs) => [...prevInputs, { evName : "" , evDesc : "" }]);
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
    <div>
      <div className="border-b border-[#d7dde5] bg-[#f4f6f8] px-5 py-3">
        <h2 className="text-base font-bold text-[#1e2b38]">Sub Events</h2>
        <p className="mt-1 text-sm text-[#667382]">Optional nested activities within the main event.</p>
      </div>

      <div className="space-y-4 p-5">
        {inputs.map((input, index) => (
          <div key={index} className="border border-[#d7dde5] bg-white p-4">
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#314152]">Name</label>
                <input
                  type="text"
                  value={input.evName}
                  onChange={(e) => handleInputChange(index, "evName", e.target.value)}
                  className={`${fieldClass} h-10`}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#314152]">Description</label>
                <textarea
                  onChange={(e) => handleInputChange(index, "evDesc", e.target.value)}
                  value={input.evDesc}
                  className={`${fieldClass} min-h-[96px] py-3`}
                />
              </div>

              <button
                type="button"
                onClick={() => handleRemoveInput(index)}
                className="inline-flex h-9 items-center gap-2 border border-[#a74646] bg-[#9f2f2f] px-3 text-sm font-semibold text-white hover:bg-[#812626]"
              >
                <GrFormClose /> Remove
              </button>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={handleAddInput}
          className="inline-flex h-10 items-center gap-2 border border-[#7b8794] bg-[#eef2f6] px-4 text-sm font-semibold text-[#223142] hover:bg-[#e3e9ef]"
        >
          <GrFormAdd />
          Add Sub Event
        </button>
      </div>
    </div>
  );
}

export default SubEvents
