CREATE TABLE public.saved_account_receipts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL,
 receipt_number text NOT NULL, account_type text NOT NULL CHECK (account_type IN ('payable','receivable')),
 account_ids uuid[] NOT NULL, receipt_data jsonb NOT NULL, settings_snapshot jsonb,
 created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(user_id, receipt_number)
);
GRANT SELECT, INSERT, DELETE ON public.saved_account_receipts TO authenticated;
GRANT ALL ON public.saved_account_receipts TO service_role;
ALTER TABLE public.saved_account_receipts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own saved account receipts" ON public.saved_account_receipts FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Save own account receipts" ON public.saved_account_receipts FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND cardinality(account_ids)>0 AND NOT EXISTS (SELECT 1 FROM unnest(account_ids) selected(id) WHERE NOT EXISTS (SELECT 1 FROM public.accounts a WHERE a.id = selected.id AND a.user_id = (select auth.uid()) AND a.type = account_type)));
CREATE POLICY "Delete own saved account receipts" ON public.saved_account_receipts FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX saved_account_receipts_owner_type_idx ON public.saved_account_receipts(user_id, account_type, created_at DESC);
GRANT DELETE ON public.standalone_receipts TO authenticated;
CREATE POLICY "Delete own standalone receipts" ON public.standalone_receipts FOR DELETE TO authenticated USING (user_id = (select auth.uid()));