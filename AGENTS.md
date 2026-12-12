# Architecture rules
- Store standalone receipts separately from account settlements with immutable entity, settings and document snapshots and server-generated identifiers, so reopening preserves issued data without creating bank movements or settling accounts.
- Store explicitly saved account receipts as immutable snapshots in `saved_account_receipts` and share `SavedReceiptActions` across account lists, generated receipts and settlements; deleting a document must never reverse a settlement or change bank balances.
- Share `PrintableReceipt` and `ReceiptExportActions` across settlement and receipt generation; derive Pix from the actual recipient and exact receipt net amount, never from payer data or a guessed key, so preview, printing and PDF stay consistent.
- Keep receipt paper dimensions aligned between shared document CSS, print page rules and PDF export; fit content using the largest uniform scale that survives text reflow so all outputs retain one landscape page without clipping or unnecessarily shrinking text.
- Keep boleto paper colors scoped to global document tokens and share `BoletoDocument` between preview, printing and PDF export so the app theme cannot alter payment document contrast.

- Reuse `FinancialActionsMenu` for payable and receivable list commands so both financial workflows stay visually and behaviorally aligned.
- Keep payable and receivable entry presentation in the shared `AccountEntryScreen`, with `EntryEntityCard` displaying registered entity details, so both workflows stay consistent without duplicating data.
- Reuse `SettleInstallmentsDialog` for row and entry settlement, backed by an authenticated atomic RPC with an idempotency key, so split methods, adjustments and bank movements stay consistent and cannot partially commit.
- Preserve the existing paid-row/residual-row model for partial settlement and store principal, interest and discount on payment history, so pending balances and cash-based reports remain compatible.