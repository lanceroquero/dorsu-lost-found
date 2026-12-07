"use client";
import { useRef, useState } from "react";

const MAX_MB = 8;

// Resizes the picked image in the browser (max 800px, JPEG) and returns a data URL.
export default function ImageInput({ label, onChange }: { label: string; onChange: (dataUrl: string) => void }) {
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setError("");
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Please choose an image (JPG, PNG, WebP).");
    if (file.size > MAX_MB * 1024 * 1024) return setError(`That image is over ${MAX_MB} MB. Choose a smaller one.`);

    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 800 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      const url = canvas.toDataURL("image/jpeg", 0.7);
      setPreview(url);
      onChange(url);
      URL.revokeObjectURL(img.src);
    };
    img.onerror = () => setError("Could not read that image.");
    img.src = URL.createObjectURL(file);
  }

  function remove() {
    setPreview("");
    onChange("");
    if (input.current) input.current.value = "";
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium">{label}</label>
      <input ref={input} type="file" accept="image/*" onChange={pick} className="block w-full text-sm" />
      {error && <p className="text-sm text-red-600">{error}</p>}
      {preview && (
        <div className="flex items-start gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Preview" className="max-h-40 rounded border" />
          <button type="button" onClick={remove} className="text-sm text-red-700 underline">Remove photo</button>
        </div>
      )}
    </div>
  );
}
