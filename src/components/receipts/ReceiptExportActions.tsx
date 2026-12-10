import { RefObject, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Eye, FileDown, Loader2, Printer } from 'lucide-react';
import { PrintableReceipt, ReceiptData } from './PrintableReceipt';
import { ReceiptSettings } from '@/hooks/useReceiptSettings';
import { toast } from '@/hooks/use-toast';
import { fitReceiptContent, getReceiptPdfPlacement, RECEIPT_PAGE } from '@/lib/receiptLayout';

export async function waitReceiptAssets(root: HTMLElement) {
  await document.fonts.ready;
  for (let i = 0; i < 100 && root.querySelector('[data-pix-ready="false"]'); i++) await new Promise(resolve => setTimeout(resolve, 50));
  if (root.querySelector('[data-pix-ready="false"]')) throw new Error('Aguarde a geração do QR Pix.');
  await Promise.all(Array.from(root.querySelectorAll('img')).map(img => img.decode().catch(() => undefined)));
}

export function ReceiptExportActions({ printRef, receipts, settings, onPrint }: { printRef: RefObject<HTMLDivElement>; receipts: ReceiptData[]; settings?: ReceiptSettings | null; onPrint: () => void }) {
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const printReceipt = async () => {
    try {
      if (printRef.current) await waitReceiptAssets(printRef.current);
      onPrint();
    } catch (error) {
      toast({ title: 'Não foi possível imprimir', description: error instanceof Error ? error.message : 'Tente novamente.', variant: 'destructive' });
    }
  };
  const exportPdf = async () => {
    const root = printRef.current;
    if (!root) return;
    setBusy(true);
    try {
      await waitReceiptAssets(root);
      const [{ default: html2canvas }, { default: JsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')]);
      const pdf = new JsPDF({ format: [210, 140], orientation: 'landscape', unit: 'mm' });
      const sheets = Array.from(root.querySelectorAll<HTMLElement>('.receipt-container'));
      const logo = root.querySelector<HTMLImageElement>('.receipt-default-logo');
      let printLogo = '';
      if (logo?.naturalWidth) {
        const logoCanvas = document.createElement('canvas');
        logoCanvas.width = logo.naturalWidth; logoCanvas.height = logo.naturalHeight;
        const context = logoCanvas.getContext('2d');
        if (context) { context.filter = 'grayscale(1) brightness(4)'; context.drawImage(logo, 0, 0); printLogo = logoCanvas.toDataURL('image/png'); }
      }
      for (let i = 0; i < sheets.length; i++) {
        const canvas = await html2canvas(sheets[i], { scale: 2, useCORS: true, backgroundColor: null,
          onclone: doc => {
            doc.querySelectorAll<HTMLElement>('.receipt-container th, .receipt-container td, .receipt-title-row small, .receipt-field > span').forEach(el => { el.style.lineHeight = '1.8'; });
            if (printLogo) doc.querySelectorAll<HTMLImageElement>('.receipt-default-logo').forEach(img => { img.src = printLogo; img.style.filter = 'none'; });
            doc.querySelectorAll<HTMLElement>('.receipt-container').forEach(sheet => {
              const content = sheet.querySelector<HTMLElement>('.receipt-content');
              if (!content) return;
              let scale = 1;
              sheet.style.setProperty('--receipt-scale', '1');
              for (let attempt = 0; attempt < 8; attempt++) {
                const height = content.getBoundingClientRect().height;
                if (height <= sheet.clientHeight + 0.5) break;
                scale *= sheet.clientHeight / height;
                sheet.style.setProperty('--receipt-scale', String(scale));
              }
            });
          },
        });
        if (i > 0) pdf.addPage();
        const width = Math.min(210, 140 * canvas.width / canvas.height);
        const height = width * canvas.height / canvas.width;
        pdf.addImage(canvas.toDataURL('image/png'), 'PNG', (210 - width) / 2, (140 - height) / 2, width, height);
      }
      pdf.save(`Recibo_${receipts.length === 1 ? receipts[0].receiptNumber : 'lote'}.pdf`);
    } catch (error) {
      toast({ title: 'Não foi possível gerar o PDF', description: error instanceof Error ? error.message : 'Tente novamente.', variant: 'destructive' });
    } finally { setBusy(false); }
  };
  return <>
    <Button variant="outline" onClick={() => setPreview(true)} className="gap-2"><Eye className="h-4 w-4" />Visualizar impressão</Button>
    <Button variant="outline" disabled={busy} onClick={exportPdf} className="gap-2">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}Gerar PDF</Button>
    <Button onClick={printReceipt} className="gap-2"><Printer className="h-4 w-4" />Imprimir recibo</Button>
    <Dialog open={preview} onOpenChange={setPreview}><DialogContent className="max-w-[1000px] w-[96vw] h-[92vh] flex flex-col overflow-hidden"><DialogHeader><DialogTitle>Visualização de impressão</DialogTitle></DialogHeader><div className="overflow-auto flex-1 min-h-0 border border-border"><PrintableReceipt receipts={receipts} settings={settings} /></div><div className="flex flex-wrap shrink-0 justify-end gap-2"><Button variant="outline" onClick={() => setPreview(false)}>Voltar</Button><Button disabled={busy} onClick={exportPdf} className="gap-2"><FileDown className="h-4 w-4" />Gerar PDF</Button><Button onClick={printReceipt} className="gap-2"><Printer className="h-4 w-4" />Imprimir</Button></div></DialogContent></Dialog>
  </>;
}
