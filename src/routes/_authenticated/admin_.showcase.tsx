import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Check, Clock, EyeOff, ImagePlus, MessageSquareQuote, Radio, Send, Sparkles, Star, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Stars } from "@/components/Sections";
import { supabase } from "@/integrations/supabase/client";
import { listAllTestimonials, listWorkItems, manageTestimonial, saveTestimonialReply, suggestTestimonialReply } from "@/lib/showcase.functions";
import { workCategories } from "@/lib/showcase-schema";
import { announceTestimonialsChanged, initials, useTestimonialsLive } from "@/lib/live-testimonials";
import { CountUp } from "@/components/CountUp";

export const Route = createFileRoute("/_authenticated/admin_/showcase")({
  head: () => ({ meta: [{ title: "Manage Work & Testimonials — S.N Enterprises" }, { name: "description", content: "Upload work photos and approve testimonials." }, { property: "og:title", content: "S.N Enterprises Showcase Admin" }, { property: "og:description", content: "Administrator showcase management." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: Showcase,
});

const input = "w-full rounded border border-input bg-background px-3 py-2.5 outline-none focus:border-primary";
type Tab = "pending" | "published" | "all";

function Showcase() {
  const fetchTestimonials = useServerFn(listAllTestimonials);
  const manage = useServerFn(manageTestimonial);
  const fetchWork = useServerFn(listWorkItems);
  const tq = useQuery({ queryKey: ["admin-testimonials"], queryFn: () => fetchTestimonials() });
  const wq = useQuery({ queryKey: ["admin-work"], queryFn: () => fetchWork() });
  useTestimonialsLive([["admin-testimonials"], ["testimonials"]]);
  const [tab, setTab] = useState<Tab>("pending");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(workCategories[0]);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [msgIsError, setMsgIsError] = useState(false);
  const showError = (text: string) => { setMsgIsError(true); setMsg(text); };
  const showSuccess = (text: string) => { setMsgIsError(false); setMsg(text); };
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  const upload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !files.length || title.trim().length < 2) return showError("Add a title and at least one photo.");
    if (files.some((file) => file.size > 10 * 1024 * 1024)) return showError("Each photo must be 10 MB or smaller.");
    setBusy(true); setMsg("");
    try {
      for (const file of files) {
        if (!file.type.startsWith("image/")) continue;
        const path = `${crypto.randomUUID()}.${file.name.split(".").pop()?.toLowerCase() || "jpg"}`;
        const up = await supabase.storage.from("work-images").upload(path, file, { contentType: file.type });
        if (up.error) throw up.error;
        const ins = await supabase.from("work_items").insert({ title: title.trim(), category, image_path: path });
        if (ins.error) throw ins.error;
      }
      setTitle(""); setFiles([]); showSuccess("Photos added to Our Work."); await wq.refetch();
    } catch { showError("Upload failed. Check your administrator access and try again."); }
    finally { setBusy(false); }
  };

  const removeWork = async (id: string, path: string) => {
    if (!window.confirm("Remove this photo from Our Work?")) return;
    setBusy(true); setMsg("");
    try {
      const rowResult = await supabase.from("work_items").delete().eq("id", id);
      if (rowResult.error) throw rowResult.error;
      const fileResult = await supabase.storage.from("work-images").remove([path]);
      await wq.refetch();
      if (fileResult.error) showError("Photo removed from the gallery, but its stored file could not be deleted.");
      else showSuccess("Photo removed from Our Work.");
    } catch { showError("Photo could not be removed. Please try again."); }
    finally { setBusy(false); }
  };

  const act = async (id: string, action: "approve" | "hide" | "delete") => {
    if (action === "delete" && !window.confirm("Delete this testimonial?")) return;
    setMsg("");
    try {
      await manage({ data: { id, action } });
      void announceTestimonialsChanged();
      await tq.refetch();
      showSuccess(action === "approve" ? "Testimonial published." : action === "hide" ? "Testimonial hidden." : "Testimonial deleted.");
    } catch { showError("Change could not be saved. Please try again."); }
  };

  if (tq.isPending) return <main className="mx-auto max-w-7xl px-4 py-10" role="status">Loading…</main>;
  if (!tq.data?.allowed) return <main className="mx-auto max-w-7xl px-4 py-10"><h1 className="text-2xl font-bold">Administrator access required</h1></main>;

  const rows = tq.data.rows;
  const pending = rows.filter((t) => !t.approved);
  const published = rows.filter((t) => t.approved);
  const avg = published.length ? (published.reduce((s, t) => s + t.rating, 0) / published.length).toFixed(1) : "—";
  const shown = tab === "pending" ? pending : tab === "published" ? published : rows;
  const stats = [
    { l: "Awaiting approval", v: pending.length, i: Clock },
    { l: "Published reviews", v: published.length, i: MessageSquareQuote },
    { l: "Average rating", v: avg, i: Star },
    { l: "Work photos", v: wq.data?.length ?? 0, i: ImagePlus },
  ];

  return <div className="min-h-screen bg-deep">
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <Link to="/" className="font-display font-black uppercase text-primary">S.N Enterprises <span className="ml-1 text-xs font-semibold text-muted-foreground">Admin</span></Link>
        <nav className="flex flex-wrap justify-end gap-2">
          <Button asChild size="sm" variant="outline"><Link to="/admin">Enquiries</Link></Button>
          <Button asChild size="sm"><Link to="/admin/showcase">Work & Testimonials</Link></Button>
          {/* Hardening: sign-out available on every admin page */}
          <Button
            size="sm"
            variant="ghost"
            onClick={async () => {
              await supabase.auth.signOut();
              window.location.href = "/";
            }}
          >
            Sign out
          </Button>
        </nav>
      </div>
    </header>
    <main className="mx-auto max-w-7xl space-y-10 px-4 py-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className=" text-3xl font-black md:text-4xl">Work & Testimonials</h1>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-primary"><Radio className="h-3.5 w-3.5 animate-pulse" />Live — new reviews appear instantly</span>
      </header>
      {msg && <p role={msgIsError ? "alert" : "status"} className={`rounded-lg border px-4 py-3 text-sm font-semibold ${msgIsError ? "border-destructive/30 bg-destructive/5 text-destructive" : "border-primary/20 bg-card text-primary"}`}>{msg}</p>}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{stats.map((s) => (
        <div key={s.l} className="reference-card flex items-center gap-4 p-5"><span className="card-icon"><s.i className="h-5 w-5" /></span><div><p className="text-2xl font-black">{typeof s.v === "number" ? <CountUp value={s.v} /> : s.v}</p><p className="text-sm text-muted-foreground">{s.l}</p></div></div>
      ))}</section>

      <section className="form-panel p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl font-black">Customer reviews</h2>
          <div className="flex flex-wrap gap-2" role="tablist">{(["pending", "published", "all"] as Tab[]).map((k) => (
            <Button key={k} size="sm" role="tab" aria-selected={tab === k} variant={tab === k ? "default" : "outline"} onClick={() => setTab(k)}>
              {k === "pending" ? `Pending (${pending.length})` : k === "published" ? `Published (${published.length})` : `All (${rows.length})`}
            </Button>
          ))}</div>
        </div>
        {shown.length === 0 ? <p className="mt-8 rounded-lg border border-dashed border-border p-10 text-center text-muted-foreground">{tab === "pending" ? "You're all caught up — no reviews waiting." : "No reviews here yet."}</p> :
          <div className="mt-6 grid gap-4 md:grid-cols-2">{shown.map((t) => (
            <article key={t.id} className="reference-card flex flex-col p-5">
              <div className="flex items-start gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-secondary font-bold text-primary">{initials(t.name)}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{t.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{[t.work_done, t.locality, new Date(t.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })].filter(Boolean).join(" · ")}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${t.approved ? "bg-secondary text-primary" : "bg-muted text-muted-foreground"}`}>{t.approved ? "Live on site" : "Pending"}</span>
              </div>
              <div className="mt-3"><Stars n={t.rating} /></div>
              <p className="mt-2 flex-1 break-words leading-relaxed">"{t.message}"</p>
              <ReplyEditor id={t.id} saved={t.owner_reply} published={t.reply_published} onSaved={() => void tq.refetch()} />
              <div className="mt-4 flex gap-2 border-t border-border pt-4">
                {t.approved ? <Button size="sm" variant="outline" onClick={() => void act(t.id, "hide")}><EyeOff />Hide</Button> : <Button size="sm" onClick={() => void act(t.id, "approve")}><Check />Approve & publish</Button>}
                <Button size="sm" variant="ghost" className="ml-auto" aria-label="Delete testimonial" onClick={() => void act(t.id, "delete")}><Trash2 />Delete</Button>
              </div>
            </article>
          ))}</div>}
      </section>

      <section className="form-panel p-6 md:p-8">
        <h2 className="text-2xl font-black">Post work photos</h2>
        <form onSubmit={upload} className="mt-6 grid gap-5 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-4">
            <label className="block text-sm font-semibold">Project title<input className={`${input} mt-2`} maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
            <label className="block text-sm font-semibold">Category<select className={`${input} mt-2`} value={category} onChange={(e) => setCategory(e.target.value)}>{workCategories.map((c) => <option key={c}>{c}</option>)}</select></label>
            <Button type="submit" disabled={busy} className="w-full"><Upload />{busy ? "Uploading…" : `Publish ${files.length || ""} photo${files.length === 1 ? "" : "s"}`}</Button>
          </div>
          <label className="flex min-h-48 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/40 p-4 text-center hover:border-primary">
            <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />
            {previews.length ? <div className="grid w-full grid-cols-3 gap-2">{previews.map((u) => <img key={u} src={u} alt="" className="aspect-square w-full rounded-lg object-cover" />)}</div>
              : <><ImagePlus className="h-8 w-8 text-primary" /><span className="font-semibold">Click to choose photos</span><span className="text-xs text-muted-foreground">JPG or PNG, up to 10 MB each</span></>}
          </label>
        </form>
        <div className="mt-8 grid gap-4 sm:grid-cols-3 lg:grid-cols-4">{(wq.data ?? []).map((w) => <figure key={w.id} className="reference-card group relative">
          <img src={w.url} alt={w.title} className="aspect-[4/3] w-full object-cover" />
          <figcaption className="flex items-start justify-between gap-2 p-3"><div className="min-w-0"><p className="truncate font-bold">{w.title}</p><p className="text-xs text-muted-foreground">{w.category}</p></div><Button size="icon" variant="ghost" disabled={busy} aria-label={`Remove ${w.title}`} onClick={() => void removeWork(w.id, w.image_path)}><Trash2 /></Button></figcaption>
        </figure>)}</div>
      </section>
    </main>
  </div>;
}

function ReplyEditor({ id, saved, published, onSaved }: { id: string; saved: string | null; published: boolean; onSaved: () => void }) {
  const suggest = useServerFn(suggestTestimonialReply);
  const save = useServerFn(saveTestimonialReply);
  const [text, setText] = useState(saved ?? "");
  const [busy, setBusy] = useState<"" | "ai" | "save">("");
  const [note, setNote] = useState("");
  useEffect(() => { setText(saved ?? ""); }, [saved]);
  const run = async () => {
    setBusy("ai"); setNote("");
    try { const r = await suggest({ data: { id } }); if (r.ok) { setText(r.reply); setNote("Suggestion ready — edit it, then publish."); } else setNote(r.error ?? ""); }
    catch { setNote("A suggestion couldn't be created. Please try again."); } finally { setBusy(""); }
  };
  const store = async (publish: boolean) => {
    setBusy("save"); setNote("");
    try { await save({ data: { id, reply: text, publish } }); void announceTestimonialsChanged(); setNote(publish ? "Reply published." : "Reply removed from the website."); onSaved(); }
    catch { setNote("Reply could not be saved."); } finally { setBusy(""); }
  };
  const dirty = text.trim() !== (saved ?? "").trim();
  return (
    <div className="mt-4 rounded-lg bg-muted/50 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase text-muted-foreground">Your reply {published && !dirty && <span className="ml-1 text-primary">· Live on site</span>}</p>
        <Button size="sm" variant="outline" disabled={!!busy} onClick={() => void run()}><Sparkles />{busy === "ai" ? "Writing…" : text ? "New suggestion" : "Suggest reply"}</Button>
      </div>
      <label className="mt-2 block text-xs font-semibold text-muted-foreground">Reply text<textarea aria-label="Reply to this review" className={`${input} mt-1 min-h-20 text-sm`} maxLength={800} value={text} onChange={(e) => setText(e.target.value)} /></label>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button size="sm" disabled={!!busy || !text.trim() || (published && !dirty)} onClick={() => void store(true)}><Send />{published ? "Update reply" : "Approve & publish reply"}</Button>
        {published && <Button size="sm" variant="ghost" disabled={!!busy} onClick={() => void store(false)}><EyeOff />Unpublish</Button>}
        {note && <span role="status" className="text-xs text-muted-foreground">{note}</span>}
      </div>
    </div>
  );
}
