import { CircleAlert } from "lucide-react";

export default function FieldError({ id, children }) {
  if (!children) return null;

  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-[11.5px] font-semibold text-red-600">
      <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden="true" />
      {children}
    </p>
  );
}
