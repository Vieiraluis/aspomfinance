import React, { forwardRef, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { formatCurrency, formatDate } from '@/lib/format';
import { numberToWords } from '@/lib/numberToWords';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import QRCode from 'qrcode';
import aspomLogo from '@/assets/aspom-logo.png';
import { ReceiptSettings } from '@/hooks/useReceiptSettings';
import { useSignedUrl } from '@/hooks/useSignedUrl';
import { receiptItems } from '@/lib/receiptPix';
import { fitReceiptContent, RECEIPT_PRINT_CSS } from '@/lib/receiptLayout';

export interface ReceiptData {
  receiptNumber: string;
  receiverName: string;
  receiverDocument?: string;
  amount: number;
  reference: string;
  issueDate: Date;
  accountType?: 'payable' | 'receivable';
  companyName?: string;
  companyDocument?: string;
  pixKey?: string;
  pixPayload?: string;
  pixUnavailable?: string;
  bankDetails?: string;
  paymentDescription?: string;
  items?: ReturnType<typeof receiptItems>;
  interest?: number;
  discount?: number;
}

interface PrintableReceiptProps { receipts: ReceiptData[]; settings?: ReceiptSettings | null }

const SingleReceipt = ({ receipt, settings }: { receipt: ReceiptData; settings?: ReceiptSettings | null }) => {
  const signedLogo = useSignedUrl(settings?.logo_url);
  const [qr, setQr] = useState('');
  const [qrFailed, setQrFailed] = useState(false);
  const sheetRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const viewport = sheetRef.current?.querySelector<HTMLElement>('.receipt-viewport');
    const content = sheetRef.current?.querySelector<HTMLElement>('.receipt-content');
    if (!viewport || !content) return;
    const fit = () => fitReceiptContent(viewport, content);
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(viewport);
    document.fonts.ready.then(fit);
    return () => observer.disconnect();
  }, [receipt, settings, qr, signedLogo]);

  useEffect(() => {
    let active = true;
    setQr(''); setQrFailed(false);
    if (receipt.pixPayload) QRCode.toDataURL(receipt.pixPayload, { margin: 4, width: 480, errorCorrectionLevel: 'M' })
      .then(value => { if (active) setQr(value); })
      .catch(() => { if (active) setQrFailed(true); });
    return () => { active = false; };
  }, [receipt.pixPayload]);

  const isPayable = receipt.accountType === 'payable';
  const company = receipt.companyName || settings?.company_name || 'Empresa';
  const companyDoc = receipt.companyDocument || settings?.company_document || '';
  const payer = isPayable ? company : receipt.receiverName;
  const payerDoc = isPayable ? companyDoc : receipt.receiverDocument;
  const signer = isPayable ? receipt.receiverName : company;
  const signerDoc = isPayable ? receipt.receiverDocument : companyDoc;

  return <article ref={sheetRef} className={`receipt-container ${isPayable ? 'receipt-payment' : 'receipt-income'}`} data-pix-ready={!receipt.pixPayload || !!qr || qrFailed}>
    <div className="receipt-viewport"><div className="receipt-content">
      <header className="receipt-header">
        <div className="receipt-logo"><img className={!signedLogo ? 'receipt-default-logo' : undefined} src={signedLogo || aspomLogo} alt="Logo da empresa" crossOrigin="anonymous" /></div>
        <div className="receipt-company">
          <h1>{company}</h1>
          <div className="receipt-company-details">
            <div className="receipt-company-left"><span><b>ENDEREÇO</b> {settings?.company_address?.replace(/\s*[,•–-]?\s*(CEP\s*:?)?\s*\d{2}\.?\d{3}-?\d{3}\s*$/i, '') || '—'} · CEP 20.751-003</span><span><b>CNPJ/CPF</b> {companyDoc || '—'}</span></div>
            <div className="receipt-company-right"><span><b>TELEFONE</b> {settings?.company_phone || '—'}</span><span><b>E-MAIL</b> {settings?.company_email || '—'}</span></div>
          </div>
        </div>
      </header>
      {settings?.header_text && <p className="receipt-extra">{settings.header_text}</p>}
      <div className="receipt-title-row"><strong className="receipt-highlight">RECIBO</strong><div><small>Nº</small><strong>{receipt.receiptNumber}</strong></div><div className="receipt-highlight"><small>VALOR</small><strong>{formatCurrency(receipt.amount)}</strong></div></div>
      <div className="receipt-body">
        <div className="receipt-field receipt-highlight"><b>Recebi(emos) de:</b><span>{payer}</span></div>
        <div className="receipt-field receipt-highlight"><b>A importância de:</b><span className="receipt-words"><i>({numberToWords(receipt.amount).toLocaleLowerCase('pt-BR')})</i><span className="receipt-stars"> * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *</span></span></div>
        {receipt.items && receipt.items.length > 0 && <section className="receipt-itemization"><h2>DISCRIMINAÇÃO DOS LANÇAMENTOS</h2><div className="receipt-table-frame"><table><thead><tr><th>Código / documento</th><th>Descrição</th><th>Parcela</th><th>Vencimento</th><th>Valor</th></tr></thead><tbody>{receipt.items.map((item, index) => <tr key={index}><td>{item.code || '—'}{item.documentNumber && <small>Doc. {item.documentNumber}</small>}</td><td>{item.description}</td><td>{item.installment || 'À vista'}</td><td>{formatDate(item.dueDate)}</td><td>{formatCurrency(item.amount)}</td></tr>)}</tbody></table></div>
          {(!!receipt.interest || !!receipt.discount) && <div className="receipt-adjustments"><span>Juros: {formatCurrency(receipt.interest || 0)}</span><span>Descontos: {formatCurrency(receipt.discount || 0)}</span><b>Total líquido: {formatCurrency(receipt.amount)}</b></div>}
        </section>}
        <div className="receipt-field receipt-highlight"><b>Referente à:</b><span>{receipt.reference}</span></div>
        <p className="receipt-clarity">e para maior clareza firmo(amos) o presente.</p>
      </div>
      <footer className="receipt-bottom">
        <div className="receipt-bottom-main">
          <h2>DADOS DO {isPayable ? 'PAGAMENTO' : 'RECEBIMENTO'}</h2>
          <div className="receipt-table-frame"><table className="receipt-parties"><thead><tr><th>Parte</th><th>Nome</th><th>CPF/CNPJ</th></tr></thead><tbody><tr><td>Pagador</td><td>{payer}</td><td>{payerDoc || '—'}</td></tr><tr><td>Recebedor</td><td>{signer}</td><td>{signerDoc || '—'}</td></tr>{receipt.paymentDescription && <tr><td>Forma de quitação</td><td colSpan={2}>{receipt.paymentDescription}</td></tr>}{receipt.bankDetails && <tr><td>Dados bancários</td><td colSpan={2}>{receipt.bankDetails}</td></tr>}</tbody></table></div>
          <p className="receipt-date">{settings?.city || 'Rio de Janeiro'}, {format(receipt.issueDate, "d 'de' MMMM 'de' yyyy", { locale: ptBR })}</p>
          <div className="receipt-signature"><small>Assinatura</small><p><b>Nome:</b> {signer}</p><p><b>CPF/CNPJ:</b> {signerDoc || '_______________'}</p></div>
        </div>
        <div className="receipt-pix">{qr ? <><img src={qr} alt="QR Pix do recebedor" /><b>PIX • {formatCurrency(receipt.amount)}</b><small>{receipt.pixKey}</small></> : <p>{qrFailed ? 'Não foi possível gerar o QR Pix.' : receipt.pixUnavailable || 'Gerando QR Pix…'}</p>}</div>
      </footer>
      {settings?.footer_text && <p className="receipt-extra">{settings.footer_text}</p>}
    </div></div>
  </article>;
};

export const PrintableReceipt = forwardRef<HTMLDivElement, PrintableReceiptProps>(({ receipts, settings }, ref) => <div ref={ref} className="print-receipts"><style>{RECEIPT_PRINT_CSS}</style>{receipts.map((receipt, index) => <SingleReceipt key={`${receipt.receiptNumber}-${index}`} receipt={receipt} settings={settings} />)}</div>);
PrintableReceipt.displayName = 'PrintableReceipt';
