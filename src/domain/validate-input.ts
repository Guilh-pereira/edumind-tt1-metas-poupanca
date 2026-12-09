import type { MoneyMovement, MovementType, SavingData, SavingGoal } from './types.js';

// Verifica se recebemos um objeto válido
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Verifica se um campo é um texto válido
function getRequiredString(
  record: Record<string, unknown>,
  field: string,
  context: string,
): string {
  const value = record[field];

  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`${context}.${field} não pode ser uma string vazia`);
  }

  return value;
}

/**
 * Verifica se um campo é um número positivo, finito e
 * se tem até duas casas decimais
 */
function getPositiveNumber(
  record: Record<string, unknown>,
  field: string,
  context: string,
): number {
  const value = record[field];

  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new Error(`${context}.${field} deve ser um número positivo e finito.`);
  }

  if (Math.round(value * 100) / 100 !== value) {
    throw new Error(`${context}.${field} deve possuir no máximo duas casas decimais`);
  }

  return value;
}

// Verifica se uma data existe e está no formato YYYY-MM-DD.
function isValidDate(value: string): boolean {
  // Primeiro verificamos se o texto possui o formato esperado.
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return false;
  }

  // Separamos o texto em três números.
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  // Não aceitamos o ano zero.
  if (year < 1) {
    return false;
  }

  // Verificação de ano bissexto
  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);

  // Quantidade máxima de dias de cada mês.
  const daysInMonth = [31, isLeapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  // Procuramos quantos dias existem no mês informado.
  const maxDays = daysInMonth[month - 1];

  // A data só é válida se o mês e o dia estiverem dentro dos limites.
  return maxDays !== undefined && day >= 1 && day <= maxDays;
}

// Verifica e organiza uma meta
function parseGoal(value: unknown, index: number): SavingGoal {
  const context = `metas[${index}]`;

  // Cada meta precisa ser representada por um objeto
  if (!isRecord(value)) {
    throw new Error(`${context} deve ser um objeto.`);
  }

  // Valida cada propriedade antes de construir o objeto final
  return {
    estudanteId: getRequiredString(value, 'estudanteId', context),
    descricao: getRequiredString(value, 'descricao', context),
    valorMeta: getPositiveNumber(value, 'valorMeta', context),
  };
}

// Verifica e organiza uma movimentação
function parseMovement(value: unknown, index: number): MoneyMovement {
  const context = `movimentacoes[${index}]`;

  // Cada movimentação precisa ser um objeto
  if (!isRecord(value)) {
    throw new Error(`${context} deve ser um objeto`);
  }

  // Verificando se o tipo é uma string
  const tipo = getRequiredString(value, 'tipo', context);

  // Aceitando somente depósitos ou retiradas
  if (tipo !== 'deposito' && tipo !== 'retirada') {
    throw new Error(`${context}.tipo deve ser "deposito" ou "retirada".`);
  }

  const data = getRequiredString(value, 'data', context);

  if (!isValidDate(data)) {
    throw new Error(`${context}.data deve ser uma data válida no formato YYYY-MM-DD.`);
  }

  // O objeto só é construido depois de validar suas propriedades
  return {
    id: getRequiredString(value, 'id', context),
    estudanteId: getRequiredString(value, 'estudanteId', context),
    data,
    tipo: tipo as MovementType,
    categoria: getRequiredString(value, 'categoria', context),
    valor: getPositiveNumber(value, 'valor', context),
  };
}

// Coordena a validação do JSON completo
export function parseInputData(value: unknown): SavingData {
  if (!isRecord(value)) {
    throw new Error('O conteúdo do JSON deve ser um objeto.');
  }

  // Extraímos as duas propriedades principais do arquivo
  const rawGoals = value['metas'];
  const rawMovements = value['movimentacoes'];

  // Verifica se ambas são arrays
  if (!Array.isArray(rawGoals)) {
    throw new Error('A propriedade metas deve ser um array.');
  }

  if (!Array.isArray(rawMovements)) {
    throw new Error('A propriedade movimentacoes deve ser um array.');
  }

  // Valida cada registro individualmente e montamos o resultado final
  return {
    metas: rawGoals.map((goal: unknown, index: number) => parseGoal(goal, index)),
    movimentacoes: rawMovements.map((movement: unknown, index: number) =>
      parseMovement(movement, index),
    ),
  };
}
