import { useState, useEffect, useRef } from "react";
//If name is other it provides a checkBox which on selection provides additional text input to support
// provide it with checkboxes ref
//name of the option
//provide Fn to handleChange
// provide with index of the option
const Checkbox = ({
  name,
  callbackFn,
  groupkey,
  SetIsOtherChecked,
  interaction,
}) => {
  if (name !== "Other / Add Your Own") {
    return (
      <>
        <div className=" justify-end items-end inline-flex ">
          <input
            type="checkbox"
            id={`${interaction}-${groupkey}-${name}`}
            value={`${name}`}
            className="w-[18px] h-[18px] m-5 cursor-pointer accent-[#5F36D6] peer absolute"
            required=""
            onClick={(e) => {
              callbackFn(e);
            }}
          ></input>
          <label
            htmlFor={`${interaction}-${groupkey}-${name}`}
            className="inline-flex items-start justify-between w-full min-h-24 p-3 bg-slate-100 border-2 border-gray-200 rounded-2xl cursor-pointer peer-checked:border-[#5F36D6] peer-checked:bg-violet-50 peer-checked:text-gray-900 text-neutral-800 text-sm font-semibold font-dm-sans leading-5 ring-1 ring-inset ring-gray-200 transition-colors"
          >
            <div className="w-full text-sm font-semibold">
              {" "}
              {`${name}`}
            </div>
          </label>
        </div>
      </>
    );
  } else {
    return (
      <>
        <div className=" justify-end items-end inline-flex ">
          <input
            type="checkbox"
            id={`${interaction}-${groupkey}-${name}`}
            value={`${name}`}
            className="w-[18px] h-[18px] m-5 cursor-pointer accent-[#5F36D6] peer absolute"
            required=""
            onClick={(e) => {
              callbackFn(e);
              SetIsOtherChecked((prev) => !prev);
            }}
          ></input>
          <label
            htmlFor={`${interaction}-${groupkey}-${name}`}
            className="inline-flex items-start justify-between w-full min-h-24 p-3 bg-slate-100 border-2 border-gray-200 rounded-2xl cursor-pointer peer-checked:border-[#5F36D6] peer-checked:bg-violet-50 peer-checked:text-gray-900 text-neutral-800 text-sm font-semibold font-dm-sans leading-5 ring-1 ring-inset ring-gray-200 transition-colors"
          >
            <div className="w-full text-sm font-semibold">
              {" "}
              {`${name}`}
            </div>
          </label>
        </div>
      </>
    );
  }
};

export default Checkbox;
