"use client";

/**
 * Home page reviews section: a looping video beside a list of customer
 * reviews and a link to the full Google reviews page.
 */
import { useEffect, useRef, useState } from "react";

const REVIEWS = [
  {
    name: "Scott Kavanagh",
    text: `Awesome service, I would absolutely use them again... The cleanup went great and all spots were removed!`,
  },
  {
    name: "Sims Cabrera",
    text: `Great experience and highly recommended... No more milk stains, food crumbs or mold smells! Awesome job guys!!!!`,
  },
  {
    name: "Kelly Macias Mauney",
    text: `Demetris at CW Proshine is the best... My 8 year old got into my car and was like: oh my goodness Momma your car hasn’t ever been this clean.`,
  },
  {
    name: "Lunaely Espinoza",
    text: `Demetris did an amazing job cleaning the interior of my car! As someone with a busy schedule I really appreciate his flexibility! Super happy and definitely recommend his services!`,
  },
  {
    name: "Kian Masoudi",
    text: `If i could give Dimitri 10/5 stars i would my caddillac had super faded paint and i thought i was going to have the whole roof resprayed but Dimitri saved my paint and protected it with ceramic coating`,
  },
];

const HEADING_CLASSES = "text-[10vw] sm:text-6xl md:text-7xl font-bold text-primary leading-tight";

/**
 * The video sits below the fold, so its source is only attached once the
 * section comes within 400px of the viewport.
 */
export default function Reviews() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [loadVideo, setLoadVideo] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!("IntersectionObserver" in window)) {
      setLoadVideo(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setLoadVideo(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="reviews"
      className="py-16 bg-gray-50 px-4 sm:px-8 overflow-hidden"
    >
      <div className="flex flex-col md:flex-row gap-6 lg:gap-10 w-full max-w-[1600px] mx-auto">
        <div className="w-full md:w-1/2 flex justify-center md:items-start">
          <div className="md:sticky md:top-28 w-full md:w-auto">
            <video
              ref={videoRef}
              autoPlay
              muted
              loop
              playsInline
              preload="none"
              poster="/media/reviews-poster.webp"
              src={loadVideo ? "/media/reviews-loop-compressed.mp4" : undefined}
              className="rounded-xl aspect-[9/16] w-full object-cover md:w-auto md:h-[calc(100svh-9rem)] md:max-w-full"
            />
          </div>
        </div>

        <div className="w-full md:w-1/2 flex flex-col justify-start">
          <h2 className="text-right mb-8">
            <span className={`block ${HEADING_CLASSES}`}>WHAT PEOPLE</span>
            <span className={`block ${HEADING_CLASSES}`}>ARE SAYING</span>
          </h2>
          <div className="space-y-6">
            {REVIEWS.map((r) => (
              <div
                key={r.name}
                className="bg-white p-5 sm:p-6 rounded-xl shadow-md text-left transition hover:scale-[1.02] hover:shadow-xl"
              >
                <p className="text-lg sm:text-xl text-gray-700 italic mb-2">{r.text}</p>
                <p className="text-xl sm:text-2xl font-semibold text-secondary">
                  — {r.name}
                </p>
              </div>
            ))}
          </div>
          <div className="flex justify-center mt-8">
            <a
              href="https://share.google/N22GuA5GCeECgJqfC"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-8 py-4 text-lg font-semibold text-white bg-primary rounded-xl shadow-lg hover:bg-primary/90 hover:scale-105 transition duration-300"
            >
              Read More Reviews →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
