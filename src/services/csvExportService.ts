import type { Batch } from '@/types';
import { formatDateBR, formatDateTimeBR } from '@/utils/formatters';

export function exportBatchesToCSV(batches: Batch[]): void {
  const headers = [
    'ID',
    'Identificação do Lote',
    'Status',
    'Data de Recebimento',
    'Início da Produção',
    'Conclusão da Produção',
    'Categoria',
    'PP',
    'P',
    'M',
    'G',
    'GG',
    'XG',
    'EXG',
    'Total de Peças',
    'Valor por Peça (R$)',
    'Valor Total (R$)'
  ];

  const rows = batches.map((b) => [
    b.id,
    `"${b.name.replace(/"/g, '""')}"`,
    b.status === 'COMPLETED' ? 'Concluído' : 'Em andamento',
    formatDateBR(b.receivedDate),
    formatDateTimeBR(b.startedAt),
    b.completedAt ? formatDateTimeBR(b.completedAt) : '-',
    b.category,
    b.sizes.PP,
    b.sizes.P,
    b.sizes.M,
    b.sizes.G,
    b.sizes.GG,
    b.sizes.XG,
    b.sizes.EXG,
    b.totalPieces,
    b.unitPrice.toFixed(2).replace('.', ','),
    b.totalValue.toFixed(2).replace('.', ',')
  ]);

  const csvContent =
    '' + [headers.join(';'), ...rows.map((r) => r.join(';'))].join('');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.setAttribute('download', `historico-lotes-faccao-${today}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
