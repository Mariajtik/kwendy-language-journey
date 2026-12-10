CREATE OR REPLACE FUNCTION public.get_public_profiles(_ids uuid[])
RETURNS TABLE(id uuid, nome text, avatar_url text, provincia text, pais text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT p.id, p.nome, p.avatar_url, NULL::text, NULL::text
  FROM public.profiles p
  WHERE p.id = ANY(_ids)
    AND (
      p.id = (select auth.uid())
      OR EXISTS (
        SELECT 1 FROM public.community_posts cp
        WHERE cp.user_id = p.id AND cp.status = 'approved'::public.community_status
      )
      OR EXISTS (
        SELECT 1
        FROM public.community_comments cc
        JOIN public.community_posts cp ON cp.id = cc.post_id
        WHERE cc.user_id = p.id
          AND cc.status = 'approved'::public.community_status
          AND cp.status = 'approved'::public.community_status
      )
    )
    AND NOT EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = p.id AND ur.role = 'admin'::public.app_role
    );
$$;