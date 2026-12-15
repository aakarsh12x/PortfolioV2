"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import styles from "./FooterContact.module.css";

export function CopyEmailButton({ email }: { email: string }) {
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(""), 2400);
    return () => window.clearTimeout(timer);
  }, [message]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setMessage("Copied!");
    } catch {
      const address = document.getElementById("contact-email");
      if (address) window.getSelection()?.selectAllChildren(address);
      setMessage("Select the address to copy it");
    }
  }

  return (
    <div className={styles.copy}>
      <button type="button" onClick={copyEmail} aria-label="Copy email address" title="Copy email address">
        {message === "Copied!" ? <Check size={21} /> : <Copy size={21} />}
      </button>
      <span role="status">{message}</span>
    </div>
  );
}
