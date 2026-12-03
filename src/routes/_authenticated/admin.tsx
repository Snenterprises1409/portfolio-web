import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { CheckCircle2, Clock, Inbox, LogOut, MapPin, MessageCircle, Phone, RefreshCw, Search, Trash2, Wrench, Archive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listEnquiries, manageEnquiry } from "@/lib/enquiries.functions";
import { enquiryStatuses } from "@/lib/enquiry-schema";
import { supabase } from "@/integrations/supabase/client";
import { demoEnquiries } from "@/lib/demo-enquiries";
import { CountUp } from "@/components/CountUp";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Private Enquiries — S.N Enterprises" }, { name: "description", content: "Review and manage S.N Enterprises contact enquiries." }, { property: "og:title", content: "S.N Enterprises Private Enquiries" }, { property: "og:description", content: "Administrator enquiry management." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: Admin,
});

const labels: Record<string, string> = { new: "New", in_progress: "In progress", completed: "Completed", archived: "Archived" };
const icons = { new: Inbox, in_progress: Wrench, completed: CheckCircle2, archived: Archive } as const;
const pill: Record<string, string> = { new: "bg-primary text-primary-foreground", in_progress: "bg-secondary text-primary", completed: "bg-muted text-foreground", archived: "bg-muted text-muted-foreground" };

