"use client";

import { useState } from "react";

export function PdfPicker() {
  const [pdfName, setPdfName] = useState("");
  const [coverName, setCoverName] = useState("");

  return (
    <div className="grid gap-4 md:col-span-2 md:grid-cols-2">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex cursor-pointer items-center border border-clay/60 bg-clay/15 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:bg-clay hover:text-paper">
          Выбрать PDF-файл *
          <input
            type="file"
            name="pdfFile"
            accept=".pdf,application/pdf"
            required
            onChange={(e) => setPdfName(e.target.files?.[0]?.name ?? "")}
            className="sr-only"
          />
        </label>
        <span className="text-xs text-muted">
          {pdfName ? `PDF: ${pdfName}` : "PDF не выбран"}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex cursor-pointer items-center border border-line bg-white/[0.04] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:border-clay hover:text-clay">
          Выбрать обложку
          <input
            type="file"
            name="coverFile"
            accept="image/*"
            onChange={(e) => setCoverName(e.target.files?.[0]?.name ?? "")}
            className="sr-only"
          />
        </label>
        <span className="text-xs text-muted">
          {coverName ? `Обложка: ${coverName}` : "Необязательно"}
        </span>
      </div>
    </div>
  );
}
