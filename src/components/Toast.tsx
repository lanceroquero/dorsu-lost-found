"use client";
import { createContext, useCallback, useContext, useRef, useState } from "react";

type Kind = "success" | "error" | "info";
type ToastItem = { id: number; text: string; kind: Kind };

const Ctx = createContext<(text: string, kind?: Kind) => void>(() => {});
export const useToast = () => useContext(Ctx);

const colors: Record<Kind, string> = {
  success: "bg-[#0A1F44] text-white",
  error: "bg-red-700 text-white",
  info: "bg-gray-800 text-white",
};

export default function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const next = useRef(1);

  const push = useCallback((text: string, kind: Kind = "success") => {
    const id = next.current++;
    setItems((l) => [...l, { id, text, kind }]);
    setTimeout(() => setItems((l) => l.filter((t) => t.id !== id)), kind === "error" ? 6000 : 3500);
  }, []);

  return (
    <Ctx.Provider value={push}>
      {children}
      <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4">
        {items.map((t) => (
          <button
            key={t.id}
            onClick={() => setItems((l) => l.filter((x) => x.id !== t.id))}
            className={`anim-rise pointer-events-auto max-w-md rounded-lg px-4 py-2.5 text-left text-sm shadow-lg ${colors[t.kind]}`}
          >
            {t.text}
          </button>
        ))}
      </div>
    </Ctx.Provider>
  );
}
