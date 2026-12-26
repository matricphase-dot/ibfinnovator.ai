-- ==============================================================================
-- SECURITY HARDENING: LOCK DOWN PUBLIC / ANON RLS POLICIES
-- Prevents unauthenticated enumeration of closed/private projects, milestones,
-- certificate verification codes, unpublished user profiles, and private tables.
-- ==============================================================================

-- 1. PROJECTS: anon can only read OPEN projects.
--    Authenticated users can read OPEN projects, their own projects,
--    workspace projects they belong to, or if super admin.
DROP POLICY IF EXISTS "projects public read" ON public.projects;

CREATE POLICY "projects anon read"
  ON public.projects
  FOR SELECT
  TO anon
  USING (status = 'OPEN');

CREATE POLICY "projects authenticated read"
  ON public.projects
  FOR SELECT
  TO authenticated
  USING (
    status = 'OPEN'
    OR founder_id = (select auth.uid())
    OR (
      workspace_id IS NOT NULL
      AND public.is_workspace_member(workspace_id, (select auth.uid()))
    )
    OR public.is_super_admin()
  );

-- 2. MILESTONES: anon can only read milestones for OPEN projects.
DROP POLICY IF EXISTS "milestones public read" ON public.milestones;

CREATE POLICY "milestones anon read"
  ON public.milestones
  FOR SELECT
  TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id
        AND p.status = 'OPEN'
    )
  );

CREATE POLICY "milestones authenticated read"
  ON public.milestones
  FOR SELECT
  TO authenticated
  USING (public.is_project_visible(project_id));

-- 3. CERTIFICATES: revoke anon enumeration (single-code verification is served
--    server-side via /api/certificates/[code] using supabaseAdmin).
DROP POLICY IF EXISTS "certificates public read" ON public.certificates;

CREATE POLICY "certificates authenticated read"
  ON public.certificates
  FOR SELECT
  TO authenticated
  USING (
    receiver_id = (select auth.uid())
    OR issued_by = (select auth.uid())
    OR public.is_super_admin()
  );

-- 4. PROFILES: anon can only read non-suspended profiles that are published
--    or own an OPEN project.
DROP POLICY IF EXISTS "profiles public read" ON public.profiles;

CREATE POLICY "profiles anon read"
  ON public.profiles
  FOR SELECT
  TO anon
  USING (
    NOT suspended
    AND (
      is_published = true
      OR EXISTS (
        SELECT 1 FROM public.projects p
        WHERE p.founder_id = profiles.id
          AND p.status = 'OPEN'
      )
    )
  );

CREATE POLICY "profiles authenticated read"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (NOT suspended OR id = (select auth.uid()) OR public.is_super_admin());

-- 5. DEFENSE-IN-DEPTH: ensure anon has no access to private/sensitive tables
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'public.messages',
    'public.notifications',
    'public.applications',
    'public.connections',
    'public.identity_verifications',
    'public.referral_codes',
    'public.referral_signups',
    'public.admin_audit_log'
  ]
  LOOP
    IF to_regclass(tbl) IS NOT NULL THEN
      EXECUTE format('REVOKE ALL ON %s FROM anon', tbl);
    END IF;
  END LOOP;
END $$;
