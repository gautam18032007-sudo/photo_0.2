import { motion } from "framer-motion";
import clsx from "clsx";

export function Card({ className, children, ...props }) {
  return (
    <motion.div
      className={clsx(
        "rounded-xl bg-slate-800/50 border border-slate-700/50 backdrop-blur-glass",
        "hover:border-slate-600/50 transition-all duration-300",
        className
      )}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function CardHeader({ className, children, ...props }) {
  return (
    <div className={clsx("px-6 py-4 border-b border-slate-700/30", className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({ className, children, ...props }) {
  return (
    <h3 className={clsx("text-lg font-semibold text-white", className)} {...props}>
      {children}
    </h3>
  );
}

export function CardDescription({ className, children, ...props }) {
  return (
    <p className={clsx("text-sm text-slate-400", className)} {...props}>
      {children}
    </p>
  );
}

export function CardContent({ className, children, ...props }) {
  return (
    <div className={clsx("px-6 py-4", className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ className, children, ...props }) {
  return (
    <div className={clsx("px-6 py-4 border-t border-slate-700/30 flex justify-end gap-2", className)} {...props}>
      {children}
    </div>
  );
}
