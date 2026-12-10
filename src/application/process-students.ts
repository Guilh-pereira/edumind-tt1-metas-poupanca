import { evaluateAchievements } from '../domain/achievements.js';
import {
  calculateBalance,
  calculateDepositsByCategory,
  calculateGoalPercentage,
} from '../domain/calculations.js';
import { MoneyMovement, ProcessingResult, SavingData, SavingGoal } from '../domain/types.js';

/**
 * Processa os dados de todos os estudantes
 *
 * Relaciona metas e movimentações por estudanteId,
 * executa os cálculos financeiros e avalia as conquistas.
 *
 * O resultado contém todos os estudantes encontrados
 * nas duas listas, inclusive aqueles sem meta ou movimentações.
 */
export function processStudents(data: SavingData): ProcessingResult {
  // Relaciona cada estudante à sua meta
  const goalsByStudent = new Map<string, SavingGoal>();

  // Percorre todas as metas recebidas
  for (const goal of data.metas) {
    if (goalsByStudent.has(goal.estudanteId)) {
      throw new Error(`O estudante ${goal.estudanteId} possui mais de uma meta cadastrada.`);
    }

    // Associa o ID do estudante à sua meta
    goalsByStudent.set(goal.estudanteId, goal);
  }

  // Agrupa as movimentações por estudante
  const movementsByStudent = new Map<string, MoneyMovement[]>();

  // Reúne os estudantes encontrados nas duas listas
  const studentIds = new Set<string>();

  // Adiciona os estudantes que possuem metas
  for (const goal of data.metas) {
    studentIds.add(goal.estudanteId);
  }

  // Percorre as movimentações
  for (const movement of data.movimentacoes) {
    studentIds.add(movement.estudanteId);

    // Recupera as movimentações já armazenadas para o estudante
    // Se for a primeira, inicia uma lista vazia
    const studentMovements = movementsByStudent.get(movement.estudanteId) ?? [];

    // Adiciona a movimentação à lista correspondente
    studentMovements.push(movement);

    // Atualiza o Map com a lista do estudante
    movementsByStudent.set(movement.estudanteId, studentMovements);
  }

  // Ordena os ID
  const orderedStudentIds = Array.from(studentIds).sort((first, second) =>
    first.localeCompare(second),
  );

  // Processa cada estudante individualmente
  const resultados = orderedStudentIds.map((estudanteId) => {
    // Recupera do estudante
    const goal = goalsByStudent.get(estudanteId) ?? null;

    // Recupera as movimentações
    const movements = movementsByStudent.get(estudanteId) ?? [];

    // Calcula o saldo considerando depósitos e retiradas.
    const balance = calculateBalance(movements);

    // Calcula o total de depósitos para cada categoria.
    const depositsByCategory = calculateDepositsByCategory(movements);

    // Calcula o percentual somente quando existe uma meta.
    const goalPercentage = calculateGoalPercentage(balance, goal?.valorMeta ?? null);

    // Avalia as três conquistas utilizando os dados calculados.
    const achievements = evaluateAchievements(movements, balance, goal?.valorMeta ?? null);

    // Monta o resultado individual no formato definido.
    return {
      estudanteId,

      // Preserva os dados da meta ou indica sua ausência.
      meta: goal
        ? {
            descricao: goal.descricao,
            valorMeta: goal.valorMeta,
          }
        : null,

      saldoPoupado: balance,
      depositosPorCategoria: depositsByCategory,
      percentualMeta: goalPercentage,

      conquistas: {
        primeiroPasso: achievements.firstStep,
        constancia: achievements.consistency,
        meioCaminho: achievements.halfway,
      },
    };
  });

  // Retornamos todos os resultados agrupados
  return { resultados };
}
