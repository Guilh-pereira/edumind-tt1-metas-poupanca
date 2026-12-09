import { readFile } from 'node:fs/promises';

import type { SavingData } from '../domain/types.js';
import { parseInputData } from '../domain/validate-input.js';

/**
 * Lê um arquivo JSON, converte para um objeto Javascript e
 * valida os dados
 */
export async function readInputData(filePath: string): Promise<SavingData> {
  let fileContent: string;

  // Tenta abrir e ler o arquivo
  try {
    fileContent = await readFile(filePath, 'utf-8');
  } catch (error) {
    throw new Error(`Não foi possível ler o arquivo: ${filePath}`, {
      cause: error,
    });
  }

  //Converte o texto JSON em um objeto Javascript
  let parsedData: unknown;
  try {
    parsedData = JSON.parse(fileContent);
  } catch (error) {
    throw new Error(`O arquivo não contém um JSON válido: ${filePath}`, {
      cause: error,
    });
  }

  //Utiliza a validação criada, retornando os dados validos
  return parseInputData(parsedData);
}
