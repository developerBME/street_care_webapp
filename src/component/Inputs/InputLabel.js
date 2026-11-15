import React from "react";

export default function InputLabel({
  label,
  children,
  fontWeight = "[500]",
  fontSize = "[14px]",
  textColor = "zinc-700",
  className = "",
  requiredLabel = false,
  error = "",
  onBlur,
}) {
  return (
    <div
      className="self-stretch w-full h-fit flex-col justify-start items-start flex "
      onBlur={onBlur}
    >
      <div
        className={
          className
            ? className
            : `text-${textColor} text-${fontSize} font-${fontWeight} leading-[20px] tracking-[0%] font-dm-sans mb-2`
        }
      >
        {label}
        {requiredLabel ? "*" : ""}
      </div>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
