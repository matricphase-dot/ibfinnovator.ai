-- Fix Channel visibility policy so INSERT ... RETURNING works cleanly on channels
-- Root cause: can_access_channel(id) re-queried public.channels in a SECURITY DEFINER
-- function, which cannot see newly inserted rows during INSERT ... RETURNING (42501).

DROP POLICY IF EXISTS "Channel visibility policy" ON public.channels;

CREATE POLICY "Channel visibility policy"
ON public.channels
FOR SELECT
TO authenticated
USING (
  created_by = auth.uid()
  OR public.is_workspace_owner(workspace_id, auth.uid())
  OR (
    is_private = false
    AND public.is_workspace_member(workspace_id, auth.uid())
  )
  OR EXISTS (
    SELECT 1
    FROM public.channel_members cm
    WHERE cm.channel_id = channels.id
      AND cm.user_id = auth.uid()
  )
);
