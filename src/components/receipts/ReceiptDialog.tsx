import React, { useState, useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PrintableReceipt, ReceiptData } from './PrintableReceipt';
import { useReceiptNumber } from '@/hooks/useReceiptNumber';
import { useReceiptSettings } from '@/hooks/useReceiptSettings';
import { useAuth } from '@/hooks/useAuth';
import { useSuppliers } from '@/hooks/useSupabaseData';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { Printer, Loader2 } from 'lucide-react';
import { Account, paymentMethodLabels } from '@/types/financial';
import { sumMoney } from '@/lib/money';
import { cleanReceiptDescription } from '@/lib/settlement';
import { formatCurrency, formatDate } from '@/lib/format';
import { receiptItems, receiptPix } from '@/lib/receiptPix';
import { ReceiptExportActions, waitReceiptAssets } from './ReceiptExportActions';
import { SavedReceiptActions } from './SavedReceiptActions';

interface ReceiptDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accounts: Account[];
  mode: 'single' | 'batch' | 'grouped';
}

export const ReceiptDialog: React.FC<ReceiptDialogProps> = ({
  open,
  onOpenChange,
  accounts,
  mode
}) => {
  const { user } = useAuth();
  const { generateReceiptNumber, generateMultipleReceiptNumbers, isGenerating } = useReceiptNumber();
  const { settings } = useReceiptSettings();
  const { data: suppliers = [] } = useSuppliers();
  const printRef = useRef<HTMLDivElement>(null);
  
  const [receipts, setReceipts] = useState<ReceiptData[]>([]);
  const [isReady, setIsReady] = useState(false);
  const [customReference, setCustomReference] = useState('');
  
  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Recibos_${new Date().toISOString().split('T')[0]}`,
    onBeforePrint: async () => { if (printRef.current) await waitReceiptAssets(printRef.current); },
  });

  const generateReceipts = async () => {
    if (!user || accounts.length === 0) return;
    
    try {
      if (mode === 'grouped' && accounts.some(a => a.type !== accounts[0].type || a.supplierId !== accounts[0].supplierId || a.supplierName !== accounts[0].supplierName)) {
        throw new Error('Agrupe apenas lançamentos da mesma pessoa e do mesmo tipo.');
      }
      const { data: paymentRows, error: paymentError } = await supabase.from('payments').select('account_id, payment_method, amount').in('account_id', accounts.map(a => a.id));
      if (paymentError) throw paymentError;
      const paymentDescription = (selected: Account[]) => (paymentRows || []).filter(p => selected.some(a => a.id === p.account_id)).map(p => `${paymentMethodLabels[p.payment_method as keyof typeof paymentMethodLabels] || p.payment_method}: ${formatCurrency(Number(p.amount))}`).join('; ');
      if (mode === 'grouped') {
        const numberData = await generateReceiptNumber();
        if (!numberData) throw new Error('Failed to generate receipt number');
        const first = accounts[0];
        const supplier = first.supplierId ? suppliers.find(s => s.id === first.supplierId) : undefined;
        const total = sumMoney(accounts, a => a.amount);
        const lines = accounts
          .map(a => `${a.code ? a.code + ' ' : ''}${a.description} (venc. ${formatDate(a.dueDate)}) ${formatCurrency(a.amount)}`)
          .join('; ');
        const reference = first.type === 'receivable'
          ? customReference || [...new Set(accounts.map(a => cleanReceiptDescription(a.description)))].join('; ')
          : `${customReference ? customReference + ' — ' : ''}Parcelas: ${lines}`;
        const latest = accounts.reduce<Date | undefined>((acc, a) => {
          const d = a.paidAt ? new Date(a.paidAt) : undefined;
          return d && (!acc || d > acc) ? d : acc;
        }, undefined) || new Date();
        const receipt: ReceiptData = {
          receiptNumber: numberData.receiptNumber,
          receiverName: first.supplierName || 'Não informado',
          receiverDocument: supplier?.document || '',
          amount: total,
          reference,
          issueDate: latest,
          accountType: first.type,
          companyName: settings?.company_name || '',
          companyDocument: settings?.company_document || '',
          ...receiptPix(first.type, total, numberData.receiptNumber, supplier, settings),
          items: receiptItems(accounts),
          bankDetails: first.type === 'payable' ? [supplier?.bankName, supplier?.bankAgency && `Ag. ${supplier.bankAgency}`, supplier?.bankAccount && `Conta ${supplier.bankAccount}`].filter(Boolean).join(' • ') : '',
          paymentDescription: paymentDescription(accounts),
        };
        const { error } = await supabase.from('receipts').insert({
          user_id: user.id,
          account_id: first.id,
          receipt_number: receipt.receiptNumber,
          year_month: numberData.yearMonth,
          sequence_number: numberData.sequenceNumber,
          receiver_name: receipt.receiverName,
          receiver_document: receipt.receiverDocument,
          amount: total,
          amount_written: '',
          reference,
          issue_date: latest.toISOString(),
        });
        if (error) throw error;
        setReceipts([receipt]);
        setIsReady(true);
        toast({ title: 'Recibo agrupado gerado!', description: `${accounts.length} parcela(s) — ${formatCurrency(total)}` });
        return;
      }
      const receiptNumbers = await generateMultipleReceiptNumbers(accounts.length);
      
      if (receiptNumbers.length !== accounts.length) {
        throw new Error('Failed to generate all receipt numbers');
      }
      
      const generatedReceipts: ReceiptData[] = accounts.map((account, index) => {
        // Find the supplier to get their document (CPF/CNPJ)
        const supplier = account.supplierId 
          ? suppliers.find(s => s.id === account.supplierId) 
          : undefined;
        
        return {
          receiptNumber: receiptNumbers[index].receiptNumber,
          receiverName: account.supplierName || 'Não informado',
          receiverDocument: supplier?.document || '',
          amount: account.amount,
          reference: customReference || (account.type === 'receivable' ? cleanReceiptDescription(account.description) : account.description),
          issueDate: account.paidAt ? new Date(account.paidAt) : new Date(),
          accountType: account.type,
          companyName: settings?.company_name || '',
          companyDocument: settings?.company_document || '',
          ...receiptPix(account.type, account.amount, receiptNumbers[index].receiptNumber, supplier, settings),
          items: receiptItems([account]),
          bankDetails: account.type === 'payable' ? [supplier?.bankName, supplier?.bankAgency && `Ag. ${supplier.bankAgency}`, supplier?.bankAccount && `Conta ${supplier.bankAccount}`].filter(Boolean).join(' • ') : '',
          paymentDescription: paymentDescription([account]),
        };
      });
      
      // Save receipts to database
      for (let i = 0; i < generatedReceipts.length; i++) {
        const receipt = generatedReceipts[i];
        const numberData = receiptNumbers[i];
        
        const { error } = await supabase.from('receipts').insert({
          user_id: user.id,
          account_id: accounts[i].id,
          receipt_number: receipt.receiptNumber,
          year_month: numberData.yearMonth,
          sequence_number: numberData.sequenceNumber,
          receiver_name: receipt.receiverName,
          receiver_document: receipt.receiverDocument,
          amount: receipt.amount,
          amount_written: '',
          reference: receipt.reference,
          issue_date: receipt.issueDate.toISOString()
        });
        if (error) throw error;
      }
      
      setReceipts(generatedReceipts);
      setIsReady(true);
      
      toast({
        title: 'Recibos gerados!',
        description: `${generatedReceipts.length} recibo(s) pronto(s) para impressão.`
      });
    } catch (error) {
      console.error('Error generating receipts:', error);
      toast({
        title: 'Erro ao gerar recibos',
         description: error instanceof Error ? error.message : 'Ocorreu um erro ao gerar os recibos. Tente novamente.',
        variant: 'destructive'
      });
    }
  };

  const handleClose = () => {
    setReceipts([]);
    setIsReady(false);
    setCustomReference('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display">
            {mode === 'grouped' ? 'Recibo Agrupado de Parcelas' : mode === 'batch' ? 'Impressão em Lote de Recibos' : 'Gerar Recibo'}
          </DialogTitle>
          <DialogDescription>
            {mode === 'grouped'
              ? `${accounts.length} parcela(s) somadas em um único recibo — total ${formatCurrency(sumMoney(accounts, a => a.amount))}`
              : mode === 'batch' 
              ? `${accounts.length} conta(s) selecionada(s) para geração de recibos`
              : 'Gere um recibo para esta conta'
            }
          </DialogDescription>
        </DialogHeader>
        
        {!isReady ? (
          <div className="space-y-4">
            {/* Account Summary */}
            <div className="bg-muted/50 rounded-lg p-4">
              <h4 className="font-medium mb-2">Contas selecionadas:</h4>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {accounts.map((account) => (
                  <div key={account.id} className="flex justify-between text-sm">
                    <span>{mode === 'grouped' ? `${account.code ? account.code + ' — ' : ''}${account.description}` : (account.supplierName || account.description)}</span>
                    <span className="font-medium">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(account.amount)}
                    </span>
                  </div>
                ))}
              </div>
              {mode === 'grouped' && (
                <div className="flex justify-between text-sm font-semibold border-t border-border mt-2 pt-2">
                  <span>Total do recibo</span>
                  <span>{formatCurrency(sumMoney(accounts, a => a.amount))}</span>
                </div>
              )}
            </div>
            
            {/* Custom Reference */}
            <div className="space-y-2">
              <Label htmlFor="reference">Referência (opcional)</Label>
              <Textarea
                id="reference"
                value={customReference}
                onChange={(e) => setCustomReference(e.target.value)}
                placeholder="Deixe em branco para usar a descrição de cada conta"
                rows={2}
              />
            </div>
            
            <div className="flex justify-end gap-3 pt-4">
              <SavedReceiptActions type={accounts[0]?.type || 'receivable'} />
              <Button variant="outline" onClick={handleClose}>
                Cancelar
              </Button>
              <Button 
                onClick={generateReceipts} 
                disabled={isGenerating}
                className="gap-2"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Gerando...
                  </>
                ) : (
                  <>
                    <Printer className="w-4 h-4" />
                    {mode === 'grouped' ? 'Gerar Recibo Agrupado' : 'Gerar Recibos'}
                  </>
                )}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Preview */}
            <div className="border rounded-lg overflow-auto max-h-[50vh] bg-muted">
              <PrintableReceipt ref={printRef} receipts={receipts} settings={settings} />
            </div>
            
            <div className="flex flex-wrap justify-end gap-3 pt-4">
              <Button variant="outline" onClick={handleClose}>
                Fechar
              </Button>
              <ReceiptExportActions printRef={printRef} receipts={receipts} settings={settings} onPrint={() => handlePrint()} />
              <SavedReceiptActions key={receipts.map(r => r.receiptNumber).join('-')} type={accounts[0]?.type || 'receivable'} receipts={receipts} settings={settings} accountIds={accounts.map(a => a.id)} />
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
