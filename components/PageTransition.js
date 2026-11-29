"use client";

import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function PageTransition({ children }) {
  const pathname = usePathname();

  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return (
    <MotionConfig reducedMotion="user">
      <div id="route-content" className="page-content">
        {children}
      </div>
    </MotionConfig>
  );
}
