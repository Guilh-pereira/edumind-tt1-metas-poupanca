import { describe, expect, it } from 'vitest';

import {
  calculateBalance,
  calculateDepositsByCategory,
  calculateGoalPercentage,
} from '../../src/domain/calculations.js';

import type { MoneyMovement } from '../../src/domain/types.js';

/**
 * Cria movimentações de exemplo para reutilizar nos testes.
 *
 * Os valores padrão representam um depósito de R$ 30,00.
 * Podemos modificar somente os campos necessários em cada cenário.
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
 * Testes relacionados ao cálculo do saldo financeiro.
 */
describe('calculateBalance', () => {
  it('deve calcular depósitos menos retiradas', () => {
    // Arrange: preparamos duas entradas e uma retirada.
    const movements = [
      createMovement({ valor: 30 }),
      createMovement({ id: 'M002', valor: 25 }),
      createMovement({ id: 'M003', tipo: 'retirada', valor: 10 }),
    ];

    // Act: calculamos o saldo.
    const result = calculateBalance(movements);

    // Assert: esperamos um saldo de R$ 45,00.
    expect(result).toBe(45);
  });

  it('deve retornar zero quando não existem movimentações', () => {
    // Uma lista vazia não altera o saldo inicial.
    expect(calculateBalance([])).toBe(0);
  });

  it('deve permitir saldo negativo', () => {
    // Uma retirada maior que os depósitos pode gerar saldo negativo.
    const movements = [createMovement({ tipo: 'retirada', valor: 20 })];

    expect(calculateBalance(movements)).toBe(-20);
  });

  it('deve calcular corretamente valores com centavos', () => {
    // Testamos valores que poderiam causar problemas de precisão.
    const movements = [
      createMovement({ valor: 10.1 }),
      createMovement({ id: 'M002', valor: 20.2 }),
    ];

    expect(calculateBalance(movements)).toBe(30.3);
  });
});

/**
 * Testes relacionados aos depósitos agrupados por categoria.
 */
describe('calculateDepositsByCategory', () => {
  it('deve agrupar depósitos por categoria', () => {
    // Arrange: preparamos depósitos e uma retirada.
    const movements = [
      createMovement({ valor: 10.1 }),
      createMovement({ id: 'M002', valor: 20.2 }),
      createMovement({
        id: 'M003',
        tipo: 'retirada',
        valor: 5,
      }),
      createMovement({
        id: 'M004',
        categoria: 'trabalho',
        valor: 4,
      }),
    ];

    // Act: agrupamos os depósitos.
    const result = calculateDepositsByCategory(movements);

    // Assert: verificamos os totais de cada categoria.
    expect(result).toEqual({
      mesada: 30.3,
      trabalho: 4,
    });
  });

  it('deve retornar um objeto vazio quando não existem depósitos', () => {
    // Nenhuma retirada deve aparecer no agrupamento.
    const movements = [createMovement({ tipo: 'retirada', valor: 10 })];

    expect(calculateDepositsByCategory(movements)).toEqual({});
  });
});

/**
 * Testes relacionados ao percentual da meta.
 */
describe('calculateGoalPercentage', () => {
  it('deve calcular o percentual atingido', () => {
    // R$ 50,00 representa metade de uma meta de R$ 100,00.
    expect(calculateGoalPercentage(50, 100)).toBe(50);
  });

  it('deve permitir percentual superior a 100%', () => {
    // O estudante pode economizar mais do que o valor pretendido.
    expect(calculateGoalPercentage(150, 100)).toBe(150);
  });

  it('deve permitir percentual negativo', () => {
    // Um saldo negativo também deve ser representado.
    expect(calculateGoalPercentage(-20, 100)).toBe(-20);
  });

  it('deve retornar null quando o estudante não possui meta', () => {
    // Representamos a ausência de meta sem inventar um valor.
    expect(calculateGoalPercentage(100, null)).toBeNull();
  });

  it('deve rejeitar uma meta igual a zero', () => {
    // Dividir por zero não produz um percentual válido.
    expect(() => calculateGoalPercentage(50, 0)).toThrow(
      'O valor da meta deve ser um número positivo e finito.',
    );
  });
});
