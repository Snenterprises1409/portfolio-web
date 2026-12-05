import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState, useEffect, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  CheckCircle2,
  ChevronRight,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import snLogo from "@/assets/sn-enterprises-logo.png";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  enquirySchema,
  enquiryWhatsAppText,
  enquiryWorkTypes,
  type Enquiry,
} from "@/lib/enquiry-schema";
import { getEnquiryChallenge, submitEnquiry } from "@/lib/enquiries.functions";
import { submitWeb3Form, WEB3FORMS_ACCESS_KEY } from "@/lib/web3forms";
import { SiteLayout } from "@/components/SiteLayout";
import { FaqSection } from "@/components/Sections";
import { SITE } from "@/lib/site";

function createEnquiryId() {
  const webCrypto = globalThis.crypto;
  if (typeof webCrypto?.randomUUID === "function") return webCrypto.randomUUID();

  const bytes = new Uint8Array(16);
  let filledWithCrypto = false;
  try {
    if (typeof webCrypto?.getRandomValues === "function") {
      webCrypto.getRandomValues(bytes);
      filledWithCrypto = true;
    }
  } catch {
    // Fall back to random values for non-secure local HTTP origins.
  }
  if (!filledWithCrypto) {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }

  bytes[6] = (bytes[6]! & 0x0f) | 0x40;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us — S.N Enterprises" },
      {
        name: "description",
        content: "Send an enquiry to S.N Enterprises for a clear electrical work quote.",
      },
      { property: "og:title", content: "Contact S.N Enterprises" },
      { property: "og:description", content: "Send an enquiry for a free electrical quote." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Contact,
});

