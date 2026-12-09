import { AchievementResults, MoneyMovement } from './types.js';

/**
 * Verifica a conquista "Primeiro Passo"
 *
 * Obtida quando há pelo menos um depósito
 *
 */
export function hasFirstStep(movements: MoneyMovement[]): boolean {
  // retorna true assim que encontra um depósito
  return movements.some((movement) => movement.tipo === 'deposito');
}

/**
 * Converte uma data para o timestamp da segunda-feira da sua semana
 *
 * Considera semanas de segunda-feira a domingo
 */
function getWeekStartTimestamp(dateValue: string): number {
  const date = new Date(`${dateValue}T00:00:00.000Z`);

  const dayOfWeek = date.getUTCDay();

  // Calcula quantos dias precisamos voltar até à segunda-feira daquela semana
  const daysSinceMonday = (dayOfWeek + 6) % 7;

  // Ajusta a data para a segunda-feira correspondente
  date.setUTCDate(date.getUTCDate() - daysSinceMonday);

  // Retorna um número que representa o início da semana
  return date.getTime();
}

/**
 * Verifica a conquista "Constância"
 *
 * O estudante precisa ter pelo menos um depósito
 * em três semanas consecutivas
 *
 */
export function hasConsistency(movements: MoneyMovement[]): boolean {
  // O Set armazena as semanas sem repetir valores
  const depositWeeks = new Set<number>();

  // Percorre todas as movimentações
  for (const movement of movements) {
    // Somente depósitos contam para a conquista
    if (movement.tipo !== 'deposito') {
      continue;
    }

    // Identificamos a segunda-feira da semana do depósito
    const weekStart = getWeekStartTimestamp(movement.data);

    // Registra o início da semana
    depositWeeks.add(weekStart);
  }

  // Ordenamos as semanas cronologicamente
  const orderedWeeks = Array.from(depositWeeks).sort((first, second) => first - second);

  // Pelo menos três semanas diferentes para contar a conquista
  if (orderedWeeks.length < 3) {
    return false;
  }

  // Uma semana consecutiva possui exatamente sete dias.
  const millisecondsPerWeek = 7 * 24 * 60 * 60 * 1000;

  // Contando a primeira semana
  let consecutiveWeeks = 1;

  for (let index = 1; index < orderedWeeks.length; index++) {
    const currentWeek = orderedWeeks[index];
    const previousWeek = orderedWeeks[index - 1];

    if (
      currentWeek !== undefined &&
      previousWeek !== undefined &&
      currentWeek - previousWeek === millisecondsPerWeek
    ) {
      consecutiveWeeks++;
    } else {
      // Uma semana ausente reinicia a sequência
      consecutiveWeeks = 1;
    }

    // Três ou mais semanas consecutivas garantem a conquista, parabéns
    if (consecutiveWeeks >= 3) {
      return true;
    }
  }

  // Retorna falso se nenhuma sequência de três semanas foi encontrada
  return false;
}

/**
 * Verifica a conquista "Meio caminho"
 *
 * É preciso possuir um saldo poupado igual ou superior a 50%
 * do valor da sua meta
 *
 * Se não existir meta não é possível receber a conquista
 */
export function hasReachedHalfway(balance: number, goalAmount: number | null): boolean {
  // Sem uma meta cadastrada retorna falso
  if (goalAmount === null) {
    return false;
  }

  // Verifica se o saldo e a meta possuem valores válidos
  if (!Number.isFinite(balance)) {
    throw new Error('O saldo deve ser um número finito');
  }

  if (!Number.isFinite(goalAmount) || goalAmount <= 0) {
    throw new Error('O valor da meta deve ser um número positivo e finito.');
  }

  // Converte os valores para centavos inteiros.
  const balanceInCents = Math.round(balance * 100);
  const goalInCents = Math.round(goalAmount * 100);

  // Verifica se o saldo representa pelo menos metade da meta
  return balanceInCents * 2 >= goalInCents;
}

/**
 * Reúne os resultados das três conquistas
 *
 * Retorna um único objeto com todas as informações do estudante
 */
export function evaluateAchievements(
  movements: MoneyMovement[],
  balance: number,
  goalAmount: number | null,
): AchievementResults {
  return {
    firstStep: hasFirstStep(movements),
    consistency: hasConsistency(movements),
    halfway: hasReachedHalfway(balance, goalAmount),
  };
}
