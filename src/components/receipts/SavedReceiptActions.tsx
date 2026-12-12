import { useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Eye, Save, Trash2, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { PrintableReceipt, ReceiptData } from './PrintableReceipt';
import { ReceiptExportActions, waitReceiptAssets } from './ReceiptExportActions';
import { ReceiptSettings } from '@/hooks/useReceiptSettings';
import { useDeleteReceipt, useSaveAccountReceipts, useSavedAccountReceipts } from '@/hooks/useSavedAccountReceipts';
import { restoreStandaloneReceipt } from '@/lib/standaloneReceipt';
import { formatCurrency, formatDate } from '@/lib/format';
import { toast } from '@/hooks/use-toast';

export function SavedReceiptActions({ type, receipts = [], settings, accountIds = [] }: { type: 'payable' | 'receivable'; receipts?: ReceiptData[]; settings?: ReceiptSettings | null; accountIds?: string[] }) {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [saved, setSaved] = useState(false);
  const [selected, setSelected] = useState<{ id: string; receipt: ReceiptData; settings: ReceiptSettings | null } | null>(null);
  const history = useSavedAccountReceipts(type, open, page);
  const save = useSaveAccountReceipts();
  const remove = useDeleteReceipt('saved_account_receipts');
  const printRef = useRef<HTMLDivElement>(null);
  const print = useReactToPrint({ contentRef: printRef, documentTitle: `Recibo_${selected?.receipt.receiptNumber || ''}`, onBeforePrint: async () => { if (printRef.current) await waitReceiptAssets(printRef.current); } });
  const reportError = (error: unknown) => toast({ title: 'Não foi possível concluir', description: error instanceof Error ? error.message : 'Tente novamente.', variant: 'destructive' });
  return <>
    {receipts.length > 0 && <Button variant="outline" disabled={save.isPending || saved} className="gap-2" onClick={async () => {
      try { await save.mutateAsync({ receipts, settings, accountIds }); setSaved(true); toast({ title: 'Recibo salvo para consulta posterior' }); } catch (error) { reportError(error); }
    }}>{save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{saved ? 'Recibo salvo' : 'Salvar recibo'}</Button>}
    <Button variant="outline" className="gap-2" onClick={() => setOpen(true)}><Eye className="h-4 w-4" />Recibos salvos</Button>
    <Dialog open={open} onOpenChange={value => { setOpen(value); if (!value) setSelected(null); }}>
      <DialogContent className="flex max-h-[92vh] w-[96vw] max-w-[1000px] flex-col overflow-hidden">
        <DialogHeader><DialogTitle>Recibos salvos · {type === 'payable' ? 'Pagamentos' : 'Recebimentos'}</DialogTitle><DialogDescription>{selected ? selected.receipt.receiptNumber : 'Recibos emitidos e guardados'}</DialogDescription></DialogHeader>
        {selected ? <><div className="min-h-0 flex-1 overflow-auto border border-border bg-muted"><PrintableReceipt ref={printRef} receipts={[selected.receipt]} settings={selected.settings} /></div><div className="flex flex-wrap justify-end gap-2"><Button variant="outline" onClick={() => setSelected(null)}>Voltar</Button><Button variant="destructive" disabled={remove.isPending} className="gap-2" onClick={async () => {
          if (!window.confirm('Excluir este recibo salvo? A baixa e os saldos não serão alterados.')) return;
          try { await remove.mutateAsync(selected.id); setSelected(null); toast({ title: 'Recibo excluído' }); } catch (error) { reportError(error); }
        }}><Trash2 className="h-4 w-4" />Excluir recibo</Button><ReceiptExportActions printRef={printRef} receipts={[selected.receipt]} settings={selected.settings} onPrint={() => print()} /></div></> : <>
          <div className="min-h-0 overflow-auto">{history.isLoading ? <Loader2 className="m-auto h-5 w-5 animate-spin" /> : history.isError ? <Button variant="outline" onClick={() => history.refetch()}>Tentar novamente</Button> : history.data?.rows.length ? history.data.rows.map(row => {
            const receipt = restoreStandaloneReceipt(row.receipt_data);
            return <div key={row.id} className="flex items-center justify-between gap-3 border-b border-border py-3"><div className="min-w-0"><b>{row.receipt_number}</b><p className="break-words text-sm">{receipt.receiverName}</p><small className="text-muted-foreground">{formatDate(receipt.issueDate)} · {formatCurrency(receipt.amount)}</small></div><Button variant="outline" size="icon" aria-label={`Visualizar recibo salvo ${row.receipt_number}`} onClick={() => setSelected({ id: row.id, receipt, settings: row.settings_snapshot as unknown as ReceiptSettings | null })}><Eye className="h-4 w-4" /></Button></div>;
          }) : <p className="py-8 text-center text-muted-foreground">Nenhum recibo salvo.</p>}</div>
          <div className="flex items-center justify-end gap-2"><span className="text-sm">Página {page + 1}</span><Button variant="outline" size="icon" aria-label="Página anterior" disabled={page === 0} onClick={() => setPage(page - 1)}><ChevronLeft className="h-4 w-4" /></Button><Button variant="outline" size="icon" aria-label="Próxima página" disabled={(page + 1) * 20 >= (history.data?.count || 0)} onClick={() => setPage(page + 1)}><ChevronRight className="h-4 w-4" /></Button></div>
        </>}
      </DialogContent>
    </Dialog>
  </>;
}