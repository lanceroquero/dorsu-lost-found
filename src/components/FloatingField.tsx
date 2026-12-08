"use client";
import { useState, useSyncExternalStore } from "react";

type Props = {
  id: string;
  label: string;
  type?: "text" | "email" | "password";
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  error?: string | null | false;
  valid?: boolean;
  autoComplete?: string;
  maxLength?: number;
  autoFocus?: boolean;
};

// Label floats up when the field is focused or filled; shows a check when valid.
export default function FloatingField({ id, label, type = "text", value, onChange, onBlur, error, valid, autoComplete, maxLength, autoFocus }: Props) {
  const [show, setShow] = useState(false);
  const [caps, setCaps] = useState(false);
  const isPassword = type === "password";

  // false on the server and while hydrating, true afterwards. Validation styling waits for it,
  // so the first client render always matches the server HTML.
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const isValid = mounted && !!valid;
  const err = mounted ? error : null;

  return (
    <div>
      <div className="relative">
        <input
          id={id}
          type={isPassword && show ? "text" : type}
          value={value}
          placeholder=" "
          autoComplete={autoComplete}
          maxLength={maxLength}
          autoFocus={autoFocus}
          aria-invalid={!!err}
          aria-describedby={err ? `${id}-err` : undefined}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          onKeyUp={isPassword ? (e) => setCaps(e.getModifierState("CapsLock")) : undefined}
          className={`peer w-full pb-2 pl-3 pt-6 text-base ${isPassword ? "pr-16" : "pr-10"} ${err ? "border-red-500!" : isValid ? "border-green-600!" : ""}`}
        />
        <label
          htmlFor={id}
          className="pointer-events-none absolute left-3 top-1.5 text-xs text-gray-500 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-focus:top-1.5 peer-focus:text-xs peer-focus:text-blue-600"
        >
          {label}
        </label>

        {isPassword ? (
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute inset-y-0 right-1 rounded px-2 text-sm text-gray-600 hover:text-gray-900">
            {show ? "Hide" : "Show"}
          </button>
        ) : isValid ? (
          <svg aria-hidden className="anim-pop absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-green-600" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 10.5l4 4 8-9" />
          </svg>
        ) : null}
      </div>

      {isPassword && caps && <p className="mt-1 text-xs text-yellow-800">Caps Lock is on.</p>}
      {err && <p id={`${id}-err`} className="anim-rise mt-1 text-sm text-red-600">{err}</p>}
    </div>
  );
}
