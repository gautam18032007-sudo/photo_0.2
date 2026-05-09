import { motion } from "framer-motion";
import { useState } from "react";
import clsx from "clsx";

export function Tabs({ defaultValue, children, className }) {
  const [activeTab, setActiveTab] = useState(defaultValue);

  return (
    <div className={className}>
      {Array.isArray(children) ? (
        children.map(child =>
          child.type === TabsList
            ? child
            : null
        )
      ) : null}
      {Array.isArray(children) ? (
        children.map(child =>
          child.type === TabsContent && child.props.value === activeTab
            ? child
            : null
        )
      ) : null}
    </div>
  );
}

export function TabsList({ children, className }) {
  return (
    <div
      className={clsx(
        "flex gap-1 p-1 rounded-lg bg-slate-800/50 border border-slate-700/50 mb-4",
        className
      )}
    >
      {children}
    </div>
  );
}

export function TabsTrigger({ value, children, ...props }) {
  return (
    <motion.button
      className={clsx(
        "px-4 py-2 rounded-md text-sm font-medium transition-all",
        "text-slate-300 hover:text-white"
      )}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      {...props}
    >
      {children}
    </motion.button>
  );
}

export function TabsContent({ value, children, className }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
}
