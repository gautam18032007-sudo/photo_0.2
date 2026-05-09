import clsx from "clsx";

export default function Label({ htmlFor, className, children, ...props }) {
  return (
    <label
      htmlFor={htmlFor}
      className={clsx(
        "block text-sm font-medium text-slate-300 mb-1",
        className
      )}
      {...props}
    >
      {children}
    </label>
  );
}
