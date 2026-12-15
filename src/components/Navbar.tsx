"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Brand } from "./Brand";
import styles from "./Hero.module.css";

function Links({ onFollow }: { onFollow?: () => void }) {
  return (
    <>
      <a onClick={onFollow} href="#experience">Experience</a>
      <a onClick={onFollow} href="#skills">Skills</a>
      <a onClick={onFollow} href="#work">Projects</a>
      <a onClick={onFollow} href="#about">About</a>
      <Link onClick={onFollow} href="/garden">Playground</Link>
    </>
  );
}

export function Navbar() {
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();
  return (
    <div className={styles.navbar}>
      <Brand />
      <nav aria-label="Main" className={styles.links}><Links /></nav>
      <div className={styles.actions}>
        <a href="#contact" className={`pill ${styles.talk}`}>
          Let’s talk <ArrowUpRight size={19} aria-hidden="true" />
        </a>
        <button
          type="button"
          className={styles.menu}
          onClick={() => menu.current?.showModal()}
          aria-label="Open menu"
          aria-haspopup="dialog"
        >
          <Menu size={27} />
        </button>
      </div>
      <dialog ref={menu} className={styles.menuPanel} aria-label="Site menu"
        onClick={e => { if (e.target === menu.current) close(); }}>
        <div>
          <button onClick={close} aria-label="Close menu"><X size={26} /></button>
          <nav aria-label="Mobile"><Links onFollow={close} /><a href="#contact" onClick={close}>Let’s talk</a></nav>
        </div>
      </dialog>
    </div>
  );
}
