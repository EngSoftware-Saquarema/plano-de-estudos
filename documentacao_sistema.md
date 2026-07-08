# Documentação do Sistema: Plano de Estudos e ARS-DB

Esta documentação descreve a arquitetura, o funcionamento e as integrações do sistema completo, que é composto por duas partes principais:
1. **Frontend (plano-de-estudos)**: Uma aplicação web (HTML/CSS/JS) para criação e exportação do plano de estudo semestral de alunos.
2. **Backend (ars-db)**: Uma API em Node.js com Express e PostgreSQL (via Vercel/Neon) que gerencia e fornece os dados das matrizes curriculares e disciplinas.

---

## 1. Visão Geral da Arquitetura

O sistema segue uma arquitetura cliente-servidor tradicional.
- O **Frontend** coleta informações do aluno e as disciplinas que ele cursará.
- O **Frontend** se comunica via requisições HTTP GET com o **Backend** para buscar dinamicamente as disciplinas associadas a um determinado período.
- O **Backend** lê essas informações de um banco de dados PostgreSQL.
- O **Backend** também possui uma interface autenticada para que os coordenadores possam fazer o upload de planilhas Excel (`.xlsx`), atualizando a matriz curricular no banco de dados.

---

## 2. Backend (ARS-DB)

O backend é responsável por gerenciar a matriz curricular das disciplinas. Ele fornece os dados necessários para que o frontend exiba as matérias corretas baseadas no período selecionado.

### 2.1. Tecnologias Utilizadas
- **Node.js** & **Express**: Para gerenciamento do servidor web e rotas da API.
- **PostgreSQL (@vercel/postgres)**: Banco de dados relacional para armazenamento das disciplinas e períodos.
- **Multer**: Middleware para processamento de uploads de arquivos (`multipart/form-data`) em memória.
- **XLSX**: Biblioteca para ler planilhas do Excel.
- **Basic-Auth**: Para proteção (autenticação básica) na rota de upload.
- **Dotenv**: Para carregamento de variáveis de ambiente.

### 2.2. Estrutura de Dados (Banco de Dados)
A aplicação utiliza uma única tabela principal chamada `matrizes`.

**Tabela `matrizes`**:
- `id` (INT): Identificador único, gerado automaticamente.
- `periodo` (INT): Número do período da disciplina (ex: 1, 2, 3...).
- `disciplina` (VARCHAR(255)): Nome da disciplina.
- *Constraint*: `UNIQUE (periodo, disciplina)` para evitar duplicidade.

O arquivo `migrate.js` pode ser executado localmente para forçar a criação da tabela e importar dados iniciais de um arquivo local (`uploads/matrizESW.xlsx`).

### 2.3. Endpoints da API

#### `GET /matriz`
Retorna a lista de disciplinas. Pode ser filtrada por período.
- **Query Params**:
  - `periodo` (opcional): Filtra as disciplinas para o período especificado (ex: `?periodo=3`).
- **Respostas**:
  - `200 OK`: Retorna um JSON (Array de Objetos) contendo as colunas `periodo` e `disciplina`.
  - `400 Bad Request`: Caso o período seja passado com um formato inválido.
  - `500 Internal Server Error`: Erro no banco de dados.

#### `GET /upload`
Retorna uma página HTML simples com um formulário para envio da matriz em formato `.xlsx`.
- **Autenticação**: Requer Basic Auth (Usuário: `coordesw` / Senha: `Eng.$oftware2025`).

#### `POST /uploadFile`
Recebe o formulário com o arquivo `.xlsx` e processa os dados, gravando-os no banco.
- **Autenticação**: Requer Basic Auth.
- **Body**: O arquivo deve vir no campo `matrizESW` (`multipart/form-data`).
- **Comportamento**:
  1. A tabela `matrizes` atual é limpa (Truncate).
  2. O arquivo Excel é processado aba por aba.
  3. Ignora a primeira linha (cabeçalho).
  4. Insere cada linha na tabela, ignorando inserções conflitantes (duplicadas).
- **Respostas**: `200 OK` (sucesso), `400` (sem arquivo), `500` (erro ao salvar).

---

## 3. Frontend (Plano de Estudos)

O frontend é uma página interativa (Single Page Application sem framework) voltada para a FUSVE (Secretaria Acadêmica de Graduação), onde o aluno monta sua grade de disciplinas para o semestre.

### 3.1. Tecnologias Utilizadas
- **HTML5, CSS3, Vanilla JavaScript**.
- **Axios**: Para consumo da API REST do backend.
- **jsPDF & jsPDF-AutoTable**: Para a geração e exportação da tabela HTML em um documento PDF.

### 3.2. Funcionalidades Principais

#### 3.2.1. Formulário do Aluno
O aluno ou a secretaria preenche: Nome, Matrícula, Curso (com autocompletar simples para "Engenharia de Software" e "Engenharia Civil"), Matriz, Semestre e Período (que é mapeado via seleção).

#### 3.2.2. Grade Dinâmica de Horários
Uma tabela configurável onde cada linha representa uma aula.
- **Colunas**: Dias de Aula, Período, Disciplina, Situação (Remoto, Presencial, EAD, Livre) e Professor.
- **Preenchimento Dinâmico de Matérias**: 
  Quando o usuário seleciona um **Período** na linha da tabela, a função `materiasFill(this)` é disparada.
  1. O script faz uma requisição para a API (`https://ars-db.vercel.app/matriz?periodo=X`) utilizando o `axios`.
  2. O sistema armazena o resultado em um cache local no frontend (`materiasCache`) para evitar requisições redundantes.
  3. A coluna **Disciplina** é transformada em um `select` alimentado com os dados recebidos.
- **Gerenciamento de Linhas**: Os botões "Adicionar Linha" e "Excluir Linha" permitem adicionar dinamicamente novas entradas na tabela. A exclusão está restrita para não remover as 6 linhas padrão iniciais.

#### 3.2.3. Exportação para PDF (`export-pdf.js`)
Ao clicar no botão "Exportar para PDF":
- O script coleta todos os dados inseridos (Nome, curso, horários, situações e observações).
- Utiliza o `jsPDF` para desenhar o documento.
- Renderiza o cabeçalho (logo, descrições da instituição).
- Desenha os dados básicos do aluno.
- Usa o plugin `autoTable` para gerar de forma elegante e alinhada a grade de horários, preenchendo as linhas com base nas escolhas (ignorando linhas vazias sem dados).
- Inclui campos finais de isenções, observações e áreas para assinaturas do Coordenador e do Aluno.
- Fornece o arquivo para download com o nome formatado (ex: `Nome-Curso-Periodo_plano_estudo.pdf`).

---

## 4. Fluxos e Interações

1. **Atualização da Matriz pelo Coordenador**:
   - Acessa `https://ars-db.vercel.app/upload`.
   - Entra com o login e senha básicos.
   - Envia o `.xlsx`. O backend lê e atualiza o banco de dados.

2. **Criação do Plano pelo Aluno/Secretaria**:
   - Abre o `index.html` do Frontend.
   - Preenche os dados de cabeçalho.
   - Adiciona linhas para cada aula da semana.
   - Ao selecionar o "Período" na linha da aula, o frontend busca no backend as disciplinas válidas para aquele período e preenche o *select* correspondente.
   - Opcionalmente preenche observações e solicitações de isenções.
   - Clica em "Exportar para PDF".
   - O arquivo final pode ser impresso e assinado fisicamente.
