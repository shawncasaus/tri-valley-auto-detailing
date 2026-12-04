"use client";

/**
 * Home page services section: a two-column grid of service cards.
 */
import { motion } from "framer-motion";
import ServiceCard from "./ServiceCard";

const SERVICES = [
  {
    title: "Interior Detailing Services",
    points: [
      "Air Compressor Dust Removal",
      "Vacuuming",
      "Leather Cleaning and Protection",
      "Interior UV Protection",
      "Steam Cleaning",
      "Carpet and Seat Stain Removal and Shampooing",
    ],
    imageUrl: "/images/interior-optimized.jpg",
  },
  {
    title: "Exterior Detailing Services",
    points: [
      "High quality soaps and sealants for every detail",
      "Exterior/Interior window cleaning",
      "Clay bar when needed",
      "Engine bay cleaning",
    ],
    imageUrl: "/images/exterior.jpg",
  },
  {
    title: "Paint Restoration Services",
    points: [
      "Paint enhancement",
      "Water spot removal",
      "Paint correction",
      "Headlight Restoration",
      "Wet Sanding and Paint Touch Up",
    ],
    imageUrl: "/images/restoration-optimized.jpg",
  },
  {
    title: "Ceramic Coating Services",
    points: [
      "Certified C6 Ceramics Application",
      "Access to Professional Coatings for All Budgets",
      "Call for more details or to seek consultation",
    ],
    imageUrl: "/images/coating-optimized.jpg",
  },
];

const HEADING_CLASSES = "text-[10vw] sm:text-6xl md:text-7xl font-bold text-primary leading-tight";

export default function Services() {
  return (
    <section id="services" className="py-16 bg-white px-4 sm:px-8">
      <div className="w-full max-w-[1600px] mx-auto">
        <h2 className="mb-8">
          <span className={`block ${HEADING_CLASSES}`}>OUR</span>
          <span className={`block ${HEADING_CLASSES}`}>SERVICES</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {SERVICES.map((service, i) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.6, delay: i * 0.1, ease: "anticipate" }}
              viewport={{ once: true }}
            >
              <ServiceCard {...service} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
