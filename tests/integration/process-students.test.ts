import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { processStudents } from '../../src/application/process-students.js';
import { readInputData } from '../../src/infrastructure/read-input.js';

/**
 * Localiza o JSON original do desafio.
 *
 * O caminho é calculado a partir da localização deste teste,
 * evitando depender de um caminho absoluto do computador.
 */
const inputFilePath = fileURLToPath(new URL('../../data/metas_poupanca.json', import.meta.url));

/**
 * Procura um estudante pelo identificador.
 *
 * A função lança um erro caso o estudante não exista,
 * evitando que os testes façam verificações em valores undefined.
 */
function findStudent(
  resultados: ReturnType<typeof processStudents>['resultados'],
  estudanteId: string,
) {
  const student = resultados.find((result) => result.estudanteId === estudanteId);

  if (!student) {
    throw new Error(`Estudante ${estudanteId} não encontrado.`);
  }

  return student;
}

/**
 * Testa a integração entre leitura, validação,
 * cálculos, conquistas e processamento individual.
 */
describe('processamento completo dos estudantes', () => {
  it('deve gerar os resultados corretos para o JSON original', async () => {
    // Primeiro lemos e validamos o arquivo original.
    const input = await readInputData(inputFilePath);

    // Depois processamos todos os estudantes.
    const result = processStudents(input);

    // Devem existir nove estudantes entre as duas listas.
    expect(result.resultados).toHaveLength(9);

    // E01: saldo de R$ 115 e 57,5% da meta.
    const e01 = findStudent(result.resultados, 'E01');

    expect(e01.saldoPoupado).toBe(115);
    expect(e01.percentualMeta).toBe(57.5);
    expect(e01.depositosPorCategoria).toEqual({
      mesada: 50,
      trabalho: 25,
      presente: 50,
    });
    expect(e01.conquistas).toEqual({
      primeiroPasso: true,
      constancia: true,
      meioCaminho: true,
    });

    // E02: possui depósitos, mas não alcançou as outras conquistas.
    const e02 = findStudent(result.resultados, 'E02');

    expect(e02.saldoPoupado).toBe(100);
    expect(e02.percentualMeta).toBe(33.33);
    expect(e02.conquistas).toEqual({
      primeiroPasso: true,
      constancia: false,
      meioCaminho: false,
    });

    // E03: possui meta, mas não possui movimentações.
    const e03 = findStudent(result.resultados, 'E03');

    expect(e03.saldoPoupado).toBe(0);
    expect(e03.percentualMeta).toBe(0);
    expect(e03.conquistas).toEqual({
      primeiroPasso: false,
      constancia: false,
      meioCaminho: false,
    });

    // E06: apresenta quatro semanas consecutivas de depósitos.
    const e06 = findStudent(result.resultados, 'E06');

    expect(e06.saldoPoupado).toBe(150);
    expect(e06.percentualMeta).toBe(150);
    expect(e06.conquistas.constancia).toBe(true);

    // E09: possui movimentações, mas não possui uma meta cadastrada.
    const e09 = findStudent(result.resultados, 'E09');

    expect(e09.meta).toBeNull();
    expect(e09.saldoPoupado).toBe(100);
    expect(e09.percentualMeta).toBeNull();
    expect(e09.depositosPorCategoria).toEqual({
      mesada: 100,
    });
  });
});
