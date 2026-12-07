"use client";
import { useState } from "react";

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">;

export default function PasswordInput({ className = "", ...props }: Props) {
  const [show, setShow] = useState(false);
  const [caps, setCaps] = useState(false);

  return (
    <div>
      <div className="relative">
        <input
          {...props}
          type={show ? "text" : "password"}
          className={`w-full p-2.5 pr-16 ${className}`}
          onKeyUp={(e) => setCaps(e.getModifierState("CapsLock"))}
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-1 rounded px-2 text-sm text-gray-600 hover:text-gray-900"
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
      {caps && <p className="mt-1 text-xs text-yellow-800">Caps Lock is on.</p>}
    </div>
  );
}