function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    type: "Home Wiring",
    location: "",
    message: "",
  });
  const [error, setError] = useState("");
  const [website, setWebsite] = useState("");
  const [pending, setPending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);
  const [lastEnquiry, setLastEnquiry] = useState<Enquiry | null>(null);
  // NV-1 fix: load challenge on mount so it's ready when user submits
  const [challenge, setChallenge] = useState<{ id: string; question: string; token: string } | null>(null);
  const locked = useRef(false);
  const submissionId = useRef<string | null>(null);
  const save = useServerFn(submitEnquiry);
  const fetchChallenge = useServerFn(getEnquiryChallenge);

  // Pre-fetch the challenge when the form mounts
  useEffect(() => {
    fetchChallenge().then(setChallenge).catch(() => {/* silent — will retry on submit */});
  }, [fetchChallenge]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (locked.current || submitted) return;
    const formElement = e.currentTarget;
    const r = enquirySchema.safeParse(form);
    if (!r.success) return setError(r.error.issues[0]?.message ?? "Please check the form");
    if (!r.data.email) return setError("Please enter your email address");
    if (!r.data.message.trim()) return setError("Please tell us what you need done.");
    if (website) return setError("Your enquiry could not be submitted. Please try again.");
    setError("");
    locked.current = true;

    // NV-1 fix: resolve challenge (re-fetch if not loaded or expired)
    let activeChallenge = challenge;
    if (!activeChallenge) {
      try { activeChallenge = await fetchChallenge(); setChallenge(activeChallenge); }
      catch { locked.current = false; return setError("Could not load verification. Please refresh and try again."); }
    }
    // Solve the plaintext arithmetic challenge automatically on the client
    const [a, , b] = activeChallenge.question.split(" ");
    const answer = String(Number(a) + Number(b));

    setPending(true);
    try {
      const id = (submissionId.current ??= createEnquiryId());

      const result = await save({
        data: {
          ...r.data,
          id,
          website,
          challengeId: activeChallenge.id,
          challenge: activeChallenge.token,
          answer,
        },
      }).catch(() => ({
        ok: false,
        error: "We couldn't reach the enquiry service. Please try again shortly.",
      }));

      const notification =
        "emailNotification" in result ? result.emailNotification : undefined;
      const useWeb3Fallback = !result.ok || notification === "not_configured";
      const notificationFailed = notification === "failed";
      const notificationNotConfigured = notification === "not_configured";
      const web3Result = useWeb3Fallback
        ? await submitWeb3Form(
            formElement,
            `New Electrical Enquiry from ${r.data.name} — S.N Enterprises`,
          ).catch(() => ({ ok: false, message: "Email notification could not be sent." }))
        : null;

      if ((!result.ok && !web3Result?.ok) || notificationFailed) {
        setError(
          web3Result?.message ??
            result.error ??
            "Your enquiry was saved, but the email notification could not be sent. Please contact us by phone or email.",
        );
        // Refresh challenge for the next attempt
        fetchChallenge().then(setChallenge).catch(() => {});
        return;
      }

      if (notificationNotConfigured && !web3Result?.ok) {
        setError(
          "Your enquiry was saved, but email notification is not configured. Please contact us by phone or email.",
        );
        fetchChallenge().then(setChallenge).catch(() => {});
        return;
      }

      formElement.reset();
      setLastEnquiry(r.data);
      setSubmitted(true);
      setPopupOpen(true);
      submissionId.current = null;
      setChallenge(null); // clear used challenge
    } catch {
      setError("Something went wrong. Please try again.");
      fetchChallenge().then(setChallenge).catch(() => {});
    } finally {
      locked.current = false;
      setPending(false);
    }
  };

  const whatsappNumber = SITE.phone.replace(/[^0-9]/g, "");
  const whatsappHref = lastEnquiry
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(enquiryWhatsAppText(lastEnquiry))}`
    : `https://wa.me/${whatsappNumber}`;

  const resetForm = () => {
    setSubmitted(false);
    setError("");
    setWebsite("");
    setForm({ name: "", email: "", phone: "", type: "Home Wiring", location: "", message: "" });
  };

  const label = "text-xs font-bold uppercase tracking-wide text-muted-foreground";
  const field =
    "w-full rounded-[0.75rem] border border-input bg-muted px-4 py-3 text-base outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/10";
  return (
    <SiteLayout>
      <section className="mx-auto max-w-7xl px-4 pb-10 pt-16 text-center md:pt-24">
        <h1 className="mx-auto max-w-4xl text-4xl sm:text-6xl md:text-7xl">
          Wiring that stands out
        </h1>
        <p className="headline-sub mx-auto mt-5 max-w-3xl text-xl md:text-4xl">
          You bring the job, we bring the craft.
        </p>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-20">
        <form
          id="form"
          action="https://api.web3forms.com/submit"
          method="POST"
          noValidate
          onSubmit={submit}
          className="form-panel flex flex-col p-4 sm:p-6 md:p-10"
        >
          <input type="hidden" name="access_key" value={WEB3FORMS_ACCESS_KEY} />
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
            <Link
              to="/"
              aria-label="S.N Enterprises home"
              className="flex items-center gap-3 rounded-lg transition-opacity hover:opacity-85"
            >
              <img
                src={snLogo}
                alt="S.N Enterprises logo"
                width={742}
                height={425}
                className="h-11 w-auto shrink-0 object-contain"
              />
              <div>
                <p className="font-display text-sm font-black uppercase tracking-wide text-foreground">
                  {SITE.name}
                </p>
                <p className="text-xs text-muted-foreground">Free Quote &amp; Electrical Enquiry</p>
              </div>
            </Link>
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
              Same-day response
            </span>
          </div>

          {submitted ? (
            <div
              role="status"
              className="flex flex-1 flex-col items-center justify-center py-10 text-center"
            >
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-secondary">
                <CheckCircle2 className="h-8 w-8 text-primary" />
              </span>
              <h2 className="mt-5 text-2xl font-black [text-shadow:none]">
                Your enquiry has been sent.
              </h2>
              <p className="mt-3 max-w-md text-muted-foreground">
                Thank you for contacting S.N Enterprises. Our team has received your enquiry and
                will follow up shortly.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Button asChild>
                  <a href={whatsappHref} target="_blank" rel="noreferrer">
                    <MessageCircle />
                    Continue on WhatsApp
                  </a>
                </Button>
                <Button type="button" variant="outline" onClick={resetForm}>
                  New enquiry
                </Button>
              </div>
            </div>
          ) : (
            <>
              <fieldset disabled={pending} className="space-y-5">
                <h2 className="text-xl font-bold [text-shadow:none]">Your details</h2>
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block">
                    <span className={label}>Your name *</span>
                    <input
                      name="name"
                      className={`${field} mt-2`}
                      autoComplete="name"
                      required
                      maxLength={100}
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </label>
                  <label className="block">
                    <span className={label}>Email address *</span>
                    <input
                      name="email"
                      type="email"
                      className={`${field} mt-2`}
                      autoComplete="email"
                      required
                      maxLength={160}
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </label>
                </div>
                <label className="block">
                  <span className={label}>Phone number *</span>
                  <input
                    name="phone"
                    className={`${field} mt-2`}
                    autoComplete="tel"
                    type="tel"
                    required
                    maxLength={15}
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </label>
                <h2 className="pt-6 text-xl font-bold [text-shadow:none]">Project details</h2>
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block">
                    <span className={label}>I am looking for *</span>
                    <select
                      name="type"
                      className={`${field} mt-2`}
                      value={form.type}
                      onChange={(e) => setForm({ ...form, type: e.target.value })}
                    >
                      {enquiryWorkTypes.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className={label}>Location / area</span>
                    <input
                      name="location"
                      className={`${field} mt-2`}
                      maxLength={120}
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                    />
                  </label>
                </div>
                <label className="block">
                  <span className={label}>What do you need done? *</span>
                  <textarea
                    name="message"
                    className={`${field} mt-2`}
                    rows={5}
                    required
                    maxLength={1000}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                  />
                </label>
                <div hidden aria-hidden="true">
                  <input
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>
              </fieldset>
              {error && (
                <p
                  role="alert"
                  className="mt-5 rounded-[0.75rem] border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
                >
                  {error}
                </p>
              )}
              <div className="mt-8 flex justify-end">
                <Button type="submit" disabled={pending}>
                  {pending ? (
                    <>
                      <Loader2 className="animate-spin" />
                      Sending…
                    </>
                  ) : (
                    <>
                      Submit <ChevronRight />
                    </>
                  )}
                </Button>
              </div>
              <p className="mt-4 text-right text-sm text-muted-foreground">
                We usually respond within a few hours during working time. Your details are used
                only to reply to this enquiry.
              </p>
            </>
          )}
        </form>
      </section>

      <section className="border-t border-border bg-deep">
        <div className="mx-auto max-w-5xl px-4 py-16">
          <h2 className="text-3xl sm:text-4xl">Reach us directly</h2>
          <p className="mt-3 text-muted-foreground">
            Choose a contact option, or use the enquiry form above.
          </p>
          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            <a href={SITE.phoneHref} className="reference-card flex min-w-0 items-center gap-4 p-5">
              <span className="card-icon">
                <Phone className="h-5 w-5" />
              </span>
              <span className="min-w-0 break-words">
                <b className="block text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  Phone
                </b>
                {SITE.phone}
              </span>
            </a>
            <a
              href={`mailto:${SITE.email}`}
              className="reference-card flex min-w-0 items-center gap-4 p-5"
            >
              <span className="card-icon">
                <Mail className="h-5 w-5" />
              </span>
              <span className="min-w-0 break-all">
                <b className="block text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  Email
                </b>
                {SITE.email}
              </span>
            </a>
            <div className="reference-card flex min-w-0 items-start gap-4 p-5 sm:col-span-2">
              <span className="card-icon">
                <MapPin className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <b className="block text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  Office address
                </b>
                <address className="mt-1 not-italic">{SITE.officeAddress}</address>
              </span>
            </div>
          </div>
        </div>
      </section>

      <FaqSection />

      <Dialog open={popupOpen} onOpenChange={setPopupOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader className="items-center text-center sm:items-center sm:text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
              <CheckCircle2 className="h-7 w-7 text-primary" />
            </span>
            <DialogTitle className="pt-2 text-2xl font-black [text-shadow:none]">
              Quote Request Received!
            </DialogTitle>
            <DialogDescription className="pt-1 text-sm leading-relaxed">
              Thank you{lastEnquiry?.name ? `, ${lastEnquiry.name}` : ""}! Your enquiry has been
              sent and our team will get back to you shortly. Need an even faster response? Continue
              directly on WhatsApp.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-2 gap-2 sm:justify-center">
            <Button asChild>
              <a href={whatsappHref} target="_blank" rel="noreferrer">
                <MessageCircle />
                Continue on WhatsApp
              </a>
            </Button>
            <Button type="button" variant="outline" onClick={() => setPopupOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SiteLayout>
  );
}
