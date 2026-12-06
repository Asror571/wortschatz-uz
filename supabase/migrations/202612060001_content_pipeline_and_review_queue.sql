-- Step 1: Open-license content provenance, review_queue, and free_full plan field (no Premium UI).

-- 1) Hidden backend-only plan column on users (default 'free_full' — everything unlocked)
ALTER TABLE IF EXISTS public.users
  ADD COLUMN IF NOT EXISTS plan text NOT NULL DEFAULT 'free_full';

-- 2) Content provenance & review_queue table
CREATE TABLE IF NOT EXISTS public.review_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lemma text NOT NULL,
  article text CHECK (article IS NULL OR article IN ('der', 'die', 'das')),
  plural text,
  pos text NOT NULL DEFAULT 'noun',
  cefr text NOT NULL DEFAULT 'A0' CHECK (cefr IN ('A0', 'A1', 'A2', 'B1', 'B2', 'C1')),
  ipa text,
  frequency_rank integer,
  translation_uz text NOT NULL,
  pronunciation_uz text,
  example_de text,
  example_uz text,
  audio_url text,
  wiktionary_mismatch_reason text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'verified', 'rejected')),
  source text NOT NULL DEFAULT 'kaikki/wiktionary',
  license text NOT NULL DEFAULT 'CC BY-SA 4.0',
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_review_queue_status_cefr
  ON public.review_queue (status, cefr, frequency_rank NULLS LAST);

CREATE INDEX IF NOT EXISTS idx_review_queue_lemma_lower
  ON public.review_queue (lower(lemma));

-- Keep updated_at fresh on every edit/approval
CREATE OR REPLACE FUNCTION public.touch_review_queue_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_review_queue_updated_at ON public.review_queue;
CREATE TRIGGER trg_review_queue_updated_at
  BEFORE UPDATE ON public.review_queue
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_review_queue_updated_at();

-- RLS: learners only read verified items; only admins manage draft/rejected/verified
ALTER TABLE public.review_queue ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS review_queue_public_verified_read ON public.review_queue;
CREATE POLICY review_queue_public_verified_read
  ON public.review_queue
  FOR SELECT
  USING (status = 'verified');
