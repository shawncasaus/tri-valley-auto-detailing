/**
 * Site footer with page links, social links and the designer credit.
 */
import { FaInstagram, FaLinkedin, FaXTwitter, FaFacebook, FaYoutube, FaTiktok } from "react-icons/fa6";
import Link from "next/link";

const PAGE_LINKS = [
  { href: "/", label: "Home", ariaLabel: "Go to homepage" },
  { href: "/gallery", label: "Gallery", ariaLabel: "View our gallery of auto detailing work" },
  { href: "/about", label: "About", ariaLabel: "Learn about our auto detailing services" },
];

const SOCIAL_LINKS = [
  { href: "#", Icon: FaInstagram, ariaLabel: "Follow us on Instagram" },
  { href: "#", Icon: FaLinkedin, ariaLabel: "Connect with us on LinkedIn" },
  { href: "#", Icon: FaXTwitter, ariaLabel: "Follow us on X (Twitter)" },
  { href: "#", Icon: FaFacebook, ariaLabel: "Like us on Facebook" },
  { href: "#", Icon: FaYoutube, ariaLabel: "Subscribe to our YouTube channel" },
  { href: "#", Icon: FaTiktok, ariaLabel: "Follow us on TikTok" },
];

const FOCUS_RING = "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2";

export default function Footer() {
  return (
    <footer className="bg-white text-black py-8 border-t border-dotted border-gray-300" role="contentinfo">
      <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
        <nav className="flex flex-wrap justify-center gap-6 text-sm" aria-label="Footer navigation">
          {PAGE_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`hover:underline rounded px-1 ${FOCUS_RING}`}
              aria-label={link.ariaLabel}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-wrap justify-center items-center gap-4 text-sm">
          <span className="font-semibold" id="social-heading">Connect:</span>
          <div role="group" aria-labelledby="social-heading" className="flex flex-wrap justify-center gap-4">
            {SOCIAL_LINKS.map(({ href, Icon, ariaLabel }) => (
              <a
                key={ariaLabel}
                href={href}
                className={`hover:text-primary transition-colors duration-200 rounded p-1 ${FOCUS_RING}`}
                aria-label={ariaLabel}
              >
                <Icon size={20} />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-10 px-6 text-center text-xs text-gray-500">
        Designed by{" "}
        <a
          href="https://www.github.com/shawncasaus"
          target="_blank"
          rel="noopener noreferrer"
          className={`hover:underline font-medium text-gray-600 rounded ${FOCUS_RING}`}
          aria-label="Visit designer's website (opens in new tab)"
        >
          Shawn Renee Casaus
        </a>
      </div>
    </footer>
  );
}
