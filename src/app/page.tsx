/**
 * Home page: hero, services, reviews and the contact form.
 */
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import Reviews from "@/components/Reviews";
import ContactForm from "@/components/ContactForm";

export default function Home() {
  return (
    <div className="text-gray-900">
      <Hero />
      <Services />
      <Reviews />
      <ContactForm />
    </div>
  );
}
