export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value || 0);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('pt-BR').format(value || 0);
}

export function formatDateBR(isoDate: string | null | undefined): string {
  if (!isoDate) return '-';
  const dateOnly = isoDate.includes('T') ? isoDate.split('T')[0] : isoDate;
  const parts = dateOnly.split('-');
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  return `${day}/${month}/${year}`;
}

export function formatDateTimeBR(isoDateTime: string | null | undefined): string {
  if (!isoDateTime) return '-';
  if (!isoDateTime.includes('T')) {
    return formatDateBR(isoDateTime);
  }
  const parsed = new Date(isoDateTime);
  if (Number.isNaN(parsed.getTime())) {
    return formatDateBR(isoDateTime);
  }
  const datePart = parsed.toLocaleDateString('pt-BR');
  const timePart = parsed.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return `${datePart} às ${timePart}`;
}

export function formatCurrencyCompact(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(value || 0);
}

/** Converte uma data local em `YYYY-MM-DD` sem sofrer deslocamento de fuso. */
export function formatDateToISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Interpreta `YYYY-MM-DD` como data local (meia-noite) e valida datas inexistentes. */
export function parseISODate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  const isRealDate =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;

  return isRealDate ? date : null;
}

export function isValidISODate(value: string | null | undefined): boolean {
  return parseISODate(value) !== null;
}

export function formatSizes(
  sizes: ReadonlyArray<{ tamanho: string; quantidade: number }>
): string {
  if (!sizes || sizes.length === 0) return 'Sem grade';
  // Um tamanho por linha, sem bullet; `tamanho - quantidade`.
  return sizes.map((size) => `${size.tamanho} - ${size.quantidade}`).join('\n');
}

export function getTodayISO(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60 * 1000);
  return local.toISOString().split('T')[0];
}

export function getMonthShortLabel(monthIndex: number): string {
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  return months[monthIndex] || '';
}

export function getMonthFullName(monthNumber: number): string {
  const months = [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro'
  ];
  return months[monthNumber - 1] || '';
}
