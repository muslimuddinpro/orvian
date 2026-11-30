"use client";
import { useState } from "react";
import { useLang } from "./LanguageProvider";

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const { t } = useLang();
  const faqs = t.home.faq;
  return (
    <div>
      {faqs.map((f, i) => (
        <div className="faq-item" key={f.q}>
          <button
            type="button"
            className="faq-q"
            aria-expanded={open === i}
            onClick={() => setOpen(open === i ? null : i)}
          >
            {f.q}
            <span className="faq-mark" aria-hidden="true">{open === i ? "−" : "+"}</span>
          </button>
          {open === i && <p className="faq-a">{f.a}</p>}
        </div>
      ))}
    </div>
  );
}
