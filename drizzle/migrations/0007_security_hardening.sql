-- Migration: Security hardening for has_role and owner_reply exposure
-- NV-3 fix: Restrict has_role() so authenticated callers can only check their own role,
--           not query the admin membership of arbitrary UUIDs.
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF COALESCE(current_setting('role', true), '') = 'authenticated'
     AND _user_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'forbidden: _user_id must equal auth.uid()';
  END IF;

  RETURN EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
END;
$$;

-- NV-2 fix: Restrict column-level SELECT on public.testimonials for anon and authenticated
--           so unpublished owner_reply drafts cannot be read via PostgREST or Realtime.
--           In PostgreSQL, table-level SELECT must be revoked before granting specific columns.
REVOKE SELECT ON public.testimonials FROM anon;
REVOKE SELECT ON public.testimonials FROM authenticated;

GRANT SELECT (id, created_at, name, locality, work_done, rating, message, approved)
  ON public.testimonials TO anon;
GRANT SELECT (id, created_at, name, locality, work_done, rating, message, approved)
  ON public.testimonials TO authenticated;

-- Optional public view that safely exposes owner_reply only when reply_published = true.
CREATE OR REPLACE VIEW public.approved_testimonials_public AS
  SELECT
    id,
    created_at,
    name,
    locality,
    work_done,
    rating,
    message,
    approved,
    CASE WHEN reply_published = true THEN owner_reply ELSE NULL END AS owner_reply,
    reply_published
  FROM public.testimonials
  WHERE approved = true;

GRANT SELECT ON public.approved_testimonials_public TO anon, authenticated;
