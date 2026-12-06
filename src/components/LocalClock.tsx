"use client";

import { useEffect, useState } from "react";

function formatLucknowTime(): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return "--:--";
  }
}

export function LocalClock({ uppercase = false }: { uppercase?: boolean }) {
  const [time, setTime] = useState<string>("--:--");

  useEffect(() => {
    const sync = () => setTime(formatLucknowTime());
    sync();
    const timer = window.setInterval(sync, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span className="font-mono-ui tabular-nums">
      {uppercase ? "LUCKNOW, IN" : "Lucknow"}
      {"  "}
      <span className="inline-block min-w-[9ch] text-[var(--text)]">
        {time} IST
      </span>
    </span>
  );
}
