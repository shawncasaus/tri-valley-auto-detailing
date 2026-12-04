"use client";

/**
 * Contact / booking request form. Posts to /api/contact, which emails the
 * business and sends the customer a confirmation.
 *
 * Includes two spam signals the API checks: a hidden honeypot field that only
 * bots fill in, and the time the form was first shown.
 */
import { useRef, useState } from "react";
import Image from "next/image";

type AvailabilitySlot = {
  day: string;
  start: string;
  end: string;
};

const EMPTY_FORM = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  street: "",
  city: "",
  state: "",
  zip: "",
  vehicle: "",
  description: "",
};

const EMPTY_SLOT: AvailabilitySlot = { day: "", start: "", end: "" };

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const FIELD =
  "w-full bg-white text-gray-900 border border-primary shadow-lg focus:outline-none focus:border-secondary focus:shadow-[0_0_0_1.2px_rgba(255,221,0,0.4)]";
const LARGE_FIELD = `${FIELD} p-3 rounded-2xl text-base`;
const SMALL_FIELD = `${FIELD} p-2 rounded-xl`;

type FormField = keyof typeof EMPTY_FORM;

export default function ContactForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [availability, setAvailability] = useState<AvailabilitySlot[]>([{ ...EMPTY_SLOT }]);
  const [honeypot, setHoneypot] = useState("");
  const startedAt = useRef(Date.now());
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  /** Props for a controlled text input bound to one form field. */
  const bind = (field: FormField) => ({
    id: field,
    value: form[field],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm({ ...form, [field]: e.target.value }),
  });

  const updateSlot = (index: number, field: keyof AvailabilitySlot, value: string) => {
    setAvailability(availability.map((slot, i) => (i === index ? { ...slot, [field]: value } : slot)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus("Sending...");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          availability,
          website: honeypot,
          startedAt: startedAt.current,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        setStatus(data.message || "Message sent successfully!");
        setForm(EMPTY_FORM);
        setAvailability([{ ...EMPTY_SLOT }]);
        startedAt.current = Date.now();
      } else {
        setStatus(data.error || "Failed to send message. Please try again.");
      }
    } catch (error) {
      console.error("Form submission error:", error);
      setStatus("Network error. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const statusClasses =
    status.includes("Thank you") || status.includes("successfully")
      ? "text-green-600 bg-green-50 border border-green-200"
      : status.includes("Sending")
        ? "text-blue-600 bg-blue-50 border border-blue-200"
        : "text-red-600 bg-red-50 border border-red-200";

  return (
    <section
      id="contact"
      className="relative min-h-screen w-full bg-black flex justify-center items-center py-4 sm:py-12 scroll-mt-20"
      aria-labelledby="contact-heading"
    >
      <div className="absolute inset-0 z-0 pointer-events-none">
        <Image
          src="/images/contact-background.jpg"
          alt=""
          fill
          className="object-cover object-bottom"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/80 backdrop-blur-lg" />
      </div>

      <div className="relative z-10 px-3 sm:px-4 lg:px-8 w-full">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-2xl mx-auto bg-offwhite text-gray-900 p-4 sm:p-6 lg:p-8 rounded-xl shadow-md space-y-4 sm:space-y-6 border-2"
          aria-labelledby="contact-heading"
          noValidate
        >
          <h2 id="contact-heading" className="text-2xl sm:text-3xl lg:text-4xl font-bold text-center text-primary">
            Get In Touch
          </h2>

          <div
            aria-hidden="true"
            style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}
          >
            <label htmlFor="website">Website</label>
            <input
              id="website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="firstName" className="sr-only">First Name</label>
              <input type="text" required placeholder="First Name" autoComplete="given-name" className={LARGE_FIELD} {...bind("firstName")} />
            </div>
            <div>
              <label htmlFor="lastName" className="sr-only">Last Name</label>
              <input type="text" required placeholder="Last Name" autoComplete="family-name" className={LARGE_FIELD} {...bind("lastName")} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="email" className="sr-only">Email Address</label>
              <input type="email" required placeholder="Email" autoComplete="email" className={LARGE_FIELD} {...bind("email")} />
            </div>
            <div>
              <label htmlFor="phone" className="sr-only">Phone Number</label>
              <input type="tel" placeholder="Phone Number" autoComplete="tel" className={LARGE_FIELD} {...bind("phone")} />
            </div>
          </div>

          <fieldset className="space-y-4">
            <legend className="font-medium text-sm text-primary mb-2">Location of vehicle for detail</legend>
            <div>
              <label htmlFor="street" className="sr-only">Street Address</label>
              <input type="text" required placeholder="Street Address" autoComplete="street-address" className={SMALL_FIELD} {...bind("street")} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="city" className="sr-only">City</label>
                <input type="text" required placeholder="City" autoComplete="address-level2" className={SMALL_FIELD} {...bind("city")} />
              </div>
              <div>
                <label htmlFor="state" className="sr-only">State</label>
                <input type="text" required placeholder="State" autoComplete="address-level1" className={SMALL_FIELD} {...bind("state")} />
              </div>
            </div>
            <div>
              <label htmlFor="zip" className="sr-only">ZIP / Postal Code</label>
              <input type="text" required placeholder="ZIP / Postal Code" autoComplete="postal-code" className={SMALL_FIELD} {...bind("zip")} />
            </div>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="font-medium text-sm text-primary mb-2">Availability</legend>
            <div role="group" aria-label="Available time slots" className="space-y-4">
              {availability.map((slot, index) => (
                <div
                  key={index}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 items-center relative bg-white border border-primary p-3 sm:p-4 rounded-lg shadow-lg"
                >
                  <div>
                    <label htmlFor={`day-${index}`} className="sr-only">Day of week</label>
                    <select
                      id={`day-${index}`}
                      required
                      className={SMALL_FIELD}
                      value={slot.day}
                      onChange={(e) => updateSlot(index, "day", e.target.value)}
                      aria-label={`Availability slot ${index + 1} - Day`}
                    >
                      <option value="">Day</option>
                      {DAYS.map((day) => (
                        <option key={day} value={day}>{day}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor={`start-${index}`} className="sr-only">Start time</label>
                    <input
                      id={`start-${index}`}
                      required
                      type="time"
                      className={SMALL_FIELD}
                      value={slot.start}
                      onChange={(e) => updateSlot(index, "start", e.target.value)}
                      aria-label={`Availability slot ${index + 1} - Start time`}
                    />
                  </div>
                  <div>
                    <label htmlFor={`end-${index}`} className="sr-only">End time</label>
                    <input
                      id={`end-${index}`}
                      required
                      type="time"
                      className={SMALL_FIELD}
                      value={slot.end}
                      onChange={(e) => updateSlot(index, "end", e.target.value)}
                      aria-label={`Availability slot ${index + 1} - End time`}
                    />
                  </div>

                  {availability.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setAvailability(availability.filter((_, i) => i !== index))}
                      className="absolute -top-2 -right-2 text-red-500 text-sm bg-white rounded-full w-6 h-6 flex items-center justify-center shadow-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                      aria-label={`Remove availability slot ${index + 1}`}
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setAvailability([...availability, { ...EMPTY_SLOT }])}
              className="text-sm font-medium text-primary bg-white rounded-full px-3 py-1 shadow-lg focus:outline-none focus:ring-2 focus:ring-primary"
              aria-label="Add another availability slot"
            >
              + Add time
            </button>
          </fieldset>

          <div>
            <label htmlFor="vehicle" className="sr-only">Vehicle Make and Model</label>
            <input type="text" placeholder="Vehicle Make and Model" className={LARGE_FIELD} {...bind("vehicle")} />
          </div>

          <div>
            <label htmlFor="description" className="sr-only">Service Description</label>
            <textarea
              required
              placeholder="Describe the service you're looking for"
              className={`${LARGE_FIELD} min-h-[140px]`}
              {...bind("description")}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 w-full sm:w-auto min-h-[44px] text-base sm:text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            aria-describedby={status ? "submit-status" : undefined}
          >
            {isSubmitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Sending...
              </>
            ) : (
              "Send Message"
            )}
          </button>

          {status && (
            <div id="submit-status" role="status" aria-live="polite" className={`text-sm text-center p-3 rounded-lg ${statusClasses}`}>
              {status}
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
