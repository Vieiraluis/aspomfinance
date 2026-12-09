CREATE TABLE public.standalone_receipts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 account_type text NOT NULL CHECK (account_type IN ('payable','receivable')),
 supplier_id uuid REFERENCES public.suppliers(id) ON DELETE SET NULL,
 receipt_number text NOT NULL DEFAULT '',
 sequence_number bigint GENERATED ALWAYS AS IDENTITY,
 receiver_name text NOT NULL,
 receiver_document text NOT NULL DEFAULT '',
 amount numeric(15,2) NOT NULL CHECK (amount > 0),
 reference text NOT NULL,
 document_number text NOT NULL DEFAULT '',
 payment_method text NOT NULL CHECK (payment_method IN ('cash','transfer','pix','credit_card','debit_card','boleto','debit_account')),
 issue_date date NOT NULL,
 notes text NOT NULL DEFAULT '',
 entity_snapshot jsonb NOT NULL,
 settings_snapshot jsonb,
 receipt_data jsonb NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(user_id, receipt_number)
);
GRANT SELECT, INSERT ON public.standalone_receipts TO authenticated;
GRANT ALL ON public.standalone_receipts TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.standalone_receipts_sequence_number_seq TO authenticated, service_role;
ALTER TABLE public.standalone_receipts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own standalone receipts" ON public.standalone_receipts FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Create own standalone receipts" ON public.standalone_receipts FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE INDEX standalone_receipts_user_date_idx ON public.standalone_receipts(user_id, issue_date DESC);
CREATE FUNCTION public.prepare_standalone_receipt() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF NEW.supplier_id IS NULL OR NOT EXISTS (SELECT 1 FROM public.suppliers s WHERE s.id = NEW.supplier_id AND s.user_id = NEW.user_id AND s.type = CASE WHEN NEW.account_type = 'payable' THEN 'supplier' ELSE 'client' END) THEN
  RAISE EXCEPTION 'Selecione um cliente ou fornecedor válido para esta operação.';
 END IF;
 IF btrim(NEW.reference) = '' OR btrim(NEW.receiver_name) = '' THEN RAISE EXCEPTION 'Nome e referência são obrigatórios.'; END IF;
 NEW.receipt_number := 'AV-' || lpad(NEW.sequence_number::text, 6, '0') || '/' || to_char(NEW.issue_date, 'MMYY');
 NEW.receipt_data := NEW.receipt_data || jsonb_build_object('receiptNumber', NEW.receipt_number, 'amount', NEW.amount, 'accountType', NEW.account_type, 'receiverName', NEW.receiver_name, 'receiverDocument', NEW.receiver_document, 'reference', NEW.reference, 'issueDate', NEW.issue_date);
 RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.prepare_standalone_receipt() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.prepare_standalone_receipt() TO authenticated, service_role;
CREATE TRIGGER prepare_standalone_receipt BEFORE INSERT ON public.standalone_receipts FOR EACH ROW EXECUTE FUNCTION public.prepare_standalone_receipt();