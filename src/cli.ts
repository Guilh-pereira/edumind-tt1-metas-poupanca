import { resolve } from 'node:path';
import { readInputData } from './infrastructure/read-input.js';

/**
 * Inicia a leitura do JSON e apresenta um resumo dos dados no terminal
 */
async function main(): Promise<void> {
  // Localiza o arquivo JSON dentrocdo projeto
  const inputPath = resolve(process.cwd(), 'data', 'metas_poupanca.json');

  try {
    const data = await readInputData(inputPath);

    // Apresenta a quantidade de registros encontrados
    console.log('Dados carregados e validados com sucesso');
    console.log(`Metas encontradas: ${data.metas.length}`);
    console.log(`Movimentações encontradas: ${data.movimentacoes.length}`);
  } catch (error) {
    // Verifica se o erro possui uma mensagem
    const message = error instanceof Error ? error.message : 'Ocorreu um erro desconhecido';

    console.error(`Erro durante a leitura dos dados: ${message}`);
    process.exitCode = 1;
  }
}

void main();
