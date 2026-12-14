"use client";

import { useState } from "react";

export function EditBookFiles({
  hasCover,
}: {
  hasCover: boolean;
}) {
  const [coverName, setCoverName] = useState("");
  const [pdfName, setPdfName] = useState("");

  return (
    <div className="grid gap-3 md:col-span-2 md:grid-cols-2">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex cursor-pointer items-center border border-clay/60 bg-clay/15 px-4 py-2 text-[0.68rem] font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:bg-clay hover:text-paper">
          {hasCover ? "Заменить обложку" : "Добавить обложку"}
          <input
            type="file"
            name="coverFile"
            accept="image/*"
            onChange={(e) => setCoverName(e.target.files?.[0]?.name ?? "")}
            className="sr-only"
          />
        </label>
        <span className="text-xs text-muted">
          {coverName || (hasCover ? "Текущая сохранится" : "Обложка не загружена")}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex cursor-pointer items-center border border-line bg-white/[0.04] px-4 py-2 text-[0.68rem] font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:border-clay hover:text-clay">
          Заменить PDF
          <input
            type="file"
            name="pdfFile"
            accept=".pdf,application/pdf"
            onChange={(e) => setPdfName(e.target.files?.[0]?.name ?? "")}
            className="sr-only"
          />
        </label>
        <span className="text-xs text-muted">
          {pdfName || "Текущий PDF сохранится"}
        </span>
      </div>
    </div>
  );
}
