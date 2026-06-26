import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "board" | "flat";
}

export function Card({ children, variant = "default", className = "", ...props }: CardProps) {
  const variants = {
    default: "bg-white border border-chalk-200 shadow-chalk rounded-2xl",
    board:   "bg-board-800 board-texture border border-board-700 shadow-chalk-md rounded-2xl text-chalk-100",
    flat:    "bg-chalk-100 border border-chalk-200 rounded-2xl",
  };
  return (
    <div
      className={[
        variants[variant],
        "transition-all duration-200",
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={["px-6 pt-6 pb-4 border-b border-chalk-200", className].join(" ")} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className = "", ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={["text-lg font-bold text-ink-700 tracking-tight", className].join(" ")} {...props}>
      {children}
    </h3>
  );
}

export function CardContent({ children, className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={["p-6", className].join(" ")} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={["px-6 py-4 border-t border-chalk-200 bg-chalk-100 rounded-b-2xl", className].join(" ")} {...props}>
      {children}
    </div>
  );
}
