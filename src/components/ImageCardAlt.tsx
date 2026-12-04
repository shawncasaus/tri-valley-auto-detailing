"use client";

/**
 * A photo card whose caption slides up from the bottom when tapped, clicked or
 * activated with the keyboard.
 */
import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";

type ImageCardAltProps = {
  description: string;
  imageUrl: string;
  heightRatio?: number;
  isTall?: boolean;
  sizes?: string;
};

export default function ImageCardAlt({
  description,
  imageUrl,
  heightRatio = 0.66,
  isTall = false,
  sizes = "(max-width: 768px) 100vw, 33vw",
}: ImageCardAltProps) {
  const [isOpen, setIsOpen] = useState(false);
  const ratio = heightRatio * (isTall ? 2 : 1);

  return (
    <div
      tabIndex={0}
      role="button"
      aria-label={`Auto detailing work image: ${description}`}
      aria-expanded={isOpen}
      className="relative w-full rounded-xl shadow-md overflow-hidden cursor-pointer outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
      style={{ aspectRatio: `1 / ${ratio}` }}
      onClick={() => setIsOpen((open) => !open)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setIsOpen((open) => !open);
        }
      }}
    >
      <Image
        src={imageUrl}
        alt={`Auto detailing work showing ${description.toLowerCase()}`}
        fill
        className="object-cover"
        sizes={sizes}
      />

      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: isOpen ? "0%" : "100%" }}
        transition={{ type: "tween", ease: "easeOut", duration: 0.4 }}
        className="absolute left-0 bottom-0 w-full min-h-[33%] max-h-full overflow-y-auto bg-black/70 text-white px-4 py-3 flex flex-col justify-center text-start z-20"
        aria-hidden={!isOpen}
      >
        <p className="text-sm">{description}</p>
      </motion.div>
    </div>
  );
}
