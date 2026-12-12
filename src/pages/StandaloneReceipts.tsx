import { useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { format } from 'date-fns';
import { ArrowDownLeft, ArrowUpRight, ChevronLeft, ChevronRight, Eye, FileText, Loader2, Plus, Save, Search, Trash2, X } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CurrencyInput } from '@/components/ui/currency-input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { SupplierSelect } from '@/components/suppliers/SupplierSelect';
import { EntryEntityCard } from '@/components/accounts/EntryEntityCard';
import { PrintableReceipt, ReceiptData } from '@/components/receipts/PrintableReceipt';
import { ReceiptExportActions, waitReceiptAssets } from '@/components/receipts/ReceiptExportActions';
import { useSuppliers } from '@/hooks/useSupabaseData';
import { ReceiptSettings, useReceiptSettings } from '@/hooks/useReceiptSettings';
import { useSaveStandaloneReceipt, useStandaloneReceipts } from '@/hooks/useStandaloneReceipts';
import { restoreStandaloneReceipt } from '@/lib/standaloneReceipt';
import { formatCurrency, formatDate } from '@/lib/format';
import { Payment, paymentMethodLabels } from '@/types/financial';
import { toast } from '@/hooks/use-toast';
import { useDeleteReceipt } from '@/hooks/useSavedAccountReceipts';

