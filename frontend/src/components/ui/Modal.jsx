import { motion, AnimatePresence } from "framer-motion";
import { useEffect } from "react";
import clsx from "clsx";

export function Modal({ isOpen, onClose, children, className }) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className={clsx(
              "fixed inset-0 flex items-center justify-center z-50 p-4",
              className
            )}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onClick={(e) => e.stopPropagation()}
          >
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function ModalContent({ className, children }) {
  return (
    <div
      className={clsx(
        "rounded-xl bg-slate-800/95 border border-slate-700/50 backdrop-blur-xl",
        "max-w-md w-full shadow-xl",
        className
      )}
    >
      {children}
    </div>
  );
}

export function ModalHeader({ className, children }) {
  return (
    <div className={clsx("px-6 py-4 border-b border-slate-700/50", className)}>
      {children}
    </div>
  );
}

export function ModalBody({ className, children }) {
  return <div className={clsx("px-6 py-4", className)}>{children}</div>;
}

export function ModalFooter({ className, children }) {
  return (
    <div
      className={clsx(
        "px-6 py-4 border-t border-slate-700/50 flex justify-end gap-2",
        className
      )}
    >
      {children}
    </div>
  );
}
