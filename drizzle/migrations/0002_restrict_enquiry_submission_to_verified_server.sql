REVOKE INSERT ON public.contact_enquiries FROM anon;
DROP POLICY "Visitors may submit enquiries only" ON public.contact_enquiries;
COMMENT ON TABLE public.contact_enquiries IS 'Private enquiries. Only the server inserts after validating a signed human-check challenge; authenticated administrators manage records using RLS.';