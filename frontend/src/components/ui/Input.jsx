import { forwardRef } from "react";
import clsx from "clsx";

const Input = forwardRef(
  ({ className, type = "text", ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        className={clsx(
          "w-full px-4 py-2 rounded-lg",
          "bg-slate-700/50 border border-slate-600/50",
          "text-white placeholder-slate-400",
          "focus:outline-none focus:ring-2 focus:ring-neon-blue focus:border-transparent",
          "transition-all duration-200",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";

export default Input;
