# EduMind TT-1 — Módulo de Metas de Poupança

## 1. Sobre o projeto

Este projeto foi desenvolvido como solução para o desafio técnico TT-1 do processo seletivo de Bolsistas de Treinamento Técnico (TT) da Fundação de Amparo à Pesquisa do Estado de São Paulo (FAPESP), referente ao Projeto EduMind$.

O objetivo é processar dados financeiros de estudantes a partir de um arquivo JSON, calculando seus saldos poupados, depósitos por categoria, percentuais das metas alcançadas e conquistas obtidas.

A aplicação foi desenvolvida em TypeScript e executada utilizando Node.js.

## 2. Tecnologias utilizadas

- Node.js 26
- TypeScript
- npm
- Vitest
- Prettier

## 3. Pré-requisitos

- Node.js 26 instalado.
- npm instalado.

## 4. Instalação e execução

Clone o repositório:

```bash
git clone <URL_DO_REPOSITORIO>
```

Entre na pasta do projeto:

```bash
cd edumind-tt1-metas-poupanca
```

Instale as dependências:

```bash
npm ci
```

Compile o projeto:

```bash
npm run build
```

Execute a aplicação:

```bash
npm start
```

Os resultados de todos os estudantes serão apresentados no terminal em formato JSON.

### Desenvolvimento

Para executar o projeto durante o desenvolvimento:

```bash
npm run dev
```

## 5. Testes

Para executar os testes automatizados:

```bash
npm test
```

Para verificar os tipos TypeScript:

```bash
npm run typecheck
```

Para compilar o projeto:

```bash
npm run build
```

Para verificar a formatação dos arquivos:

```bash
npm run format:check
```

Os testes contemplam as regras de conquistas, os cálculos financeiros, a validação dos dados e a integração entre leitura, processamento e geração dos resultados.

## 6. Decisões técnicas

### Organização do processamento

O projeto utiliza uma arquitetura modular simples, separando validação, infraestrutura, regras de negócio e processamento dos estudantes.

As funções financeiras e de conquistas são independentes da leitura dos arquivos, facilitando sua reutilização e os testes unitários.

### Tratamento de valores financeiros

Os valores são convertidos para centavos inteiros durante os cálculos, reduzindo problemas de precisão associados a números de ponto flutuante.

Os valores monetários recebidos precisam ser positivos, finitos e possuir no máximo duas casas decimais.

### Relacionamento entre estudantes

O relacionamento entre metas e movimentações é realizado pelo identificador `estudanteId`.

São considerados todos os estudantes encontrados, evitando descartar registros que aparecem somente nas movimentações.

### Casos não previstos no enunciado

- Estudantes sem movimentações: recebem saldo zero, percentual de 0% quando possuem meta e nenhuma conquista.
- Estudantes sem meta: são preservados, com meta e percentual representados por `null`.
- Saldos negativos: são mantidos, pois representam retiradas superiores aos depósitos.
- Percentuais: não são limitados entre 0% e 100%, preservando o resultado matemático real.
- Metas duplicadas para o mesmo estudante: provocam um erro explícito, pois o enunciado não define como agregá-las.

### Formato de saída

Os resultados são organizados em uma propriedade `resultados`, contendo as informações financeiras e as conquistas de cada estudante.

Os nomes dos campos da saída JSON são apresentados em português.

## 7. Proposta de organização no Firestore

- `estudantes/{estudanteId}`: documento principal de cada estudante.
- `estudantes/{estudanteId}/metas/{metaId}`: subcoleção contendo suas metas de poupança.
- `estudantes/{estudanteId}/movimentacoes/{movimentacaoId}`: subcoleção contendo depósitos e retiradas.
- As movimentações podem armazenar data, tipo, categoria e valor.
- As metas podem armazenar descrição e valor pretendido.
- O identificador do documento permite relacionar os registros ao estudante correspondente.

## 8. Proteção dos dados dos estudantes

Uma medida importante seria implementar autenticação individual utilizando regras de segurança, onde cada estudante poderia acessar somente seus próprios registros, enquanto responsáveis e profissionais autorizados teriam permissões específicas conforme suas funções. Também seriam aplicadas restrições de acesso baseadas na necessidade funcional, evitando a exposição de informações de menores de idade.

## 9. Bônus — Limitação de perguntas ao tutor de IA

A quantidade diária de perguntas poderia ser controlada por estudante, utilizando um contador associado ao seu identificador e à data atual. Cada pergunta validada incrementaria esse contador e, quando o limite diário fosse atingido, novas solicitações seriam bloqueadas até a renovação da cota.

## 10. Declaração de uso de inteligência artificial

Usei IA neste desafio? (X) Sim ( ) Não

| Parte do desafio | Ferramenta de IA (nome e versão) | Para que usei | O que mudei ou conferi depois |
|---|---|---|---|
| Cálculos financeiros | ChatGPT (GPT-6) | Auxílio na definição e implementação dos cálculos de saldo, depósitos por categoria e percentual da meta. | Revisei as fórmulas, executei os testes e conferi os resultados com os dados dos estudantes. |
| Regras de conquistas | ChatGPT (GPT-6) | Auxílio na implementação das regras Primeiro passo, Constância e Meio caminho. | Revisei as condições, adaptei a identificação das semanas e executei os testes dos casos de borda. |
| Testes unitários e de integração | ChatGPT (GPT-6) | Sugestões de cenários, estruturação de testes e explicação dos resultados esperados. | Executei os testes com Vitest, analisei as falhas encontradas e ajustei a validação de datas. |
| Modelo de dados e arquitetura | ChatGPT (GPT-6) | Auxílio na definição das interfaces TypeScript, organização dos arquivos, processamento individual e estrutura do JSON de saída. | Revisei a estrutura e defini como tratar estudantes sem movimentações, estudantes sem meta e metas duplicadas. |
| Proteção de dados | ChatGPT (GPT-6) | Sugestões para a proposta de organização no Firestore e proteção dos dados de estudantes menores de idade. | Revisei a resposta e adaptei as medidas propostas. |
| README e documentação | ChatGPT (GPT-6) | Auxílio na estruturação e elaboração da documentação e explicação das decisões técnicas. | Revisei o conteúdo em relação ao enunciado e à implementação, ajustando as informações. |
| Bônus | ChatGPT (GPT-6) | Sugestão de uma abordagem para limitar a quantidade diária de perguntas ao tutor de IA. | Revisei a resposta e adaptei as medidas propostas. |
| Configuração do ambiente | ChatGPT (GPT-6) | Orientações para configuração do Node.js, TypeScript, dependências, ferramentas e scripts de execução. | Executei os comandos localmente e verifiquei compilação, tipagem e funcionamento das ferramentas. |

