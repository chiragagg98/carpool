"use client";

import { useFormStatus } from "react-dom";

export function SubmitButton({
  children,
  variant = "green",
}: {
  children: React.ReactNode;
  variant?: "green" | "dark";
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={`btn w-full py-4 text-base ${
        variant === "dark" ? "btn-dark" : "btn-green"
      }`}
    >
      {pending ? "Please wait…" : children}
    </button>
  );
}
