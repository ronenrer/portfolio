"use client";

import { useState, type FormEvent } from "react";
import { useT } from "@/components/Locale";
import { TitleAnimation } from "@/components/TitleAnimation";


export function Contact() {
  const t = useT();
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error();
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="contact" className="pt-12 pb-0 md:pt-24 md:pb-0 relative z-10 mx-[-1.5rem] px-6 md:mx-[-3rem] md:px-12 lg:mx-[-5rem] lg:px-20 xl:mx-[-6rem] xl:px-24">
      <div className="max-w-5xl mx-auto flex flex-col items-center justify-center pt-12 pb-12 md:pt-24 md:pb-24">
        <TitleAnimation
          className="text-[2.5rem] sm:text-6xl md:text-7xl lg:text-8xl font-semibold tracking-[-0.045em] text-primary leading-[0.98] mb-6 w-full text-center text-balance"
          parts={[
            { text: t("Got an idea? ") },
            { text: "\n" },
            { text: t("Let's build it."), className: "text-brand" },
          ]}
        />
        <a href="mailto:ronenrer@gmail.com" className="mb-10 text-lg text-primary transition-colors hover:text-brand">
          ronenrer@gmail.com
        </a>
        
        <form onSubmit={onSubmit} className="w-full max-w-4xl flex flex-col gap-4">
          <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          <div className="flex flex-col md:flex-row gap-4 w-full">
            <div className="relative flex-1">
              <select name="topic" className="w-full appearance-none bg-transparent border border-primary/40 rounded-full px-6 py-4 text-primary outline-none focus:border-primary transition-colors cursor-pointer text-sm">
                <option value="consulting">{t("Consulting")}</option>
                <option value="design">{t("Design")}</option>
                <option value="dev">{t("Development")}</option>
              </select>
              <div className="absolute end-6 top-1/2 -translate-y-1/2 pointer-events-none text-primary">
                <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1 1L6 6L11 1" stroke="currentColor" strokeWidth="1" />
                </svg>
              </div>
            </div>
            <input type="text" name="name" autoComplete="name" placeholder={t("Your name")} className="flex-1 bg-transparent border border-primary/40 rounded-full px-6 py-4 text-primary outline-none focus:border-primary transition-colors placeholder:text-muted text-sm" />
            <input type="email" name="email" required autoComplete="email" placeholder={t("Your email")} className="flex-[1.5] bg-transparent border border-primary/40 rounded-full px-6 py-4 text-primary outline-none focus:border-primary transition-colors placeholder:text-muted text-sm" />
          </div>

          <div className="relative w-full">
            <input type="text" name="message" required placeholder={t("How may I help you?")} className="w-full bg-transparent border border-primary/40 rounded-full ps-6 pe-16 py-4 text-primary outline-none focus:border-primary transition-colors placeholder:text-muted text-sm" />
            <button type="submit" disabled={status === "sending"} aria-label={t("Send")} className="disabled:opacity-60 absolute end-2 top-1/2 rtl:-scale-x-100 -translate-y-1/2 w-[34px] h-[34px] bg-brand rounded-full flex items-center justify-center text-white hover:bg-primary transition-colors">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 7H11M11 7L7 3M11 7L7 11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>

          <p role="status" className="min-h-5 text-center text-sm text-primary">
            {status === "sent" && t("Thanks! I'll get back to you soon.")}
            {status === "error" && t("Something went wrong. Please email me directly.")}
          </p>

          <div className="flex flex-wrap gap-3 mt-4 items-start">
            {[
              { name: 'LinkedIn', href: 'https://www.linkedin.com/in/ronen-rashty-28955923/' },
              { name: 'WhatsApp', href: 'https://wa.me/972544274821' },
              { name: 'Email', href: 'mailto:ronenrer@gmail.com' },
            ].map(social => (
              <a key={social.name} href={social.href} className="flex items-center gap-2 bg-brand text-white px-5 py-2.5 rounded-full hover:bg-primary transition-colors text-xs font-light tracking-wide">
                {social.name}
                <svg className="rtl:-scale-x-100" width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1 9L9 1M9 1H3M9 1V7" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
            ))}
          </div>
        </form>
      </div>
    </section>
  );
};