function Admin() {
  const fetchRows = useServerFn(listEnquiries);
  const manage = useServerFn(manageEnquiry);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const query = useQuery({ queryKey: ["admin-enquiries"], queryFn: () => fetchRows(), refetchInterval: 15_000 });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [demo, setDemo] = useState(false);
  const change = async (id: string, action: "status" | "delete", next?: typeof enquiryStatuses[number]) => {
    if (busy) return;
    if (action === "delete" && !window.confirm("Permanently delete this enquiry?")) return;
    setBusy(id); setError(""); setSuccess("");
    try {
      await manage({ data: { id, action, status: next } });
      const refreshed = await query.refetch();
      if (refreshed.isError) setError("The change was saved, but the list could not refresh. Please try again.");
      else setSuccess(action === "delete" ? "Enquiry deleted." : "Enquiry status updated.");
    }
    catch { setError("Your changes could not be saved. Please try again."); }
    finally { setBusy(""); }
  };
  const signOut = async () => { await queryClient.cancelQueries(); queryClient.clear(); await supabase.auth.signOut(); await navigate({ to: "/auth", replace: true }); };
  const all: { id: string; created_at: string; name: string; phone: string; work_type: string; location: string | null; message: string | null; status: string }[] = demo ? [...demoEnquiries] : (query.data?.rows ?? []);
  const rows = all.filter((row) => (status === "all" || row.status === status) && `${row.name} ${row.phone} ${row.location} ${row.message}`.toLowerCase().includes(search.toLowerCase()));

  return <div className="min-h-screen bg-deep">
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <Link to="/" className="font-display font-black uppercase text-primary">S.N Enterprises <span className="ml-1 text-xs font-semibold text-muted-foreground">Admin</span></Link>
        <nav className="flex flex-wrap justify-end gap-2">
          <Button asChild size="sm"><Link to="/admin">Enquiries</Link></Button>
          <Button asChild size="sm" variant="outline"><Link to="/admin/showcase">Work & Testimonials</Link></Button>
          <Button size="sm" variant="ghost" onClick={() => void signOut()}><LogOut />Sign out</Button>
        </nav>
      </div>
    </header>
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-10">
      <div><h1 className="text-3xl font-black md:text-4xl">Contact enquiries</h1><p className="mt-2 text-muted-foreground">Form submissions appear here newest first. This list refreshes automatically.</p></div>
      {query.data?.allowed && <div className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${demo ? "border-primary bg-secondary" : "border-border bg-card"}`}>
        <p>{demo ? <><b className="text-primary">Demo preview:</b> these are sample enquiries shown only here. They are not saved and can't be changed.</> : "Want to see how cards and filters look with content?"}</p>
        <Button size="sm" variant={demo ? "default" : "outline"} aria-pressed={demo} onClick={() => { setDemo(!demo); setStatus("all"); setSearch(""); }}>{demo ? "Show real enquiries" : "Preview demo enquiries"}</Button>
      </div>}
      {query.isPending ? <p role="status">Loading enquiries…</p> : query.isError ? <div role="alert"><p>Enquiries could not be loaded.</p><Button className="mt-4" onClick={() => void query.refetch()}><RefreshCw />Try again</Button></div> : !query.data?.allowed ? <div className="form-panel p-8"><h2 className="text-xl font-bold">Administrator access required</h2><p className="mt-3 text-muted-foreground">Your account does not have access to saved enquiries.</p></div> : <>
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{enquiryStatuses.map((s) => { const I = icons[s]; return (
          <button key={s} type="button" onClick={() => setStatus(status === s ? "all" : s)} aria-pressed={status === s} className={`reference-card flex items-center gap-4 p-5 text-left ${status === s ? "border-primary" : ""}`}>
            <span className="card-icon"><I className="h-5 w-5" /></span><div><p className="text-2xl font-black"><CountUp value={all.filter((r) => r.status === s).length} /></p><p className="text-sm text-muted-foreground">{labels[s]}</p></div>
          </button>); })}</section>

        <section className="form-panel p-6 md:p-8">
          <div className="flex flex-wrap gap-3">
            <label className="flex min-w-0 flex-1 items-center gap-2 rounded border border-input bg-background px-3"><Search className="h-4 w-4 shrink-0 text-muted-foreground" /><input aria-label="Search enquiries" maxLength={100} value={search} onChange={(e) => setSearch(e.target.value)} className="min-w-0 flex-1 bg-background py-2.5 outline-none" /></label>
            <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className="rounded border border-input bg-background px-3"><option value="all">All statuses</option>{enquiryStatuses.map((s) => <option key={s} value={s}>{labels[s]}</option>)}</select>
            <Button variant="outline" size="icon" aria-label="Refresh enquiries" onClick={() => void query.refetch()}><RefreshCw /></Button>
          </div>
          {success && <p role="status" className="mt-4 text-primary">{success}</p>}
          {error && <p role="alert" className="mt-4 text-destructive">{error}</p>}
          <p className="mt-4 text-sm text-muted-foreground">{rows.length} of {all.length} enquiries</p>
          {rows.length === 0 ? <p className="mt-6 rounded-lg border border-dashed border-border p-10 text-center text-muted-foreground">No enquiries found.</p> :
            <div className="mt-4 grid gap-4 lg:grid-cols-2">{rows.map((row) => { const tel = row.phone.replace(/[^0-9+]/g, ""); const wa = tel.replace(/^\+/, "").replace(/^(\d{10})$/, "91$1"); return (
              <article key={row.id} className={`reference-card relative flex flex-col p-5 ${demo ? "demo-reference-card" : ""}`}>{demo && <span className="absolute -top-2.5 left-4 rounded bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">Demo</span>}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0"><h2 className="truncate font-bold">{row.name}</h2><p className="flex items-center gap-1 text-xs text-muted-foreground"><Clock className="h-3.5 w-3.5" />{new Date(row.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p></div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${pill[row.status] ?? ""}`}>{labels[row.status]}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm"><span className="font-semibold text-primary">{row.work_type}</span><span className="flex items-center gap-1 text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{row.location || "No location"}</span></div>
                <p className="mt-3 flex-1 whitespace-pre-wrap break-words rounded-lg bg-muted/50 p-3 text-sm">{row.message || "No additional message"}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
                  <Button asChild size="sm" variant="outline"><a href={`tel:${tel}`}><Phone />{row.phone}</a></Button>
                  <Button asChild size="sm" variant="outline"><a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer"><MessageCircle />WhatsApp</a></Button>
                  <select aria-label={`Status for ${row.name}`} disabled={Boolean(busy) || demo} value={row.status} onChange={(e) => { const next = enquiryStatuses.find((s) => s === e.target.value); if (next) void change(row.id, "status", next); }} className="ml-auto h-9 rounded border border-input bg-background px-2 text-sm">{enquiryStatuses.map((s) => <option key={s} value={s}>{labels[s]}</option>)}</select>
                  <Button variant="ghost" size="icon" aria-label={`Delete enquiry from ${row.name}`} disabled={Boolean(busy) || demo} onClick={() => void change(row.id, "delete")}><Trash2 /></Button>
                </div>
              </article>); })}</div>}
        </section>
      </>}
    </main>
  </div>;
}
