import { passwordChecks, passwordStrength } from "@/lib/validate";

const labels = ["", "Weak", "Fair", "Good", "Strong"];
const bar = ["", "bg-red-500", "bg-orange-400", "bg-yellow-400", "bg-green-600"];

export default function PasswordStrength({ password }: { password: string }) {
  const score = passwordStrength(password);
  return (
    <div className="space-y-2" aria-live="polite">
      <div className="flex items-center gap-2">
        <div className="flex flex-1 gap-1">
          {[1, 2, 3, 4].map((i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full ${score >= i ? bar[score] : "bg-gray-200"}`} />
          ))}
        </div>
        <span className="w-12 text-xs text-gray-600">{password ? labels[score] || "Too short" : ""}</span>
      </div>
      <ul className="space-y-0.5 text-xs">
        {passwordChecks(password).map((c) => (
          <li key={c.label} className={c.ok ? "text-green-700" : "text-gray-500"}>
            {c.ok ? "✓" : "○"} {c.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
