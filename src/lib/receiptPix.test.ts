import { describe, expect, it } from 'vitest';
import { receiptItems, receiptPix, normalizePixKey } from './receiptPix';
import { Account, Supplier } from '@/types/financial';
import { sumMoney } from './money';

const supplier: Supplier = { id: 'entity', name: 'Fornecedor Teste', document: '', email: '', phone: '', type: 'supplier', createdAt: new Date(), pixKey: '+5521967092012', pixKeyType: 'phone' };
const settings = { company_name: 'ASPOM', pix_key: 'financeiro@example.com', pix_key_type: 'email', city: 'Rio de Janeiro' };
const account = (amount: number): Account => ({ id: String(amount), description: 'Vale transporte', amount, type: 'payable', status: 'paid', category: 'transport_voucher', dueDate: new Date(2026, 11, 1, 12), createdAt: new Date() });

describe('Pix dos recibos', () => {
  it('pagamento usa a chave do fornecedor e o valor exato do recibo de 310 reais', () => {
    const pix = receiptPix('payable', 310, 'A031226', supplier, settings);
    expect(pix.pixKey).toBe('+5521967092012');
    expect(pix.pixPayload).toContain('5406310.00');
    expect(pix.pixPayload).not.toContain('financeiro@example.com');
  });
  it('recebimento usa a chave da empresa e não a chave do cliente', () => {
    const pix = receiptPix('receivable', 310, 'A031226', supplier, settings);
    expect(pix.pixKey).toBe('financeiro@example.com');
    expect(pix.pixPayload).not.toContain('+5521967092012');
  });
  it('recibo agrupado usa a soma das parcelas em um único Pix', () => {
    const amount = sumMoney([account(100.1), account(209.9)], a => a.amount);
    expect(receiptPix('payable', amount, 'A031226', supplier, settings).pixPayload).toContain('5406310.00');
  });
  it('baixa parcial usa o líquido com juros e descontos, não o total lançado', () => {
    expect(receiptPix('payable', 105, 'A031226', supplier, settings).pixPayload).toContain('5406105.00');
    const items = receiptItems([account(100), account(210)], 100);
    expect(sumMoney(items, i => i.amount)).toBe(100);
    expect(items.map(i => i.amount)).toEqual([32.25, 67.75]);
  });
  it('não inventa chave Pix quando o recebedor não tem chave cadastrada', () => {
    expect(receiptPix('payable', 310, 'A031226', undefined, settings).pixPayload).toBe('');
    expect(normalizePixKey('inválida', 'email')).toBeNull();
    expect(normalizePixKey('(21) 96709-2012', 'phone')).toBe('+5521967092012');
  });
  it('gera CRC16 correto para o payload EMV', () => {
    const payload = receiptPix('payable', 310, 'A031226', supplier, settings).pixPayload;
    let crc = 65535;
    for (const char of payload.slice(0, -4)) {
      crc ^= char.charCodeAt(0) << 8;
      for (let bit = 0; bit < 8; bit++) crc = ((crc << 1) ^ ((crc & 32768) ? 4129 : 0)) & 65535;
    }
    expect(payload.slice(-4)).toBe(crc.toString(16).toUpperCase().padStart(4, '0'));
  });
});