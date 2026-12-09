import { MoneyMovement } from './types.js';

/**
 * Converte um valor em reais para centavos inteiros
 *
 */
function toCents(amount: number): number {
  return Math.round(amount * 100);
}

/**
 * Converte centavos inteiros para o valor real
 */
function fromCents(amount: number): number {
  return Number((amount / 100).toFixed(2));
}

/**
 * Calcula o saldo financeiro de um estudante
 * Recebe uma lista de movimentações e calcula o saldo.
 */
export function calculateBalance(movements: MoneyMovement[]): number {
  // Acumula o saldo
  const balanceInCents = movements.reduce((total, movement) => {
    const valueInCents = toCents(movement.valor);

    // Verifica o tipo para somar ou subtrair
    if (movement.tipo === 'deposito') {
      return total + valueInCents;
    }
    return total - valueInCents;
  }, 0);
  // Converte o resultado final para reais
  return fromCents(balanceInCents);
}

/**
 * Calcula o total de depósitos realizados em cada categoria
 *
 */
export function calculateDepositsByCategory(movements: MoneyMovement[]): Record<string, number> {
  // O Map permite associar cada categoria ao seu total em centavos
  const totalsInCents = new Map<string, number>();

  for (const movement of movements) {
    // Retiradas não entram no agrupamento de depósitos
    if (movement.tipo !== 'deposito') {
      continue;
    }

    //Recuperamos o total anterior ou iniciamos em zero
    const currentTotal = totalsInCents.get(movement.categoria) ?? 0;

    // Adicionamos o novo depósito ao total da categoria
    totalsInCents.set(movement.categoria, currentTotal + toCents(movement.valor));
  }

  // Transforma o Map em um objeto comum
  return Object.fromEntries(
    Array.from(totalsInCents, ([category, total]) => [category, fromCents(total)]),
  );
}

/**
 * Calcula o percentual da meta alcançada pelo estudante
 * Quando não existe uma meta cadastrada, retorna null
 *
 */
export function calculateGoalPercentage(balance: number, goalAmount: number | null): number | null {
  // Quando não há meta
  if (goalAmount === null) {
    return null;
  }

  //Vericando se os valores são válidos
  if (!Number.isFinite(balance)) {
    throw new Error('O saldo deve ser um número finito');
  }

  if (!Number.isFinite(goalAmount) || goalAmount <= 0) {
    throw new Error('O valor da meta deve ser um número positivo e finito.');
  }

  const balanceInCents = toCents(balance);
  const goalInCents = toCents(goalAmount);

  if (goalInCents <= 0) {
    throw new Error('O valor da meta deve ser de pelo menos um centavo.');
  }

  // Calcula o percentual arredondando para duas casas decimais
  return Number(((balanceInCents / goalInCents) * 100).toFixed(2));
}
