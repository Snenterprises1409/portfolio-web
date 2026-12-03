CREATE TABLE public.testimonials (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 80),
  locality text NOT NULL DEFAULT '' CHECK (char_length(locality) <= 80),
  work_done text NOT NULL DEFAULT '' CHECK (char_length(work_done) <= 80),
  rating smallint NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  message text NOT NULL CHECK (char_length(message) BETWEEN 10 AND 800),
  approved boolean NOT NULL DEFAULT false
);
GRANT SELECT ON public.testimonials TO anon;
GRANT SELECT, UPDATE, DELETE ON public.testimonials TO authenticated;
GRANT ALL ON public.testimonials TO service_role;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads approved testimonials" ON public.testimonials FOR SELECT TO anon, authenticated USING (approved = true);
CREATE POLICY "Admins read testimonials" ON public.testimonials FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update testimonials" ON public.testimonials FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete testimonials" ON public.testimonials FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.work_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  title text NOT NULL CHECK (char_length(title) BETWEEN 2 AND 120),
  category text NOT NULL,
  image_path text NOT NULL
);
GRANT SELECT ON public.work_items TO anon;
GRANT SELECT, INSERT, DELETE ON public.work_items TO authenticated;
GRANT ALL ON public.work_items TO service_role;
ALTER TABLE public.work_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads work" ON public.work_items FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins add work" ON public.work_items FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete work" ON public.work_items FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins upload work images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'work-images' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete work images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'work-images' AND public.has_role(auth.uid(), 'admin'));