export default function StandaloneReceipts() {
  const [type, setType] = useState<'payable' | 'receivable' | null>(null);
  const [creating, setCreating] = useState(true);
  const [entityId, setEntityId] = useState('');
  const [amount, setAmount] = useState('');
  const [reference, setReference] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [documentNumber, setDocumentNumber] = useState('');
  const [method, setMethod] = useState<Payment['paymentMethod']>('pix');
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [requestId, setRequestId] = useState(() => crypto.randomUUID());
  const [opened, setOpened] = useState<{ id: string; receipt: ReceiptData; settings: ReceiptSettings | null; notes: string } | null>(null);
  const printRef = useRef<HTMLDivElement>(null);
  const { data: entities = [], isLoading: entitiesLoading } = useSuppliers();
  const { settings, isLoading: settingsLoading } = useReceiptSettings();
  const history = useStandaloneReceipts(search, filter, page);
  const save = useSaveStandaloneReceipt();
  const remove = useDeleteReceipt('standalone_receipts');
  const entity = entities.find(item => item.id === entityId);
  const print = useReactToPrint({ contentRef: printRef, documentTitle: `Recibo_${opened?.receipt.receiptNumber || ''}`, onBeforePrint: async () => { if (printRef.current) await waitReceiptAssets(printRef.current); } });
  const reset = () => {
    setType(null); setCreating(true); setEntityId(''); setAmount(''); setReference('');
    setDocumentNumber(''); setNotes(''); setMethod('pix'); setDate(format(new Date(), 'yyyy-MM-dd')); setRequestId(crypto.randomUUID());
  };
  const openSaved = (row: NonNullable<typeof history.data>['rows'][number]) => {
    setOpened({ id: row.id, receipt: restoreStandaloneReceipt(row.receipt_data), settings: row.settings_snapshot as unknown as ReceiptSettings | null, notes: row.notes });
  };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!type || !entity || save.isPending) return;
    try {
      const row = await save.mutateAsync({ input: { id: requestId, type, entity, amount: Number(amount), reference, issueDate: date, documentNumber, paymentMethod: method, notes }, settings });
      openSaved(row); setCreating(false); setPage(0);
      toast({ title: 'Recibo avulso salvo', description: row.receipt_number });
    } catch (error) { toast({ title: 'Não foi possível salvar', description: error instanceof Error ? error.message : 'Confira os dados e tente novamente.', variant: 'destructive' }); }
  };
  const deleteOpened = async () => {
    if (!opened || !window.confirm('Excluir este recibo avulso? Esta ação não pode ser desfeita.')) return;
    try { await remove.mutateAsync(opened.id); setOpened(null); setPage(0); toast({ title: 'Recibo excluído' }); }
    catch (error) { toast({ title: 'Não foi possível excluir', description: error instanceof Error ? error.message : 'Tente novamente.', variant: 'destructive' }); }
  };
  return <MainLayout>
    <div className="mx-auto max-w-6xl space-y-5">
      <header className="sticky top-14 md:top-16 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background py-3">
        <div className="flex items-center gap-3"><FileText className="h-6 w-6 text-primary" /><h1 className="font-display text-xl font-semibold">Recibos Avulsos</h1></div>
        {!creating && <Button onClick={reset} className="gap-2"><Plus className="h-4 w-4" />Novo recibo</Button>}
      </header>
      {creating && <section className="space-y-4 border-b border-border pb-5">
        <div className="flex items-center justify-between gap-2"><h2 className="text-base font-semibold">Você está pagando ou recebendo?</h2><Button variant="ghost" size="icon" aria-label="Fechar novo recibo" onClick={() => setCreating(false)} disabled={save.isPending}><X className="h-4 w-4" /></Button></div>
        <div className="grid grid-cols-2 gap-3">
          <Button variant={type === 'payable' ? 'default' : 'outline'} className="h-12 gap-2" aria-pressed={type === 'payable'} disabled={save.isPending} onClick={() => { setType('payable'); setEntityId(''); }}><ArrowUpRight className="h-5 w-5" />Estou pagando</Button>
          <Button variant={type === 'receivable' ? 'default' : 'outline'} className="h-12 gap-2" aria-pressed={type === 'receivable'} disabled={save.isPending} onClick={() => { setType('receivable'); setEntityId(''); }}><ArrowDownLeft className="h-5 w-5" />Estou recebendo</Button>
        </div>
        {type && <form onSubmit={submit} className="space-y-3">
          <fieldset disabled={save.isPending} className="grid min-w-0 gap-3 md:grid-cols-2">
            <div className="min-w-0 space-y-2"><Label>{type === 'payable' ? 'Fornecedor' : 'Cliente'} *</Label><SupplierSelect value={entityId} onValueChange={setEntityId} type={type === 'payable' ? 'supplier' : 'receiver'} placeholder={type === 'payable' ? 'Buscar fornecedor' : 'Buscar cliente'} />
              {entity && <><EntryEntityCard entity={entity} label={type === 'payable' ? 'Fornecedor' : 'Cliente'} /><dl className="grid grid-cols-2 gap-2 text-xs text-muted-foreground"><div><dt>Banco / Agência / Conta</dt><dd className="break-words text-foreground">{[entity.bankName, entity.bankAgency, entity.bankAccount].filter(Boolean).join(' / ') || 'Não informado'}</dd></div><div><dt>Chave Pix</dt><dd className="break-all text-foreground">{entity.pixKey || 'Não informada'}</dd></div></dl></>}
            </div>
            <div className="grid grid-cols-2 content-start gap-3">
              <div className="space-y-1"><Label htmlFor="av-amount">Valor *</Label><CurrencyInput id="av-amount" required value={amount} onValueChange={setAmount} /></div>
              <div className="space-y-1"><Label htmlFor="av-date">Data *</Label><Input id="av-date" type="date" required value={date} onChange={e => setDate(e.target.value)} /></div>
              <div className="space-y-1"><Label htmlFor="av-document">Nº do documento</Label><Input id="av-document" value={documentNumber} maxLength={100} onChange={e => setDocumentNumber(e.target.value)} /></div>
              <div className="space-y-1"><Label htmlFor="av-method">Forma de quitação</Label><Select value={method} onValueChange={value => setMethod(value as Payment['paymentMethod'])}><SelectTrigger id="av-method"><SelectValue /></SelectTrigger><SelectContent>{Object.entries(paymentMethodLabels).map(([key, label]) => <SelectItem key={key} value={key}>{label}</SelectItem>)}</SelectContent></Select></div>
              <div className="col-span-2 space-y-1"><Label htmlFor="av-reference">Referente à / Descrição *</Label><Textarea id="av-reference" required maxLength={2000} rows={2} value={reference} onChange={e => setReference(e.target.value)} /></div>
              <div className="col-span-2 space-y-1"><Label htmlFor="av-notes">Observações</Label><Textarea id="av-notes" maxLength={2000} rows={2} value={notes} onChange={e => setNotes(e.target.value)} /></div>
            </div>
          </fieldset>
          <div className="flex justify-end"><Button type="submit" disabled={!entity || !amount || Number(amount) <= 0 || !reference.trim() || !date || entitiesLoading || settingsLoading || save.isPending} className="gap-2">{save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Salvar e visualizar</Button></div>
        </form>}
      </section>}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold">Recibos emitidos <span className="ml-2 text-sm text-muted-foreground">{history.data?.count || 0}</span></h2><div className="flex w-full gap-2 sm:w-auto"><div className="relative min-w-0 flex-1"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input aria-label="Buscar por cliente ou fornecedor" placeholder="Cliente ou fornecedor" className="pl-9" value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} /></div><Select value={filter} onValueChange={value => { setFilter(value); setPage(0); }}><SelectTrigger className="w-36" aria-label="Filtrar operação"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Todas</SelectItem><SelectItem value="payable">Pagamentos</SelectItem><SelectItem value="receivable">Recebimentos</SelectItem></SelectContent></Select></div></div>
        {history.isLoading ? <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div> : history.isError ? <div className="space-y-2 py-5 text-destructive"><p>Não foi possível carregar os recibos.</p><Button variant="outline" onClick={() => history.refetch()}>Tentar novamente</Button></div> : <>
          <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b border-border text-xs text-muted-foreground"><tr><th className="py-2 pr-3">Número / Data</th><th className="pr-3">Cliente / Fornecedor</th><th className="pr-3">Operação</th><th className="text-right">Valor</th><th className="w-12"><span className="sr-only">Visualizar</span></th></tr></thead><tbody>{history.data?.rows.map(row => <tr key={row.id} className="border-b border-border hover:bg-muted/40"><td className="py-3 pr-3 whitespace-nowrap"><b className="text-xs">{row.receipt_number}</b><div className="text-xs text-muted-foreground">{formatDate(new Date(`${row.issue_date}T12:00:00`))}</div></td><td className="min-w-32 pr-3"><span>{row.receiver_name}</span><div className="max-w-64 truncate text-xs text-muted-foreground">{row.reference}</div></td><td className="pr-3 text-xs">{row.account_type === 'payable' ? 'Pagamento' : 'Recebimento'}</td><td className="whitespace-nowrap text-right font-medium">{formatCurrency(Number(row.amount))}</td><td className="pl-2"><Button variant="ghost" size="icon" title="Visualizar recibo" aria-label={`Visualizar recibo ${row.receipt_number}`} onClick={() => openSaved(row)}><Eye className="h-4 w-4" /></Button></td></tr>)}</tbody></table></div>
          {!history.data?.rows.length && <p className="py-6 text-center text-sm text-muted-foreground">Nenhum recibo encontrado.</p>}
          <div className="flex items-center justify-end gap-2 text-xs text-muted-foreground"><span>Página {page + 1} de {Math.max(1, Math.ceil((history.data?.count || 0) / 20))}</span><Button variant="outline" size="icon" aria-label="Página anterior" disabled={page === 0} onClick={() => setPage(page - 1)}><ChevronLeft className="h-4 w-4" /></Button><Button variant="outline" size="icon" aria-label="Próxima página" disabled={(page + 1) * 20 >= (history.data?.count || 0)} onClick={() => setPage(page + 1)}><ChevronRight className="h-4 w-4" /></Button></div>
        </>}
      </section>
    </div>
    <Dialog open={!!opened} onOpenChange={value => { if (!value) setOpened(null); }}><DialogContent className="flex h-[92vh] w-[96vw] max-w-[1000px] flex-col overflow-hidden"><DialogHeader><DialogTitle>Recibo avulso {opened?.receipt.receiptNumber}</DialogTitle><DialogDescription>{opened?.receipt.accountType === 'payable' ? 'Pagamento' : 'Recebimento'} · {opened?.receipt.receiverName}</DialogDescription></DialogHeader>{opened && <><div className="min-h-0 flex-1 overflow-auto border border-border bg-muted"><PrintableReceipt ref={printRef} receipts={[opened.receipt]} settings={opened.settings} /></div>{opened.notes && <p className="max-h-16 shrink-0 overflow-auto whitespace-pre-wrap text-xs text-muted-foreground">Observações: {opened.notes}</p>}<div className="flex shrink-0 flex-wrap justify-end gap-2"><Button variant="destructive" disabled={remove.isPending} onClick={deleteOpened} className="gap-2"><Trash2 className="h-4 w-4" />Excluir recibo</Button><ReceiptExportActions printRef={printRef} receipts={[opened.receipt]} settings={opened.settings} onPrint={() => print()} /></div></>}</DialogContent></Dialog>
  </MainLayout>;
}