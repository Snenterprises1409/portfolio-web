import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, RefreshCw, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getEnquiryChallenge } from "@/lib/enquiries.functions";
import { submitTestimonial } from "@/lib/showcase.functions";
import { testimonialSchema } from "@/lib/showcase-schema";
import { useServerFn } from "@tanstack/react-start";

const input =
  "min-h-11 w-full rounded-[0.65rem] border border-input bg-background px-3 py-2 text-base outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/15 sm:text-sm";

export function ReviewForm() {
  const fetchChallenge = useServerFn(getEnquiryChallenge);
  const save = useServerFn(submitTestimonial);
  const [challenge, setChallenge] = useState<{
    id: string;
    question: string;
    token: string;
  } | null>(null);
  const [form, setForm] = useState({
    name: "",
    locality: "",
    workDone: "",
    rating: 5,
    message: "",
  });
  const [answer, setAnswer] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [pending, setPending] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);

  const refresh = useCallback(async () => {
    setChallenge(null);
    setAnswer("");
    try {
      setChallenge(await fetchChallenge());
      setError((prev) =>
        prev === "Security question could not load. Please refresh." ? "" : prev,
      );
    } catch {
      setError("Security question could not load. Please refresh.");
    }
  }, [fetchChallenge]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    setSuccessMsg("");
    const result = testimonialSchema.safeParse(form);
    if (!result.success)
      return setError(result.error.issues[0]?.message ?? "Please check the form.");
    if (!challenge || !/^\d{1,2}$/.test(answer.trim()))
      return setError("Please answer the security question.");
    setPending(true);
    setError("");
    try {
      const response = await save({
        data: { ...result.data, id: challenge.id, challenge: challenge.token, answer, website },
      });
      if (response.ok) {
        setSuccessMsg("Thank you! Your review has been received and is awaiting approval.");
        setPopupOpen(true);
        setForm({
          name: "",
          locality: "",
          workDone: "",
          rating: 5,
          message: "",
        });
        setWebsite("");
        void refresh();
      } else {
        setError(response.error ?? "Please try again.");
      }
    } catch {
      setError("Your testimonial could not be sent. Please try again.");
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <div className="form-panel w-full max-w-md p-4 sm:p-6">
        <form onSubmit={submit} noValidate className="space-y-3.5">
          <div>
            <h2 id="review-form-title" className="text-xl font-black [text-shadow:none]">
              Leave a Review
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Takes under 2 minutes — thank you for sharing your experience.
            </p>
          </div>

          <label className="block text-xs font-semibold">
            Your name *
            <input
              className={`${input} mt-1.5`}
              maxLength={80}
              required
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            />
          </label>

          <div className="grid gap-3">
            <label className="block text-xs font-semibold">
              Area / locality
              <input
                className={`${input} mt-1.5`}
                maxLength={80}
                value={form.locality}
                onChange={(event) =>
                  setForm((current) => ({ ...current, locality: event.target.value }))
                }
              />
            </label>
            <label className="block text-xs font-semibold">
              Work type
              <input
                className={`${input} mt-1.5`}
                maxLength={80}
                value={form.workDone}
                onChange={(event) =>
                  setForm((current) => ({ ...current, workDone: event.target.value }))
                }
              />
            </label>
          </div>

          <fieldset>
            <legend className="text-xs font-semibold">Your rating</legend>
            <div className="mt-1.5 flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  type="button"
                  key={rating}
                  aria-label={`${rating} stars`}
                  aria-pressed={form.rating === rating}
                  onClick={() => setForm((current) => ({ ...current, rating }))}
                  className="grid min-h-10 min-w-10 place-items-center rounded p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Star
                    className={`h-6 w-6 ${
                      rating <= form.rating ? "fill-accent text-accent" : "text-border"
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-xs font-semibold text-muted-foreground">
                {form.rating} / 5
              </span>
            </div>
          </fieldset>

          <label className="block text-xs font-semibold">
            Your feedback *
            <textarea
              className={`${input} mt-1.5 min-h-24 resize-y`}
              maxLength={800}
              required
              value={form.message}
              onChange={(event) =>
                setForm((current) => ({ ...current, message: event.target.value }))
              }
            />
          </label>

          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
          />

          <div className="flex items-end gap-2">
            <label className="flex-1 text-xs font-semibold">
              Security question: {challenge?.question ?? "Loading…"}
              <input
                aria-label="Security answer"
                className={`${input} mt-1.5`}
                inputMode="numeric"
                maxLength={2}
                required
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
              />
            </label>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Refresh security question"
              onClick={() => void refresh()}
            >
              <RefreshCw />
            </Button>
          </div>

          {successMsg && (
            <p
              role="status"
              className="rounded-[0.65rem] border border-primary/30 bg-secondary px-3 py-2 text-xs font-medium text-primary"
            >
              {successMsg}
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-[0.65rem] border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs font-medium text-destructive"
            >
              {error}
            </p>
          )}

          <Button type="submit" disabled={pending || !challenge} className="w-full">
            {pending ? (
              <>
                <Loader2 className="animate-spin" />
                Sending…
              </>
            ) : (
              "Submit Review"
            )}
          </Button>
        </form>
      </div>

      <Dialog open={popupOpen} onOpenChange={setPopupOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader className="items-center text-center sm:items-center sm:text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
              <CheckCircle2 className="h-7 w-7 text-primary" />
            </span>
            <DialogTitle className="pt-2 text-2xl font-black [text-shadow:none]">
              Thank You for Your Review!
            </DialogTitle>
            <DialogDescription className="pt-1 text-sm leading-relaxed">
              Your feedback has been received. Our team appreciates you taking the time to share
              your experience—your review will be published on this page once approved.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-2 sm:justify-center">
            <Button type="button" onClick={() => setPopupOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
