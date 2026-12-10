import { describe, expect, it } from 'vitest';
import { fitReceiptContent, getReceiptPdfPlacement, RECEIPT_CONTENT, RECEIPT_PAGE } from './receiptLayout';

describe('layout dos recibos', () => {
  it('mantém a folha em 210 × 140 mm e margens seguras de 7 mm', () => {
    expect(RECEIPT_PAGE).toEqual({ widthMm: 210, heightMm: 140, marginMm: 7 });
    expect(RECEIPT_PAGE.widthMm).toBeGreaterThan(RECEIPT_PAGE.heightMm);
  });

  it('deixa uma área útil de 196 × 126 mm após descontar as quatro margens', () => {
    expect(RECEIPT_CONTENT).toEqual({ widthMm: 196, heightMm: 126 });
  });

  it('centraliza a imagem do PDF sem alterar sua proporção', () => {
    const placement = getReceiptPdfPlacement(800, 600);
    expect(placement.width / placement.height).toBeCloseTo(800 / 600, 8);
    expect(placement.x).toBeCloseTo((210 - placement.width) / 2, 8);
    expect(placement.y).toBe(0);
    expect(placement.height).toBe(140);
  });

  it('não estica uma imagem em retrato para preencher a largura da folha', () => {
    const placement = getReceiptPdfPlacement(1000, 1400);
    expect(placement.width).toBe(100);
    expect(placement.height).toBe(140);
    expect(placement.x).toBe(55);
  });

  it('reduz o conteúdo com uma única escala quando ele excede a altura útil', () => {
    const properties = new Map<string, string>();
    const content = {
      scrollHeight: 300,
      style: { setProperty: (name: string, value: string) => properties.set(name, value) },
    } as unknown as HTMLElement;
    fitReceiptContent({ clientHeight: 126 } as HTMLElement, content);
    expect(Number(properties.get('--receipt-scale'))).toBeCloseTo(0.42, 8);
  });
});
