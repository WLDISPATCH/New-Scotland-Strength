import { ArrowRight } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import { business } from "../content/siteData";

// Where most lost visitors actually want to go, in order of usefulness.
const destinations = [
  { to: "/services/", label: "Services", note: "1-on-1 sessions, online coaching, programs and meal plans." },
  { to: "/faq/", label: "FAQ", note: "Locations, beginners, online check-ins, payment and more." },
  { to: "/results/", label: "Results", note: "Client reviews and competition photos." },
  { to: "/about/", label: "About Josh", note: "Credentials, competition background and coaching approach." },
  { to: "/contact/", label: "Book a consult", note: "Tell Josh your goals and get a reply within 48 hours." },
  { to: "/", label: "Home", note: "Start from the top." },
];

// Served by Cloudflare (with a 404 status) for any URL that doesn't exist. The prerender step
// writes it to dist/404.html with a noindex robots tag; this keeps the head right client-side too.
export default function NotFoundPage() {
  useEffect(() => {
    document.title = `Page not found | ${business.name}`;
    document.querySelector('meta[name="robots"]')?.setAttribute("content", "noindex, follow");
  }, []);

  return (
    <>
      <PageHero
        label="Error 404"
        meta="Halifax, N.S."
        kicker="Missed lift."
        title="This page doesn't exist"
        lede={
          <p>
            The link may be old or mistyped. No harm done, these are the pages people usually come here for:
          </p>
        }
        actions={
          <Link to={business.consultationPath} className="btn btn-brand">
            Book a consultation <ArrowRight className="arrow h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />

      <nav aria-label="Suggested pages" className="border-t-2 border-iron">
        <div className="wrap py-12 lg:py-16">
        <ul className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((d, i) => (
            <li key={d.to} className="bg-chalk">
              <Link to={d.to} className="group flex h-full flex-col gap-3 p-6 lg:p-8">
                <span className="mono text-steel" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="heading flex items-center gap-2 text-2xl uppercase group-hover:text-brand">
                  {d.label}
                  <ArrowRight className="arrow h-5 w-5" aria-hidden="true" />
                </span>
                <span className="leading-relaxed text-steel">{d.note}</span>
              </Link>
            </li>
          ))}
        </ul>
        </div>
      </nav>
    </>
  );
}
