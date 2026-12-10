import { resolve } from 'node:path';
import { readInputData } from './infrastructure/read-input.js';
import { processStudents } from './application/process-students.js';

/**
 * Inicia a leitura do JSON e apresenta um resumo dos dados no terminal
 */
async function main(): Promise<void> {
  // Localiza o arquivo JSON dentrocdo projeto
  const inputPath = resolve(process.cwd(), 'data', 'metas_poupanca.json');

  try {
    // Lê o JSON e verifica se os dados são válidos
    const input = await readInputData(inputPath);

    // Executa os cálculos financeiros e avalia as conquistas
    const result = processStudents(input);

    // Gera um JSON formatado
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    // Verifica se o erro possui uma mensagem
    const message = error instanceof Error ? error.message : 'Ocorreu um erro desconhecido';

    // Apresenta os erros separadamente da saída JSON.
    console.error(`Erro durante o processamento: ${message}`);

    process.exitCode = 1;
  }
}

void main();
