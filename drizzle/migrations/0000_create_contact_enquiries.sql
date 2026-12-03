CREATE TABLE public.contact_enquiries (
  id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 100),
  phone text NOT NULL CHECK (phone ~ '^[0-9+ -]{7,15}$'),
  work_type text NOT NULL CHECK (work_type IN ('Home Wiring', 'Shop or Office', 'Industrial', 'Repair & Maintenance', 'Other')),
  location text NOT NULL DEFAULT '' CHECK (char_length(location) <= 120),
  message text NOT NULL DEFAULT '' CHECK (char_length(message) <= 1000)
);
GRANT INSERT ON public.contact_enquiries TO anon;
GRANT ALL ON public.contact_enquiries TO service_role;
ALTER TABLE public.contact_enquiries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors may submit enquiries only" ON public.contact_enquiries FOR INSERT TO anon WITH CHECK (true);
COMMENT ON TABLE public.contact_enquiries IS 'Private contact-form enquiries. Visitors can insert only; no visitor read, update or delete access.';