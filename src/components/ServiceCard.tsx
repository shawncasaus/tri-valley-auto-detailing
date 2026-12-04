"use client";

/**
 * A service tile: a photo with the service name, revealing a bullet list of
 * what's included on hover (mouse), tap (touch) or Enter/Space (keyboard).
 */
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

type ServiceCardProps = {
  title: string;
  points: string[];
  imageUrl: string;
};

export default function ServiceCard({ title, points, imageUrl }: ServiceCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    setIsTouch("ontouchstart" in window || navigator.maxTouchPoints > 0);
  }, []);

  return (
    <div
      tabIndex={0}
      role="button"
      aria-label={`Service card for ${title}. Tap, hover or press Enter to see what's included.`}
      aria-expanded={isOpen}
      className="relative w-full aspect-[3/2] rounded-xl shadow-sm overflow-hidden cursor-pointer outline-none focus:ring-2 focus:ring-primary"
      onClick={() => isTouch && setIsOpen((open) => !open)}
      onMouseEnter={() => !isTouch && setIsOpen(true)}
      onMouseLeave={() => !isTouch && setIsOpen(false)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setIsOpen((open) => !open);
        }
      }}
      onBlur={() => setIsOpen(false)}
    >
      <Image
        src={imageUrl}
        alt={title}
        fill
        className="object-cover"
        sizes="(max-width: 640px) 100vw, 50vw"
      />
      <div className="absolute inset-0 bg-black/50 pointer-events-none" />

      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <h3 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-offwhite drop-shadow-md text-center px-4">
          {title}
        </h3>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="absolute inset-0 z-20 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          >
            <ul className="list-disc list-inside space-y-1 sm:space-y-3 text-white text-sm sm:text-base lg:text-lg text-left max-w-[90%]">
              {points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
