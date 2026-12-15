"use client";

import { useEffect, useState } from "react";
import { SITE_INFO } from "@/content/site";
import { MapPin } from "lucide-react";

const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true,
});

export function LocalClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    let timer: number;
    function update() {
      setTime(clock.format(new Date()));
      timer = window.setTimeout(update, 60020 - Date.now() % 60000);
    }
    update();
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div>
      <MapPin size={17} aria-hidden="true" />
      <span>{SITE_INFO.location}</span>
      <span>{time}</span>
    </div>
  );
}
