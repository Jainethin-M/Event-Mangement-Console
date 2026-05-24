import React from "react";
import { GrFormAdd, GrFormClose } from "react-icons/gr";

const fieldClass = "h-10 w-full border border-[#bcc6d1] bg-white px-3 text-sm text-[#18212b] outline-none transition focus:border-[#275483] focus:ring-2 focus:ring-[#dce7f2]";

const EventCoordinatorInput = ({inputs,setInputs}) => {
  const handleAddInput = () => {
    setInputs((prevInputs) => [...prevInputs, { name: "", email: "", phone: "" }]);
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
        <h2 className="text-base font-bold text-[#1e2b38]">Coordinators</h2>
        <p className="mt-1 text-sm text-[#667382]">Contact records for event owners.</p>
      </div>

      <div className="space-y-4 p-5">
        {inputs.map((input, index) => (
          <div key={index} className="border border-[#d7dde5] bg-white p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#314152]">Name</label>
                <input type="text" value={input.name} onChange={(e) => handleInputChange(index, "name", e.target.value)} className={fieldClass} />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#314152]">Email</label>
                <input type="email" value={input.email} onChange={(e) => handleInputChange(index, "email", e.target.value)} className={fieldClass} />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-[#314152]">Phone</label>
                <input type="tel" value={input.phone} onChange={(e) => handleInputChange(index, "phone", e.target.value)} className={fieldClass} />
              </div>
            </div>

            <div className="mt-4">
              <button
                type="button"
                onClick={() => handleRemoveInput(index)}
                className="inline-flex h-9 items-center gap-2 border border-[#a74646] bg-[#9f2f2f] px-3 text-sm font-semibold text-white hover:bg-[#812626]"
              >
                <GrFormClose />
                Remove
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
          Add Coordinator
        </button>
      </div>
    </div>
  );
};

export default EventCoordinatorInput;
