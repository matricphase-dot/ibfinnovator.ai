-- Grant authenticated users UPDATE permission on public portfolio profile columns
grant update (
  full_name,
  headline,
  links,
  startup_name,
  startup_stage,
  education,
  is_published
) on public.profiles to authenticated;
