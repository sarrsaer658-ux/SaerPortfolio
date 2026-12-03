"use client";

import type { FormHTMLAttributes } from "react";
import { useLocale } from "@/components/locale-provider";
import { adminCopy } from "@/components/admin/admin-copy";

export function DeleteButton({ label }: { label?: string }) {
  const { locale } = useLocale();
  return (
    <button
      className="admin-danger-button"
      type="submit"
      onClick={(event) => {
        if (!window.confirm(adminCopy[locale].deleteConfirm)) event.preventDefault();
      }}
    >
      {label ?? adminCopy[locale].delete}
    </button>
  );
}

export function MediaDeleteButton({ action }: { action: FormHTMLAttributes<HTMLFormElement>["action"] }) {
  const { locale } = useLocale();
  return (
    <form action={action}>
      <button
        className="admin-danger-button"
        type="submit"
        onClick={(event) => {
          if (!window.confirm(adminCopy[locale].mediaDeleteConfirm)) event.preventDefault();
        }}
      >
        {adminCopy[locale].delete}
      </button>
    </form>
  );
}
