import { generatePixCode } from '@/lib/pixCode';
import { Account, Supplier } from '@/types/financial';
import { fromCents, sumMoney, toCents } from '@/lib/money';

export interface ReceiptPixSettings {
  pix_key?: string | null;
  pix_key_type?: string | null;
  company_name?: string | null;
  beneficiario_nome?: string | null;
  beneficiario_cidade?: string | null;
  city?: string | null;
}

export function normalizePixKey(key: string, type?: string | null): string | null {
  const trimmed = key.trim();
  if (!trimmed) return null;
  const digits = trimmed.replace(/\D/g, '');
  if (type === 'cpf' || type === 'cnpj') return digits.length === (type === 'cpf' ? 11 : 14) ? digits : null;
  if (type === 'phone' || type === 'celular' || trimmed.startsWith('+')) {
    const full = digits.length === 11 ? `55${digits}` : digits;
    return /^\d{10,15}$/.test(full) ? `+${full}` : null;
  }
  if (type === 'email' || trimmed.includes('@')) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) && trimmed.length <= 77 ? trimmed : null;
  if (type === 'random' || type === 'aleatoria' || /^[a-f\d-]{36}$/i.test(trimmed)) return /^[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12}$/i.test(trimmed) ? trimmed : null;
  return digits.length === 11 || digits.length === 14 ? digits : null;
}

export function receiptPix(type: Account['type'], amount: number, number: string, supplier?: Supplier, settings?: ReceiptPixSettings | null) {
  const rawKey = type === 'payable' ? supplier?.pixKey : settings?.pix_key;
  const keyType = type === 'payable' ? supplier?.pixKeyType : settings?.pix_key_type;
  const key = normalizePixKey(rawKey || '', keyType);
  const name = type === 'payable' ? supplier?.name : settings?.beneficiario_nome || settings?.company_name;
  if (!key || !name || !Number.isFinite(amount) || amount <= 0) return { pixKey: rawKey || '', pixPayload: '', pixUnavailable: rawKey ? 'Chave Pix inválida ou dados do beneficiário incompletos.' : 'Chave Pix do recebedor não cadastrada.' };
  const payload = generatePixCode({ pixKey: key, merchantName: name, merchantCity: settings?.beneficiario_cidade || settings?.city || 'Rio de Janeiro', amount, txid: number });
  return { pixKey: key, pixPayload: payload, pixUnavailable: '' };
}

export function receiptItems(accounts: Account[], principal = sumMoney(accounts, a => a.amount)) {
  const total = toCents(sumMoney(accounts, a => a.amount));
  const target = toCents(principal);
  let allocated = 0;
  return accounts.map((account, index) => {
    const cents = index === accounts.length - 1 ? target - allocated : total > 0 ? Math.floor(target * toCents(account.amount) / total) : 0;
    allocated += cents;
    return { code: account.code || '', description: account.description, documentNumber: account.documentNumber || '', installment: account.installmentNumber ? `${account.installmentNumber}/${account.totalInstallments || 1}` : '', dueDate: account.dueDate, amount: fromCents(cents) };
  });
}