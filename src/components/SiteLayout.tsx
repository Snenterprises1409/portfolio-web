import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowUp,
  BadgeCheck,
  BriefcaseBusiness,
  Cookie,
  House,
  Mail,
  Menu,
  MessageCircle,
  Phone,
  UsersRound,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { serviceAnchor, services } from "@/lib/content";
import { SITE } from "@/lib/site";
import { captureUtmFromWindow } from "@/lib/utm";
import snLogo from "@/assets/sn-enterprises-logo.png";
import snAnimatedLogo from "@/assets/sn-animated-logo.svg";
import { Button } from "@/components/ui/button";
import { SiteMotion } from "@/components/SiteMotion";

const COOKIE_KEY = "sn_cookie_consent";

const nav = [
  { to: "/", label: "Home", icon: House, motion: "home" },
  { to: "/about", label: "About Us", icon: UsersRound, motion: "about" },
  { to: "/services", label: "Services", icon: Zap, motion: "services" },
  { to: "/projects", label: "Our Work", icon: BriefcaseBusiness, motion: "work" },
  { to: "/why-choose-us", label: "Why Choose Us", icon: BadgeCheck, motion: "why" },
] as const;

const quickLinks = [
  ...nav,
  { to: "/contact", label: "Contact" },
  { to: "/testimonials", label: "Reviews" },
] as const;

export function Logo({ variant = "default" }: { variant?: "default" | "header" }) {
  const isHeader = variant === "header";

  return (
    <Link to="/" aria-label={`${SITE.name} home`} className="site-brand flex shrink-0 items-center">
      <img
        src={isHeader ? snAnimatedLogo : snLogo}
        alt={isHeader ? "Animated S.N Enterprises logo" : "S.N Enterprises logo"}
        width={isHeader ? 860 : 742}
        height={isHeader ? 520 : 425}
        className={`site-brand-mark shrink-0 object-contain ${
          isHeader ? "h-14 w-24 sm:h-16 sm:w-28" : "h-11 w-20 sm:h-14 sm:w-24"
        }`}
      />
    </Link>
  );
}

