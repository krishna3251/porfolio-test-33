"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import KMonogram from "@/components/KMonogram";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const navItems = [
  ["/projects", "Projects"],
  ["/bots", "Bot Lab"],
  ["/thumbnails", "Thumbnails"],
  ["/#about", "About"],
];

export default function Navbar() {
  const pathname = usePathname();
  const [menuPath, setMenuPath] = useState(null);
  const root = useRef(null);
  const progressRef = useRef(null);
  const menuButton = useRef(null);
  const open = menuPath === pathname;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      setMenuPath(null);
      menuButton.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useGSAP(
    () => {
      if (!progressRef.current) return;
      gsap.set(progressRef.current, { scaleX: 0, transformOrigin: "left center" });
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          if (progressRef.current) {
            gsap.set(progressRef.current, { scaleX: self.progress });
          }
        },
      });
    },
    { scope: root, dependencies: [pathname], revertOnUpdate: true }
  );

  if (pathname.startsWith("/admin") || pathname === "/thumbnails/view") return null;

  return (
    <header ref={root} className="cinema-header">
      <div className="cinema-nav-inner cinema-wrap">
        <Link
          className="cinema-brand"
          href="/"
          aria-label="Krishna Soni home"
          onClick={() => setMenuPath(null)}
        >
          <span className="cinema-brand-mark" aria-hidden="true">
            <KMonogram size={37} feather />
          </span>
          <span translate="no">KRISHNA</span>
        </Link>

        <nav className="cinema-nav-links" aria-label="Primary navigation">
          {navItems.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className="cinema-nav-link"
              aria-current={pathname === href ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="cinema-nav-actions">
          <Link href="/#contact" className="cinema-btn cinema-btn--primary cinema-nav-cta">
            Contact<span className="link-arrow" aria-hidden="true" />
          </Link>
          <button
            ref={menuButton}
            type="button"
            className="cinema-menu-btn"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            aria-controls="cinema-mobile-nav"
            onClick={() => setMenuPath(open ? null : pathname)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      <span ref={progressRef} className="cinema-progress" aria-hidden="true" />

      {open && (
        <nav
          id="cinema-mobile-nav"
          className="cinema-mobile-drawer"
          aria-label="Mobile navigation"
        >
          {navItems.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className="cinema-mobile-card"
              onClick={() => setMenuPath(null)}
            >
              <span>{label}</span>
            </Link>
          ))}
          <Link
            href="/#contact"
            className="cinema-btn cinema-btn--primary"
            onClick={() => setMenuPath(null)}
          >
            Contact<span className="link-arrow" aria-hidden="true" />
          </Link>
        </nav>
      )}
    </header>
  );
}
