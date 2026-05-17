import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md" | "lg";
}

export function Avatar({ className, size = "md", children, ...props }: AvatarProps) {
  return (
    <div
      className={cn(
        "rounded-full flex items-center justify-center shrink-0",
        size === "sm" && "w-6 h-6",
        size === "md" && "w-8 h-8",
        size === "lg" && "w-10 h-10",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
