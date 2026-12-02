-- ==============================================================================
-- Fix infinite recursion (42P17) between public.workspaces and public.workspace_members
-- and allow any authenticated user (Founder, Student, Employee) to create own projects
-- ==============================================================================

ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS identifier TEXT;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS name TEXT;

-- Security-definer helpers bypass RLS cleanly to avoid policy cycles
CREATE OR REPLACE FUNCTION public.is_workspace_owner(ws_id uuid, check_user uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.workspaces
    WHERE id = ws_id AND owner_id = check_user
  );
$$;

CREATE OR REPLACE FUNCTION public.is_workspace_member(ws_id uuid, check_user uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.workspace_members
    WHERE workspace_id = ws_id AND user_id = check_user
    UNION
    SELECT 1 FROM public.workspaces
    WHERE id = ws_id AND owner_id = check_user
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_workspace_owner(uuid, uuid) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.is_workspace_member(uuid, uuid) TO authenticated, anon;

-- Break mutual RLS recursion on public.workspaces
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Workspace members can view workspace" ON public.workspaces;
DROP POLICY IF EXISTS "Users can create workspaces" ON public.workspaces;
DROP POLICY IF EXISTS "Owners can update workspace" ON public.workspaces;
DROP POLICY IF EXISTS "Owners can delete workspace" ON public.workspaces;

CREATE POLICY "Workspace members can view workspace" ON public.workspaces
  FOR SELECT TO authenticated
  USING (
    owner_id = auth.uid()
    OR public.is_workspace_member(id, auth.uid())
  );

CREATE POLICY "Users can create workspaces" ON public.workspaces
  FOR INSERT TO authenticated
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Owners can update workspace" ON public.workspaces
  FOR UPDATE TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Owners can delete workspace" ON public.workspaces
  FOR DELETE TO authenticated
  USING (owner_id = auth.uid());

-- Break mutual RLS recursion on public.workspace_members
ALTER TABLE public.workspace_members ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Members can view workspace members" ON public.workspace_members;
DROP POLICY IF EXISTS "workspace_members_select_policy" ON public.workspace_members;
DROP POLICY IF EXISTS "workspace_members_insert_policy" ON public.workspace_members;
DROP POLICY IF EXISTS "workspace_members_delete_policy" ON public.workspace_members;

CREATE POLICY "workspace_members_select_policy" ON public.workspace_members
  FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR public.is_workspace_member(workspace_members.workspace_id, auth.uid())
  );

CREATE POLICY "workspace_members_insert_policy" ON public.workspace_members
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    OR public.is_workspace_owner(workspace_members.workspace_id, auth.uid())
  );

CREATE POLICY "workspace_members_delete_policy" ON public.workspace_members
  FOR DELETE TO authenticated
  USING (
    user_id = auth.uid()
    OR public.is_workspace_owner(workspace_members.workspace_id, auth.uid())
  );

-- Allow any authenticated user (Founder, Student, Employee) to create their own project
DROP POLICY IF EXISTS "founders create projects" ON public.projects;
CREATE POLICY "founders create projects" ON public.projects
  FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = founder_id
    AND (
      workspace_id IS NULL
      OR public.is_workspace_member(workspace_id, auth.uid())
    )
  );
