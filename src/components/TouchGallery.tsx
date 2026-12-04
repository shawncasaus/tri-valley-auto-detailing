"use client";

/**
 * Gallery of project photos: a swipeable one-at-a-time carousel on small
 * screens and a three-column grid from the md breakpoint up. Both layouts are
 * rendered and toggled with CSS, so there's no layout flash while hydrating.
 * Carousel slides are all square so the carousel height doesn't jump between
 * portrait and landscape photos.
 */
import { useState } from "react";
import { motion, PanInfo } from "framer-motion";
import ImageCardAlt from "./ImageCardAlt";

export interface GalleryImage {
  imageUrl: string;
  description: string;
  isTall?: boolean;
}

const SWIPE_DISTANCE = 50;
const SWIPE_VELOCITY = 500;

export default function TouchGallery({ images }: { images: GalleryImage[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const goToNext = () => setCurrentIndex((i) => (i + 1) % images.length);
  const goToPrevious = () => setCurrentIndex((i) => (i - 1 + images.length) % images.length);

  /** Treats a fast flick or a long enough drag as a swipe to the next/previous photo. */
  const handleDragEnd = (_event: unknown, info: PanInfo) => {
    const { x: velocity } = info.velocity;
    const { x: offset } = info.offset;
    if (Math.abs(velocity) < SWIPE_VELOCITY && Math.abs(offset) < SWIPE_DISTANCE) return;
    if (velocity > 0 || offset > SWIPE_DISTANCE) goToPrevious();
    else goToNext();
  };

  return (
    <section className="w-full pt-4 pb-16">
      <div className="hidden md:grid grid-cols-3 gap-6 max-w-[1600px] mx-auto">
        {images.map((image) => (
          <motion.div
            key={image.imageUrl}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <ImageCardAlt imageUrl={image.imageUrl} description={image.description} isTall={image.isTall} />
          </motion.div>
        ))}
      </div>

      <div className="md:hidden">
        <div className="relative">
          <motion.div
            className="overflow-hidden rounded-xl"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={handleDragEnd}
            style={{ touchAction: "pan-y" }}
          >
            <motion.div
              className="flex"
              animate={{ x: `${-currentIndex * 100}%` }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              {images.map((image) => (
                <div key={image.imageUrl} className="w-full flex-shrink-0">
                  <ImageCardAlt
                    imageUrl={image.imageUrl}
                    description={image.description}
                    heightRatio={1}
                    sizes="100vw"
                  />
                </div>
              ))}
            </motion.div>
          </motion.div>

          <button
            onClick={goToPrevious}
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-colors duration-200 z-30"
            aria-label="Previous image"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={goToNext}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-colors duration-200 z-30"
            aria-label="Next image"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        <div className="flex flex-wrap justify-center mt-6 gap-2">
          {images.map((image, index) => (
            <button
              key={image.imageUrl}
              onClick={() => setCurrentIndex(index)}
              className={`w-3 h-3 rounded-full transition-colors duration-200 ${
                index === currentIndex ? "bg-primary" : "bg-gray-300 hover:bg-gray-400"
              }`}
              aria-label={`Go to image ${index + 1}`}
              aria-current={index === currentIndex}
            />
          ))}
        </div>

        <p className="text-center mt-4 text-sm text-gray-600">
          {currentIndex + 1} of {images.length}
        </p>
        <p className="text-center mt-2 text-xs text-gray-500">Swipe left or right to navigate</p>
      </div>
    </section>
  );
}
