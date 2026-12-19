"use client";
import { useEffect, useState } from "react";
import { useLanguage } from "../languageContext";

export default function DigitalClock() {
  const { language } = useLanguage();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => {
      if (!document.hidden) setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const locale = language === "mn" ? "mn-MN" : "en-GB";
  return (
    <div className="digital-clock" aria-live="off">
      <span className="clock-date">
        {now ? now.toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short" }) : " "}
      </span>
      <span className="clock-time">
        {now ? now.toLocaleTimeString("en-GB", { hour12: false }) : "--:--:--"}
      </span>
    </div>
  );
}
