import { describe, expect, it } from 'vitest';

import {
  evaluateAchievements,
  hasConsistency,
  hasFirstStep,
  hasReachedHalfway,
} from '../../src/domain/achievements.js';

import type { MoneyMovement } from '../../src/domain/types.js';

/**
 * Cria movimentações de exemplo para reutilizar nos testes.
 *
 * Os campos padrão representam um depósito de R$ 30,00.
 * Podemos modificar os campos necessários em cada cenário.
 */
function createMovement(overrides: Partial<MoneyMovement> = {}): MoneyMovement {
  return {
    id: 'M001',
    estudanteId: 'E01',
    data: '2026-11-02',
    tipo: 'deposito',
    categoria: 'mesada',
    valor: 30,
    ...overrides,
  };
}

/**
 * Testes da conquista "Primeiro passo".
 */
describe('hasFirstStep', () => {
  it('deve retornar true quando existe pelo menos um depósito', () => {
    // Preparamos uma movimentação de depósito.
    const movements = [createMovement()];

    // Verificamos se a conquista foi reconhecida.
    expect(hasFirstStep(movements)).toBe(true);
  });

  it('deve retornar false quando não existem movimentações', () => {
    // Uma lista vazia não possui depósitos.
    expect(hasFirstStep([])).toBe(false);
  });

  it('deve retornar false quando existem apenas retiradas', () => {
    // Preparamos movimentações sem nenhum depósito.
    const movements = [
      createMovement({ tipo: 'retirada' }),
      createMovement({ id: 'M002', tipo: 'retirada', valor: 10 }),
    ];

    expect(hasFirstStep(movements)).toBe(false);
  });
});

/**
 * Testes da conquista "Constância".
 */
describe('hasConsistency', () => {
  it('deve retornar true quando existem depósitos em três semanas consecutivas', () => {
    // Cada depósito pertence a uma semana diferente e consecutiva.
    const movements = [
      createMovement({ data: '2026-11-02' }),
      createMovement({ id: 'M002', data: '2026-11-10' }),
      createMovement({ id: 'M003', data: '2026-11-17' }),
    ];

    expect(hasConsistency(movements)).toBe(true);
  });

  it('deve retornar false quando existe uma semana sem depósitos', () => {
    // Temos depósitos na semana de 02/11, 16/11 e 23/11.
    // A semana de 09/11 está ausente.
    const movements = [
      createMovement({ data: '2026-11-02' }),
      createMovement({ id: 'M002', data: '2026-11-18' }),
      createMovement({ id: 'M003', data: '2026-11-26' }),
    ];

    expect(hasConsistency(movements)).toBe(false);
  });

  it('deve considerar vários depósitos na mesma semana como uma semana', () => {
    // Três depósitos de segunda a domingo pertencem à mesma semana.
    const movements = [
      createMovement({ data: '2026-11-02' }),
      createMovement({ id: 'M002', data: '2026-11-04' }),
      createMovement({ id: 'M003', data: '2026-11-08' }),
    ];

    expect(hasConsistency(movements)).toBe(false);
  });

  it('deve identificar corretamente semanas que atravessam o final do ano', () => {
    // A sequência continua normalmente entre dezembro e janeiro.
    const movements = [
      createMovement({ data: '2026-12-21' }),
      createMovement({ id: 'M002', data: '2026-12-28' }),
      createMovement({ id: 'M003', data: '2027-01-04' }),
    ];

    expect(hasConsistency(movements)).toBe(true);
  });
});

/**
 * Testes da conquista "Meio caminho".
 */
describe('hasReachedHalfway', () => {
  it('deve retornar true quando o saldo é exatamente 50% da meta', () => {
    // O limite de 50% também deve garantir a conquista.
    expect(hasReachedHalfway(50, 100)).toBe(true);
  });

  it('deve retornar false quando o saldo está abaixo de 50%', () => {
    // R$ 49,99 ainda não representa metade de uma meta de R$ 100,00.
    expect(hasReachedHalfway(49.99, 100)).toBe(false);
  });

  it('deve retornar true quando o saldo ultrapassa a meta', () => {
    // Ultrapassar 100% também significa ter passado de 50%.
    expect(hasReachedHalfway(150, 100)).toBe(true);
  });

  it('deve retornar false quando o estudante não possui uma meta', () => {
    // Sem uma meta, não existe referência para calcular a conquista.
    expect(hasReachedHalfway(100, null)).toBe(false);
  });

  it('deve retornar false quando o saldo é negativo', () => {
    // Um saldo negativo não alcança metade de uma meta positiva.
    expect(hasReachedHalfway(-20, 100)).toBe(false);
  });
});

/**
 * Teste da função que reúne todas as conquistas.
 */
describe('evaluateAchievements', () => {
  it('deve retornar o resultado das três conquistas', () => {
    // Preparamos três semanas consecutivas de depósitos.
    const movements = [
      createMovement({ data: '2026-11-02' }),
      createMovement({ id: 'M002', data: '2026-11-10' }),
      createMovement({ id: 'M003', data: '2026-11-17' }),
    ];

    // O saldo representa exatamente 50% da meta.
    const result = evaluateAchievements(movements, 50, 100);

    // Esperamos que as três conquistas sejam reconhecidas.
    expect(result).toEqual({
      firstStep: true,
      consistency: true,
      halfway: true,
    });
  });
});
