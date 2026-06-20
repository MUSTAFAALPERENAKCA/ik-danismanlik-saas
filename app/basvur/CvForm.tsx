"use client";

import { useState } from "react";

export default function CvForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    const formData = new FormData(e.currentTarget);
    formData.set("source", "self-apply");

    const res = await fetch("/api/cv/parse", { method: "POST", body: formData });
    setStatus(res.ok ? "done" : "error");
  }

  if (status === "done") {
    return (
      <div className="rounded border border-green-200 bg-green-50 p-4 text-sm text-green-800">
        CV&apos;niz alındı. Uygun bir pozisyon açıldığında sizinle iletişime geçeceğiz.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm text-black/60">
        CV&apos;nizi yükleyin, yapay zeka otomatik olarak bilgilerinizi havuzumuza ekleyecek. Uygun
        bir pozisyon açıldığında değerlendirilirsiniz.
      </p>
      <div>
        <label className="mb-1 block text-sm">CV (PDF)</label>
        <input name="cv" type="file" accept="application/pdf" required className="w-full" />
      </div>
      <button
        type="submit"
        disabled={status === "loading"}
        className="rounded bg-black px-4 py-2 text-sm text-white disabled:opacity-50"
      >
        {status === "loading" ? "Yükleniyor..." : "Başvur"}
      </button>
      {status === "error" && (
        <p className="text-sm text-red-600">Bir hata oluştu, lütfen tekrar deneyin.</p>
      )}
    </form>
  );
}
