"use client";

/**
 * Featured gallery card: a photo that shrinks into the corner when clicked to
 * reveal the story behind the project underneath it.
 */
import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";

type ImageCardProps = {
  title: string;
  description: string;
  imageUrl: string;
  background?: string;
  blackText?: boolean;
  heightRatio?: number;
};

const IMAGE_EXPANDED = { width: "100%", height: "100%", borderRadius: "0rem", translateX: "0%", translateY: "0%", opacity: 1 };
const IMAGE_COLLAPSED = { width: "6rem", height: "6rem", borderRadius: "50%", translateX: "-50%", translateY: "50%", opacity: 0.4 };

export default function ImageCard({
  title,
  description,
  imageUrl,
  background = "bg-white",
  blackText = true,
  heightRatio = 0.66,
}: ImageCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const textClass = blackText ? "text-gray-700" : "text-white";
  const toggle = () => setIsRevealed((revealed) => !revealed);

  return (
    <div
      tabIndex={0}
      role="button"
      aria-label={`${title} auto detailing showcase. Activate to read about this project.`}
      aria-expanded={isRevealed}
      className="relative w-full min-h-[22rem] sm:min-h-0 rounded-xl shadow-md overflow-hidden outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-[1.02]"
      style={{ aspectRatio: `1 / ${heightRatio}` }}
      onClick={toggle}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      }}
    >
      <div className={`absolute inset-0 ${background} flex flex-col items-center justify-center p-4 sm:p-6 text-center overflow-y-auto`}>
        <h2 className={`text-lg sm:text-xl md:text-2xl font-bold mb-2 sm:mb-4 ${textClass}`}>{title}</h2>
        <p className={`text-xs sm:text-sm max-w-xl ${textClass}`}>{description}</p>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isHovered ? 0.1 : 0 }}
        transition={{ duration: 0.3 }}
        className="absolute inset-0 bg-white z-20 pointer-events-none"
      />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 10 }}
        transition={{ duration: 0.3 }}
        className="absolute top-4 right-4 z-30 bg-black/70 text-white px-3 py-1 rounded-full text-xs font-medium pointer-events-none"
      >
        {isRevealed ? "Click to close" : "Click to read more"}
      </motion.div>

      <motion.div
        initial={IMAGE_EXPANDED}
        animate={isRevealed ? IMAGE_COLLAPSED : IMAGE_EXPANDED}
        transition={{ type: "tween", ease: "easeOut", duration: 0.6 }}
        className="absolute bottom-0 left-0 z-10 overflow-hidden rounded-xl"
      >
        <Image
          src={imageUrl}
          alt={`${title} auto detailing work`}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 66vw"
          priority
        />
      </motion.div>
    </div>
  );
}
