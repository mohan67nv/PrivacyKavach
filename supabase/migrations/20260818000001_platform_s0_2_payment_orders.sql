-- Migration: Persist and bind Razorpay orders for S0.2 payment integrity
-- Rollback: DROP TABLE IF EXISTS public.payment_orders; DROP TYPE IF EXISTS public.payment_order_status;

DO $$ BEGIN
  CREATE TYPE public.payment_order_status AS ENUM ('created', 'paid', 'failed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS public.payment_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  provider text NOT NULL DEFAULT 'razorpay' CHECK (provider = 'razorpay'),
  provider_order_id text NOT NULL UNIQUE,
  provider_payment_id text UNIQUE,
  plan text NOT NULL CHECK (plan IN ('solo', 'partner', 'enterprise')),
  amount integer NOT NULL CHECK (amount > 0),
  currency text NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  status public.payment_order_status NOT NULL DEFAULT 'created',
  created_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payment_orders_tenant_created
  ON public.payment_orders (tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payment_orders_user_created
  ON public.payment_orders (user_id, created_at DESC);

ALTER TABLE public.payment_orders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "payment_orders_service_role" ON public.payment_orders;
CREATE POLICY "payment_orders_service_role" ON public.payment_orders
  FOR ALL TO service_role USING (true) WITH CHECK (true);

REVOKE ALL ON public.payment_orders FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.payment_orders TO service_role;
