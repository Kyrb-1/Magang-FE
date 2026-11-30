import { ArrowRight, Loader2 } from "lucide-react";

export default function PrimaryButton({ children, pending = false }) {
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="group flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-700 via-emerald-600 to-leaf text-[14px] font-extrabold text-white shadow-[0_18px_34px_-20px_rgba(5,120,70,0.9)] transition hover:-translate-y-0.5 hover:shadow-[0_22px_38px_-20px_rgba(5,120,70,0.9)] focus-visible:ring-4 focus-visible:ring-emerald-600/25 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-75 disabled:hover:translate-y-0 disabled:hover:shadow-[0_18px_34px_-20px_rgba(5,120,70,0.9)]"
    >
      {pending ? (
        <>
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Memproses...
        </>
      ) : (
        <>
          {children}
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </>
      )}
    </button>
  );
}
