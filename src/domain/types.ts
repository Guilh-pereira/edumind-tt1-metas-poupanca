/*
Define o formato dos dados que o programa utiliza
*/

//Export permite utilizar esses tipos em outros arquivos
export type MovementType = 'deposito' | 'retirada'; // Criando um tipo que só aceita dois valores

// Representa uma meta de poupança de um estudante
export interface SavingGoal {
  estudanteId: string;
  descricao: string;
  valorMeta: number;
}

// Representa uma movimentação financeira (depósito ou retirada)
export interface MoneyMovement {
  id: string;
  estudanteId: string;
  data: string;
  tipo: MovementType;
  categoria: string;
  valor: number;
}

// Representa a estrutura completa do arquivo metas_poupanca.json
export interface SavingData {
  metas: SavingGoal[]; //array de metas
  movimentacoes: MoneyMovement[]; //array de movimentacoes
}
