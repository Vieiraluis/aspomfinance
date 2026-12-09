import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { ReceiptSettings } from '@/hooks/useReceiptSettings';
import { buildStandaloneReceipt, StandaloneReceiptInput } from '@/lib/standaloneReceipt';
import { Json } from '@/integrations/supabase/types';
import { numberToWords } from '@/lib/numberToWords';

export function useStandaloneReceipts(search: string, type: string, page: number) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['standalone-receipts', user?.id, search, type, page],
    enabled: !!user,
    queryFn: async () => {
      if (!user) throw new Error('Entre na sua conta.');
      let query = supabase.from('standalone_receipts').select('*', { count: 'exact' }).eq('user_id', user.id);
      if (type !== 'all') query = query.eq('account_type', type);
      if (search.trim()) query = query.ilike('receiver_name', `%${search.trim()}%`);
      const { data, count, error } = await query.order('created_at', { ascending: false }).range(page * 20, page * 20 + 19);
      if (error) throw error;
      return { rows: data || [], count: count || 0 };
    },
  });
}

export function useSaveStandaloneReceipt() {
  const { user } = useAuth();
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ input, settings }: { input: StandaloneReceiptInput; settings?: ReceiptSettings | null }) => {
      if (!user) throw new Error('Entre na sua conta.');
      const receipt = buildStandaloneReceipt(input, settings);
      const json = (value: unknown): Json => JSON.parse(JSON.stringify(value));
      const { data, error } = await supabase.from('standalone_receipts').insert({
        id: input.id, user_id: user.id, account_type: input.type, supplier_id: input.entity.id,
        receiver_name: receipt.receiverName, receiver_document: receipt.receiverDocument,
        amount: receipt.amount, reference: receipt.reference, issue_date: input.issueDate,
        document_number: input.documentNumber.trim(), payment_method: input.paymentMethod, notes: input.notes.trim(),
        entity_snapshot: json(input.entity), settings_snapshot: settings ? json(settings) : null,
        receipt_data: json({ ...receipt, amountWritten: numberToWords(receipt.amount).toLocaleLowerCase('pt-BR') }),
      }).select().single();
      if (error) {
        // A retry after a lost response must return the same document, not issue another one.
        const existing = await supabase.from('standalone_receipts').select('*').eq('id', input.id).eq('user_id', user.id).maybeSingle();
        if (existing.data) return existing.data;
        throw error;
      }
      return data;
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ['standalone-receipts'] }),
  });
}