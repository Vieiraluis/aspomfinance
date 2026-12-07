import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export const emptyBanking = { pixKey: '', pixKeyType: '', bankName: '', bankAgency: '', bankAccount: '', bankAccountType: '' };
export type BankingData = typeof emptyBanking;

export function BankingFields({ value, onChange, prefix = 'banking' }: { value: BankingData; onChange: (data: BankingData) => void; prefix?: string }) {
  return <fieldset className="space-y-2 border-t border-border pt-3">
    <legend className="text-sm font-semibold px-1">Dados bancários e Pix</legend>
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-1"><Label htmlFor={`${prefix}-pix-type`}>Tipo de chave Pix</Label>
        <Select value={value.pixKeyType || 'none'} onValueChange={v => onChange({ ...value, pixKeyType: v === 'none' ? '' : v })}>
          <SelectTrigger id={`${prefix}-pix-type`}><SelectValue /></SelectTrigger><SelectContent>
            <SelectItem value="none">Não informado</SelectItem>
            {Object.entries({ cpf: 'CPF', cnpj: 'CNPJ', email: 'E-mail', phone: 'Celular', random: 'Aleatória' }).map(([key, label]) => <SelectItem key={key} value={key}>{label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1"><Label htmlFor={`${prefix}-pix`}>Chave Pix</Label><Input id={`${prefix}-pix`} value={value.pixKey} onChange={e => onChange({ ...value, pixKey: e.target.value })} /></div>
      <div className="space-y-1"><Label htmlFor={`${prefix}-bank`}>Banco</Label><Input id={`${prefix}-bank`} value={value.bankName} onChange={e => onChange({ ...value, bankName: e.target.value })} /></div>
      <div className="space-y-1"><Label htmlFor={`${prefix}-agency`}>Agência</Label><Input id={`${prefix}-agency`} value={value.bankAgency} onChange={e => onChange({ ...value, bankAgency: e.target.value })} /></div>
      <div className="space-y-1"><Label htmlFor={`${prefix}-account`}>Conta com dígito</Label><Input id={`${prefix}-account`} value={value.bankAccount} onChange={e => onChange({ ...value, bankAccount: e.target.value })} /></div>
      <div className="space-y-1"><Label htmlFor={`${prefix}-account-type`}>Tipo de conta</Label><Select value={value.bankAccountType || 'none'} onValueChange={v => onChange({ ...value, bankAccountType: v === 'none' ? '' : v })}><SelectTrigger id={`${prefix}-account-type`}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Não informado</SelectItem><SelectItem value="checking">Corrente</SelectItem><SelectItem value="savings">Poupança</SelectItem><SelectItem value="payment">Pagamento</SelectItem></SelectContent></Select></div>
    </div>
  </fieldset>;
}