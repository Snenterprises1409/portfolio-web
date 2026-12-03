import { useEffect } from "react";
import { queryOptions, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { listApprovedTestimonials } from "./showcase.functions";

export const testimonialsQuery = queryOptions({ queryKey: ["testimonials"], queryFn: () => listApprovedTestimonials() });

const ROOM = "testimonials-refresh";

/** Refetch the given query keys whenever a testimonial changes. Row events cover new/approved rows;
 * the broadcast room covers hides/deletes, which visitors cannot receive as row events. */
export function useTestimonialsLive(keys: string[][] = [["testimonials"]]) {
  const qc = useQueryClient();
  useEffect(() => {
    const refresh = () => keys.forEach((k) => void qc.invalidateQueries({ queryKey: k }));
    const rows = supabase
      .channel(`testimonials-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "testimonials" }, refresh)
      .subscribe();
    const room = supabase.channel(ROOM).on("broadcast", { event: "changed" }, refresh).subscribe();
    return () => { void supabase.removeChannel(rows); void supabase.removeChannel(room); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qc]);
}

/** Tell every open page to reload reviews (sent by the admin after approve/hide/delete/reply changes). */
export async function announceTestimonialsChanged() {
  const ch = supabase.channel(ROOM);
  await ch.send({ type: "broadcast", event: "changed", payload: {} });
}

export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";
}
