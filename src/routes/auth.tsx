import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Admin Sign In — S.N Enterprises" },
      { name: "description", content: "Secure sign-in for S.N Enterprises enquiry management." },
      { property: "og:title", content: "S.N Enterprises Admin Sign In" },
      { property: "og:description", content: "Private enquiry management sign-in." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Auth,
});
function Auth() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => {
      if (data.user) void navigate({ to: "/admin" });
    });
  }, [navigate]);
  const signIn = async (provider: "google" | "lovable") => {
    setPending(true);
    setError("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: `${window.location.origin}/auth`,
      });
      if (result.error) {
        setError("Sign-in could not be completed. Please try again.");
        return;
      }
      if (!result.redirected) await navigate({ to: "/admin" });
    } catch {
      setError("Sign-in could not be completed. Please try again.");
    } finally {
      setPending(false);
    }
  };
  return (
    <main className="mx-auto max-w-md px-6 py-24">
      <Link to="/" className="font-bold text-primary">
        S.N Enterprises
      </Link>
      <h1 className="mt-6 text-3xl font-black">Admin sign in</h1>
      <div className="mt-8 space-y-3">
        <Button disabled={pending} onClick={() => void signIn("google")} className="w-full">
          Continue with Google
        </Button>
        <Button
          disabled={pending}
          variant="outline"
          onClick={() => void signIn("lovable")}
          className="w-full"
        >
          Continue with Lovable
        </Button>
      </div>
      {error && (
        <p role="alert" className="mt-4 text-destructive">
          {error}
        </p>
      )}
    </main>
  );
}
