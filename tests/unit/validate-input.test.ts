import { describe, expect, it } from 'vitest';
import { parseInputData } from '../../src/domain/validate-input.js';

//Dados de exemplo utilizados nos testes
const validInput = {
  metas: [
    {
      estudanteId: 'E01',
      descricao: 'Fone de ouvido',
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
      valor: 30,
    },
  ],
};

/**
 * Agrupa os testes relacionados à função parseInputData.
 *
 * Cada teste verifica um comportamento específico
 */
describe('parseInputData', () => {
  /**
   * Teste 1:
   * Verifica se a função aceita um JSON com estrutura válida.
   */
  it('deve aceitar dados válidos', () => {
    const result = parseInputData(validInput);

    expect(result.metas).toHaveLength(1);
    expect(result.movimentacoes).toHaveLength(1);
    expect(result.metas[0]?.estudanteId).toBe('E01');
  });

  /**
   * Teste 2:
   * Verifica se a função rejeita um tipo de movimentação
   * diferente dos dois valores permitidos.
   *
   * Neste caso, "transferencia" não é um tipo aceito.
   */
  it('deve rejeitar tipos de movimentação desconhecidos', () => {
    const invalidInput = {
      ...validInput,
      movimentacoes: [
        {
          ...validInput.movimentacoes[0],
          tipo: 'transferencia',
        },
      ],
    };

    expect(() => parseInputData(invalidInput)).toThrow('movimentacoes[0].tipo');
  });

  /**
   * Teste 3:
   * Verifica se metas com valor zero são rejeitadas.
   *
   * Uma meta igual a zero não permite calcular corretamente o percentual atingido.
   */
  it('deve rejeitar metas com valor zero', () => {
    const invalidInput = {
      ...validInput,
      metas: [
        {
          ...validInput.metas[0],
          valorMeta: 0,
        },
      ],
    };

    expect(() => parseInputData(invalidInput)).toThrow('metas[0].valorMeta');
  });

  /**
   * Teste 4:
   * Verifica se datas inexistentes são rejeitadas.
   *
   * A data 2026-02-31 possui formato correto,
   * mas fevereiro não possui 31 dias.
   */
  it('deve rejeitar datas inexistentes', () => {
    const invalidInput = {
      ...validInput,
      movimentacoes: [
        {
          ...validInput.movimentacoes[0],
          data: '2026-02-31',
        },
      ],
    };

    expect(() => parseInputData(invalidInput)).toThrow('movimentacoes[0].data');
  });

  /**
   * Teste 5:
   * Verifica se movimentações sem uma meta correspondente
   * são preservadas pela validação.
   *
   * Esse cenário representa o estudante E09 do arquivo original.
   *
   * A decisão é não descartar movimentações válidas
   * somente porque o estudante não possui uma meta cadastrada.
   */
  it('deve preservar movimentações sem meta correspondente', () => {
    const inputWithoutMatchingGoal = {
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
      ],
    };

    const result = parseInputData(inputWithoutMatchingGoal);

    expect(result.metas).toHaveLength(0);
    expect(result.movimentacoes).toHaveLength(1);
    expect(result.movimentacoes[0]?.estudanteId).toBe('E09');
  });
});
