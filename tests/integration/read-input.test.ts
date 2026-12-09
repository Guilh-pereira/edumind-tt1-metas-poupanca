import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { readInputData } from '../../src/infrastructure/read-input.js';

/**
 * Localiza o JSON
 *
 * Utilizamos import.meta.url como referência para encontrar o arquivo
 * independentemente de onde o projeto esteja instalado
 */
const inputFilePath = fileURLToPath(new URL('../../data/metas_poupanca.json', import.meta.url));

/**
 * Testes de integração da leitura dos dados
 *
 * Aqui verificamos se a leitura do arquivo e a validação
 * trabalham corretamente em conjunto
 */
describe('readInputData', () => {
  /**
   * Verifica se o arquivo original é lido e validado corretamente.
   */
  it('deve ler e validar o JSON do desafio', async () => {
    // Executa a leitura real do arquivo fornecido.
    const result = await readInputData(inputFilePath);

    // Confirma a quantidade de metas do arquivo original.
    expect(result.metas).toHaveLength(8);

    // Confirma a quantidade de movimentações do arquivo original.
    expect(result.movimentacoes).toHaveLength(25);
  });

  /**
   * Verifica se o programa apresenta um erro compreensível
   * quando o caminho informado não corresponde a um arquivo.
   */
  it('deve informar quando o arquivo não existe', async () => {
    // Criamos um caminho para um arquivo que não existe.
    const missingFilePath = fileURLToPath(
      new URL('../../data/arquivo-inexistente.json', import.meta.url),
    );

    // Esperamos que a leitura falhe com uma mensagem específica.
    await expect(readInputData(missingFilePath)).rejects.toThrow('Não foi possível ler o arquivo');
  });
});
