import { describe, expect, it } from 'vitest';

import { processStudents } from '../../src/application/process-students.js';

import type { SavingData } from '../../src/domain/types.js';

/**
 * Testes unitários do processamento individual.
 *
 * Utilizamos dados pequenos e controlados para verificar
 * como o sistema relaciona metas e movimentações.
 */
describe('processStudents', () => {
  it('deve processar estudantes com meta e movimentações', () => {
    // Arrange: criamos dados para dois estudantes.
    const data: SavingData = {
      metas: [
        {
          estudanteId: 'E01',
          descricao: 'Fone de ouvido',
          valorMeta: 100,
        },
        {
          estudanteId: 'E02',
          descricao: 'Mochila',
          valorMeta: 200,
        },
      ],

      movimentacoes: [
        {
          id: 'M001',
          estudanteId: 'E01',
          data: '2026-11-02',
          tipo: 'deposito',
          categoria: 'mesada',
          valor: 60,
        },
        {
          id: 'M002',
          estudanteId: 'E01',
          data: '2026-11-03',
          tipo: 'retirada',
          categoria: 'lanche',
          valor: 10,
        },
      ],
    };

    // Act: processamos os dados.
    const result = processStudents(data);

    // Assert: verificamos se cada estudante foi processado.
    expect(result.resultados).toHaveLength(2);

    // O E01 possui saldo de R$ 50 e meta de R$ 100.
    expect(result.resultados[0]?.saldoPoupado).toBe(50);
    expect(result.resultados[0]?.percentualMeta).toBe(50);

    // O E02 não possui movimentações, portanto seu saldo é zero.
    expect(result.resultados[1]?.saldoPoupado).toBe(0);
  });

  it('deve preservar estudantes com movimentações, mas sem meta', () => {
    // Arrange: criamos dados exclusivos do estudante E09.
    const data: SavingData = {
      metas: [],

      movimentacoes: [
        {
          id: 'M025',
          estudanteId: 'E09',
          data: '2026-11-09',
          tipo: 'deposito',
          categoria: 'mesada',
          valor: 50,
        },
        {
          id: 'M026',
          estudanteId: 'E09',
          data: '2026-11-16',
          tipo: 'deposito',
          categoria: 'mesada',
          valor: 50,
        },
      ],
    };

    // Act: processamos o estudante mesmo sem uma meta.
    const result = processStudents(data);

    const student = result.resultados[0];

    // Assert: verificamos se os dados foram preservados.
    expect(student?.estudanteId).toBe('E09');
    expect(student?.meta).toBeNull();
    expect(student?.saldoPoupado).toBe(100);
    expect(student?.percentualMeta).toBeNull();
    expect(student?.conquistas.meioCaminho).toBe(false);
  });

  it('deve rejeitar mais de uma meta para o mesmo estudante', () => {
    // Arrange: criamos duas metas associadas ao mesmo ID.
    const data: SavingData = {
      metas: [
        {
          estudanteId: 'E01',
          descricao: 'Fone',
          valorMeta: 200,
        },
        {
          estudanteId: 'E01',
          descricao: 'Mochila',
          valorMeta: 300,
        },
      ],
      movimentacoes: [],
    };

    // Assert: não existe uma regra no desafio para agregar essas metas.
    expect(() => processStudents(data)).toThrow(
      'O estudante E01 possui mais de uma meta cadastrada.',
    );
  });
});
