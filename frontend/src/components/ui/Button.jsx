import { forwardRef } from "react";
import { motion } from "framer-motion";
import clsx from "clsx";

const Button = forwardRef(
  (
    {
      variant = "primary",
      size = "md",
      className,
      disabled,
      children,
      whileHover,
      whileTap,
      ...props
    },
    ref
  ) => {
    const baseStyles = "font-medium rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-2";
    
    const variants = {
      primary: "bg-neon-blue text-slate-900 hover:shadow-neon-blue disabled:opacity-50",
      secondary: "bg-slate-700 text-white hover:bg-slate-600 disabled:opacity-50",
      danger: "bg-red-600 text-white hover:bg-red-700 disabled:opacity-50",
      ghost: "text-slate-100 hover:bg-slate-700/50 disabled:opacity-50",
      glass: "bg-glass backdrop-blur-glass text-white hover:bg-white/20 disabled:opacity-50",
    };

    const sizes = {
      sm: "px-3 py-1.5 text-sm",
      md: "px-4 py-2 text-base",
      lg: "px-6 py-3 text-lg",
      xl: "px-8 py-4 text-xl",
    };

    return (
      <motion.button
        ref={ref}
        className={clsx(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled}
        whileHover={whileHover || { scale: 1.02 }}
        whileTap={whileTap || { scale: 0.98 }}
        transition={{ type: "spring", stiffness: 400, damping: 17 }}
        {...props}
      >
        {children}
      </motion.button>
    );
  }
);

Button.displayName = "Button";

export default Button;
