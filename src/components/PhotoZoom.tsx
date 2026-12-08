"use client";
import { useEffect, useRef, useState } from "react";

// A photo you can click to enlarge. Esc, the ✕ button, or a click outside closes it.
export default function PhotoZoom({ src, alt, className = "max-h-72" }: { src: string; alt: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Enlarge photo: ${alt}`}
        title="Click to enlarge"
        className="group relative block w-fit cursor-zoom-in overflow-hidden rounded-lg border"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} className={`${className} block transition-transform duration-300 group-hover:scale-[1.03]`} />
        <span className="absolute bottom-2 right-2 rounded-full bg-[#0A1F44]/85 px-2.5 py-1 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          Click to enlarge
        </span>
      </button>

      <dialog
        ref={ref}
        aria-label={alt}
        onCancel={(e) => {
          e.preventDefault();
          setOpen(false);
        }}
        onClick={(e) => e.target === ref.current && setOpen(false)}
        className="m-auto max-h-[92vh] max-w-[94vw] overflow-visible bg-transparent p-0 backdrop:bg-[#0A1F44]/80"
      >
        {open && (
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={alt} className="max-h-[88vh] max-w-[92vw] rounded-lg bg-white" />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              title="Close"
              className="absolute -right-3 -top-3 grid h-9 w-9 place-items-center rounded-full bg-white text-lg text-[#0A1F44] shadow-lg transition-transform hover:scale-110"
            >
              ✕
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}
