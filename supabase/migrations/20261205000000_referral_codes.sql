-- ==============================================================================
-- ADMIN-ONLY REFERRAL CODES & SIGNUP ATTRIBUTION TRACKING
-- Accessed exclusively server-side via service_role after requireReferralAdmin().
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.referral_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  owner_name TEXT,
  owner_email TEXT,
  notes TEXT,
  max_uses INTEGER CHECK (max_uses IS NULL OR max_uses > 0),
  uses_count INTEGER NOT NULL DEFAULT 0 CHECK (uses_count >= 0),
  is_active BOOLEAN NOT NULL DEFAULT true,
  expires_at TIMESTAMPTZ,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.referral_signups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referral_code_id UUID NOT NULL REFERENCES public.referral_codes(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  signup_method TEXT NOT NULL DEFAULT 'email',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS referral_codes_code_idx ON public.referral_codes (code);
CREATE INDEX IF NOT EXISTS referral_codes_active_idx ON public.referral_codes (is_active, created_at DESC);
CREATE INDEX IF NOT EXISTS referral_signups_code_id_idx ON public.referral_signups (referral_code_id, created_at DESC);

ALTER TABLE public.referral_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_codes FORCE ROW LEVEL SECURITY;

ALTER TABLE public.referral_signups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_signups FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "super admins manage referral codes" ON public.referral_codes;
DROP POLICY IF EXISTS "super admins read referral signups" ON public.referral_signups;

REVOKE ALL ON public.referral_codes, public.referral_signups FROM anon, authenticated;
GRANT ALL ON public.referral_codes, public.referral_signups TO service_role;
