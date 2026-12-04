"use client";

/**
 * Fixed site header with the logo, desktop navigation, and a collapsible menu
 * on small screens.
 */
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { useState } from "react";

const NAV_LINKS = [
  { href: "/gallery", label: "Gallery", ariaLabel: "View our gallery of auto detailing work" },
  { href: "/about", label: "About", ariaLabel: "Learn about our auto detailing services" },
  { href: "/#contact", label: "Contact", ariaLabel: "Contact us for auto detailing services" },
];

const FOCUS_RING =
  "focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-primary";

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 w-full z-50" role="banner">
      <div className="bg-primary/80 backdrop-blur-md text-white rounded-b-xl shadow-xl px-4 sm:px-6 py-3 sm:py-4">
        <div className="flex justify-between items-center max-w-6xl mx-auto">
          <Link
            href="/"
            className={`${FOCUS_RING} rounded-full`}
            aria-label="Tri-Valley Auto Detailing - Go to homepage"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.2 }}
              className="rounded-full cursor-pointer"
            >
              <Image
                src="/logo-alt.png"
                alt="Tri-Valley Auto Detailing Logo"
                width={160}
                height={46}
                className="rounded-full sm:w-[200px] sm:h-[58px]"
                priority
              />
            </motion.div>
          </Link>

          <button
            onClick={() => setIsMobileMenuOpen((open) => !open)}
            className={`sm:hidden p-2 rounded-lg ${FOCUS_RING}`}
            aria-label="Toggle mobile menu"
            aria-expanded={isMobileMenuOpen}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={isMobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
              />
            </svg>
          </button>

          <nav
            className="hidden sm:flex space-x-4 text-base font-medium text-secondary"
            aria-label="Main navigation"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`hover:underline rounded px-2 py-1 transition-all duration-200 ${FOCUS_RING}`}
                aria-label={link.ariaLabel}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {isMobileMenuOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            transition={{ duration: 0.3 }}
            className="sm:hidden mt-4 pt-4 border-t border-white/20"
            aria-label="Mobile navigation"
          >
            <div className="flex flex-col space-y-3">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-secondary hover:text-white rounded px-3 py-2 text-lg font-medium transition-all duration-200 ${FOCUS_RING}`}
                  aria-label={link.ariaLabel}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.nav>
        )}
      </div>
    </header>
  );
}
