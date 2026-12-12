import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { ReceiptData } from '@/components/receipts/PrintableReceipt';
import { ReceiptSettings } from '@/hooks/useReceiptSettings';
import { Json } from '@/integrations/supabase/types';

export function useSavedAccountReceipts(type: 'payable' | 'receivable', enabled: boolean, page: number) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['saved-account-receipts', user?.id, type, page], enabled: !!user && enabled,
    queryFn: async () => {
      if (!user) throw new Error('Entre na sua conta.');
      const { data, error, count } = await supabase.from('saved_account_receipts').select('*', { count: 'exact' })
        .eq('user_id', user.id).eq('account_type', type).order('created_at', { ascending: false }).range(page * 20, page * 20 + 19);
      if (error) throw error;
      return { rows: data || [], count: count || 0 };
    },
  });
}

export function useSaveAccountReceipts() {
  const { user } = useAuth();
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ receipts, settings, accountIds }: { receipts: ReceiptData[]; settings?: ReceiptSettings | null; accountIds: string[] }) => {
      if (!user) throw new Error('Entre na sua conta.');
      const json = (value: unknown): Json => JSON.parse(JSON.stringify(value));
      const { error } = await supabase.from('saved_account_receipts').upsert(receipts.map(receipt => ({
        user_id: user.id, receipt_number: receipt.receiptNumber, account_type: receipt.accountType || 'receivable',
        account_ids: accountIds, receipt_data: json(receipt), settings_snapshot: settings ? json(settings) : null,
      })), { onConflict: 'user_id,receipt_number', ignoreDuplicates: true });
      if (error) throw error;
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ['saved-account-receipts'] }),
  });
}

export function useDeleteReceipt(kind: 'standalone_receipts' | 'saved_account_receipts') {
  const { user } = useAuth();
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!user) throw new Error('Entre na sua conta.');
      const { data, error } = await supabase.from(kind).delete().eq('id', id).eq('user_id', user.id).select('id').single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => client.invalidateQueries({ queryKey: [kind === 'standalone_receipts' ? 'standalone-receipts' : 'saved-account-receipts'] }),
  });
}