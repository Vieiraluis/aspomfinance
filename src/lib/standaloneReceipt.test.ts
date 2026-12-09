import { describe, it, expect } from 'vitest';
import { buildStandaloneReceipt, restoreStandaloneReceipt, StandaloneReceiptInput } from './standaloneReceipt';

const input: StandaloneReceiptInput = {
  id: '12345678-1234-1234-1234-123456789012', type: 'payable',
  entity: { id: 'entity', name: 'Fornecedor', type: 'supplier', document: '', email: '', phone: '', createdAt: new Date(), pixKey: 'supplier@example.com', pixKeyType: 'email' },
  amount: 150.25, reference: 'Serviço avulso', issueDate: '2026-12-09', documentNumber: 'DOC-01', paymentMethod: 'pix', notes: '',
};
describe('recibos avulsos', () => {
  it('pagamento vincula fornecedor e usa seu Pix com o valor lançado', () => {
    const receipt = buildStandaloneReceipt(input);
    expect(receipt.pixKey).toBe('supplier@example.com');
    expect(receipt.pixPayload).toContain('5406150.25');
    expect(receipt.items?.[0].documentNumber).toBe('DOC-01');
  });
  it('recebimento vincula cliente e usa Pix da empresa, nunca do cliente', () => {
    const receipt = buildStandaloneReceipt({ ...input, type: 'receivable', entity: { ...input.entity, type: 'client' } }, { company_name: 'Empresa', pix_key: 'empresa@example.com', pix_key_type: 'email' } as never);
    expect(receipt.pixKey).toBe('empresa@example.com');
    expect(receipt.pixPayload).not.toContain('supplier@example.com');
  });
  it('não aceita cliente em pagamento nem fornecedor em recebimento', () => {
    expect(() => buildStandaloneReceipt({ ...input, entity: { ...input.entity, type: 'client' } })).toThrow();
    expect(() => buildStandaloneReceipt({ ...input, type: 'receivable' })).toThrow();
  });
  it('reabre cópia completa dos dados e normaliza datas ao meio-dia', () => {
    const receipt = buildStandaloneReceipt(input);
    const saved = JSON.parse(JSON.stringify({ ...receipt, receiptNumber: 'AV-000001/1226' }));
    const reopened = restoreStandaloneReceipt(saved);
    expect(reopened.receiptNumber).toBe('AV-000001/1226');
    expect(reopened.amount).toBe(150.25);
    expect(reopened.issueDate.getHours()).toBe(12);
    expect(reopened.items?.[0].dueDate.getDate()).toBe(9);
    expect(reopened.pixPayload).toBe(receipt.pixPayload);
  });
});