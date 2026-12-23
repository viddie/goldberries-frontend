import { forwardRef } from "react";

export const ObjectName = forwardRef(function ObjectName({ children, ...props }, ref) {
  return (
    <span ref={ref} className="object-name" {...props}>
      {children}
    </span>
  );
});