export function SiteLayout({ children, flush = false }: { children: ReactNode; flush?: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [cookieConsent, setCookieConsent] = useState<"pending" | "show" | "accepted" | "dismissed">(
    "pending",
  );
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    setOpen(false);
    captureUtmFromWindow();
  }, [pathname]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(COOKIE_KEY);
      if (saved === "accepted" || saved === "dismissed") {
        setCookieConsent(saved);
      } else {
        setCookieConsent("show");
      }
    } catch {
      setCookieConsent("dismissed");
    }
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setShowTop(y > 320);
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(maxScroll > 0 ? Math.min(100, Math.max(0, (y / maxScroll) * 100)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  const handleCookieChoice = (choice: "accepted" | "dismissed") => {
    setCookieConsent(choice);
    try {
      window.localStorage.setItem(COOKIE_KEY, choice);
    } catch {
      // Ignore storage failures in restricted contexts.
    }
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-background font-sans text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-1 bg-transparent"
      >
        <div
          className="h-full bg-primary transition-[width] duration-75"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <header
        className="site-header fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4"
        data-scrolled={scrolled}
      >
        <div className="site-navbar-shell mx-auto max-w-6xl">
          <div className="site-navbar-row flex h-20 items-center justify-between gap-2 px-2.5 sm:gap-3 sm:px-5 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:justify-normal lg:gap-5">
            <Logo variant="header" />
            <nav
              aria-label="Main navigation"
              className="site-desktop-nav hidden items-center justify-self-center gap-1 lg:flex"
            >
              {nav.map((n) => {
                const Icon = n.icon;
                return (
                  <Link
                    key={n.to}
                    to={n.to}
                    className="site-nav-link"
                    activeOptions={{ exact: true }}
                  >
                    <Icon
                      aria-hidden="true"
                      className={`site-nav-icon site-nav-icon-${n.motion}`}
                    />
                    <span>{n.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="flex shrink-0 items-center gap-2 lg:col-start-3 lg:justify-self-end">
              <Button asChild size="sm" className="px-3.5 sm:px-4">
                <Link
                  to="/contact"
                  onClick={() => setOpen(false)}
                  className="site-enquire-link"
                >
                  <MessageCircle aria-hidden="true" className="site-enquire-icon" />
                  Enquire
                </Link>
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="site-menu-toggle lg:hidden"
                onClick={() => setOpen((value) => !value)}
                aria-label={open ? "Close menu" : "Open menu"}
                aria-controls="site-mobile-menu"
                aria-expanded={open}
              >
                {open ? <X /> : <Menu />}
              </Button>
            </div>
          </div>

          {open && (
            <nav
              id="site-mobile-menu"
              aria-label="Mobile navigation"
              className="site-mobile-nav grid gap-1 px-3 pb-4 pt-2 lg:hidden"
            >
              {quickLinks.map((n) => {
                const Icon = "icon" in n ? n.icon : null;
                const motion = "motion" in n ? n.motion : null;
                return (
                  <Link
                    key={n.to}
                    to={n.to}
                    activeOptions={{ exact: true }}
                    onClick={() => setOpen(false)}
                    className="site-mobile-nav-link"
                  >
                    <span className="site-mobile-nav-content">
                      {Icon && (
                        <Icon
                          aria-hidden="true"
                          className={`site-nav-icon ${motion ? `site-nav-icon-${motion}` : ""}`}
                        />
                      )}
                      {n.label}
                    </span>
                  </Link>
                );
              })}
              <a
                href={SITE.phoneHref}
                onClick={() => setOpen(false)}
                className="site-mobile-nav-link inline-flex items-center gap-2 text-primary"
              >
                <Phone className="h-4 w-4" />
                {SITE.phone}
              </a>
            </nav>
          )}
        </div>
      </header>

      <main className={`page-enter site-motion-main ${flush ? "" : "pt-20"}`}>{children}</main>
      <SiteMotion />

      <div className="fixed bottom-4 right-4 z-40 hidden items-center gap-2 md:bottom-6 md:right-6 md:flex">
        {showTop && (
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Back to top"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="shadow-md"
          >
            <ArrowUp />
          </Button>
        )}
        {pathname !== "/contact" && (
          <Button asChild size="sm" className="shadow-md">
            <Link to="/contact">
              <MessageCircle />
              <span className="hidden sm:inline">Contact Us</span>
              <span className="sm:hidden">Quote</span>
            </Link>
          </Button>
        )}
      </div>

      {cookieConsent === "show" && (
        <div
          role="region"
          aria-label="Cookie notice"
          className="fixed bottom-16 left-3 right-3 z-50 mx-auto max-w-md rounded-2xl border border-border bg-card/95 p-4 shadow-xl backdrop-blur-md sm:bottom-6 sm:left-6 sm:right-auto"
        >
          <div className="flex items-start gap-3">
            <span className="card-icon h-9 w-9 rounded-lg">
              <Cookie className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-foreground">Cookies &amp; Privacy</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                We use essential cookies and campaign parameters solely to remember preferences and
                respond to your electrical enquiries.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button type="button" size="sm" onClick={() => handleCookieChoice("accepted")}>
                  Accept
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => handleCookieChoice("dismissed")}
                >
                  Dismiss
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <footer className="border-t border-border bg-deep">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:gap-10 sm:py-14 lg:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-muted-foreground">{SITE.tagline}</p>
            <p className="mt-2 text-sm text-muted-foreground">Established {SITE.established}</p>
          </div>
          <div>
            <h4 className="mb-3 font-bold text-primary">Quick Links</h4>
            <ul className="space-y-2 text-muted-foreground">
              {quickLinks.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className="inline-block transition-colors hover:text-foreground">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="mb-3 font-bold text-primary">Services</h4>
            <ul className="space-y-2 text-muted-foreground">
              {services.map((service) => (
                <li key={service.title}>
                  <Link
                    to="/services"
                    hash={serviceAnchor(service.title)}
                    className="inline-block transition-colors hover:text-foreground"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="mb-3 font-bold text-primary">Contact</h4>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <a
                  href={SITE.phoneHref}
                  className="inline-flex items-center gap-2 transition-colors hover:text-foreground"
                >
                  <Phone className="h-4 w-4 shrink-0 text-primary" />
                  <span>{SITE.phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${SITE.email}`}
                  className="inline-flex items-center gap-2 break-all transition-colors hover:text-foreground"
                >
                  <Mail className="h-4 w-4 shrink-0 text-primary" />
                  <span>{SITE.email}</span>
                </a>
              </li>
              <li className="pt-1">
                <Link
                  to="/contact"
                  className="font-semibold text-primary transition-colors hover:underline"
                >
                  Get a Free Quote →
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border px-4 py-5 text-center text-sm text-muted-foreground">
          © 2022–{new Date().getFullYear()} {SITE.name}. All rights reserved. · Last updated:{" "}
          {SITE.lastUpdated}
        </div>
      </footer>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text: string;
}) {
  return (
    <section className="grid-lines relative border-b border-border">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:py-20">
        <p className="flex items-center gap-3 text-sm font-bold uppercase text-primary">
          <span className="h-0.5 w-8 bg-primary" />
          {eyebrow}
        </p>
        <h1 className="mt-4 max-w-5xl text-3xl sm:text-5xl md:text-7xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">{text}</p>
      </div>
    </section>
  );
}
