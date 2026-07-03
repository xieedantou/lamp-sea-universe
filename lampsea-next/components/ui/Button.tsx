import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "outline";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      fullWidth = false,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--bg-deep)] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none";

    const variants = {
      primary:
        "text-white hover:scale-105 active:scale-95 focus:ring-neon-blue/50",
      secondary:
        "bg-white/10 text-white hover:bg-white/15 border border-white/10",
      ghost: "text-white/70 hover:text-white hover:bg-white/5",
      outline:
        "border border-white/20 text-white hover:bg-white/5 hover:border-white/30",
    };

    const sizes = {
      sm: "px-3 py-1.5 text-sm",
      md: "px-5 py-2.5 text-sm",
      lg: "px-7 py-3.5 text-base",
    };

    const getGradient = () => {
      if (variant !== "primary") return {};
      return {
        background:
          "linear-gradient(135deg, var(--neon-blue), var(--neon-purple))",
        boxShadow: "0 4px 20px rgba(91, 140, 255, 0.3)",
      };
    };

    return (
      <button
        ref={ref}
        className={cn(
          baseStyles,
          variants[variant],
          sizes[size],
          fullWidth && "w-full",
          className
        )}
        style={getGradient()}
        disabled={disabled}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
