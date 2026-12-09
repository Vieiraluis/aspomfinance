import { ReceiptData } from '@/components/receipts/PrintableReceipt';
import { ReceiptSettings } from '@/hooks/useReceiptSettings';
import { Supplier, Payment, paymentMethodLabels } from '@/types/financial';
import { receiptPix } from '@/lib/receiptPix';
import { roundMoney } from '@/lib/money';

export interface StandaloneReceiptInput {
  id: string;
  type: 'payable' | 'receivable';
  entity: Supplier;
  amount: number;
  reference: string;
  issueDate: string;
  documentNumber: string;
  paymentMethod: Payment['paymentMethod'];
  notes: string;
}

export function buildStandaloneReceipt(input: StandaloneReceiptInput, settings?: ReceiptSettings | null): ReceiptData {
  if (input.entity.type !== (input.type === 'payable' ? 'supplier' : 'client')) throw new Error('Selecione o cadastro correspondente à operação.');
  if (!Number.isFinite(input.amount) || roundMoney(input.amount) <= 0) throw new Error('Informe um valor maior que zero.');
  if (!input.reference.trim()) throw new Error('Informe a referência do recibo.');
  const date = new Date(`${input.issueDate}T12:00:00`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.issueDate) || !Number.isFinite(date.getTime())) throw new Error('Informe uma data válida.');
  const amount = roundMoney(input.amount);
  return {
    receiptNumber: '', receiverName: input.entity.name, receiverDocument: input.entity.document,
    amount, reference: input.reference.trim(), issueDate: date, accountType: input.type,
    companyName: settings?.company_name || '', companyDocument: settings?.company_document || '',
    ...receiptPix(input.type, amount, input.id.replace(/-/g, '').slice(0, 25), input.entity, settings),
    bankDetails: input.type === 'payable'
      ? [input.entity.bankName, input.entity.bankAgency && `Ag. ${input.entity.bankAgency}`, input.entity.bankAccount && `Conta ${input.entity.bankAccount}`].filter(Boolean).join(' • ')
      : '',
    paymentDescription: paymentMethodLabels[input.paymentMethod],
    items: [{ code: '', documentNumber: input.documentNumber, description: input.reference.trim(), installment: '', dueDate: date, amount }],
  };
}

export function restoreStandaloneReceipt(data: unknown): ReceiptData {
  const stored = data as ReceiptData;
  const localDate = (value: unknown) => new Date(`${String(value).slice(0, 10)}T12:00:00`);
  return { ...stored, issueDate: localDate(stored.issueDate), items: stored.items?.map(item => ({ ...item, dueDate: localDate(item.dueDate) })) };
}