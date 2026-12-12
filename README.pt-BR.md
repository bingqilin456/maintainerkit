# MaintainerKit

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md)

Transforme uma issue ou pull request do GitHub em um relatório de triagem somente leitura com links para código, commits e CI. A saída está disponível apenas em chinês e inglês. O comando nunca grava no repositório, publica comentários, altera rótulos, aprova ou mescla pull requests, nem executa o código relatado.

## Experimente com um único comando

Requer Node.js 20.12+ e npm.

Use [gh-triage-brief](https://www.npmjs.com/package/gh-triage-brief). O pacote `maintainerkit` no npm pertence a outro projeto.

O primeiro comando é uma verificação de evidências sem credenciais. Ele lê dados públicos do GitHub e imprime um pacote de evidências; não chama um modelo.

```sh
npx --yes --registry=https://registry.npmjs.org/ gh-triage-brief@0.2.6 'amannn/action-semantic-pull-request#295' --evidence-only --lang en
```

A opção `--registry` faz o `npx` usar o registro oficial do npm em vez de um espelho configurado que pode estar desatualizado.

`--evidence-only` também lê o GitHub, portanto os limites anônimos do GitHub podem bloquear uma execução ao vivo.

O segundo comando gera um relatório completo de triagem com modelo. Configure primeiro tanto `GITHUB_TOKEN` quanto `OPENAI_API_KEY`. O comando do GitHub Release abaixo continua disponível como ponto de entrada alternativo.

```sh
npm exec --yes --package=https://github.com/bingqilin456/maintainerkit/releases/download/v0.2.6/maintainerkit-0.2.6.tgz -- maintainerkit 'amannn/action-semantic-pull-request#295' --lang en
```

Sua primeira execução baixa o tarball público da v0.2.6 do GitHub e o armazena em cache com o npm; não é necessário fazer checkout nem instalar globalmente. A saída é amostrada e limitada; não é uma varredura completa do repositório nem uma verificação independente.

Substitua apenas o alvo entre aspas por uma URL completa de issue ou PR, como `https://github.com/amannn/action-semantic-pull-request/issues/294` ou `https://github.com/amannn/action-semantic-pull-request/pull/295/files`. Os sufixos `/files`, `/commits` e `/checks`, strings de consulta e fragmentos são aceitos.

Para usar o ponto de entrada npm e gerar o relatório completo, configure as duas variáveis de ambiente e remova `--evidence-only` do primeiro comando.

### Já testou?

- **Ajudou:** conte qual evidência ou campo do relatório fez diferença.
- **Não ficou claro:** indique o comando, campo ou texto que ficou confuso.
- **Não consegui executar:** inclua o alvo público, o comando usado e a saída de erro sem segredos.

Use o [modelo de feedback para mantenedores](https://github.com/bingqilin456/maintainerkit/issues/new?template=maintainer-feedback.md). Não inclua tokens de acesso, repositórios privados nem outros dados privados. Para uma primeira avaliação guiada e para entender o limite de dados, consulte o [guia piloto para mantenedores](https://github.com/bingqilin456/maintainerkit/blob/main/docs/adoption/maintainer-pilot.md).

## Exemplo de evidência

Os exemplos abaixo vêm de autotestes realizados pelo autor. Eles mostram a saída observada, não adoção independente, endosso ou verificação de correção.

A v0.2.6 verifica até três links completos de commits do mesmo repositório no corpo e nos comentários da issue como referências, não como correções confirmadas.

- **[DebateForge #42](https://github.com/bingqilin456/DebateForge/issues/42):** no mesmo commit, [`ebf4aa0`](https://github.com/bingqilin456/DebateForge/commit/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482), a contagem de evidências de código caiu de 22 na v0.2.4 para 7 na v0.2.5. Aqui está um link fixado em commit de cada um dos três caminhos citados na issue: [`theme.css`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/styles/theme.css) (no nível do arquivo), [`DojoView.vue`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/views/DojoView.vue#L713) e [`App.vue`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/App.vue#L385). Nenhuma execução registrou um limite de coleta. A amostra menor não prova que todos os sete links estejam corretos ou sejam relevantes.
- **PR #295:** esta é uma observação do autor da v0.1.0. O [registro público](https://github.com/amannn/action-semantic-pull-request/pull/295) associa o PR a 2 arquivos alterados, incluindo [`src/parseConfig.js`](https://github.com/amannn/action-semantic-pull-request/blob/1337dc5030fa93125957053c3bddd98be5056de3/src/parseConfig.js) fixado, 1 commit em [`1337dc5`](https://github.com/amannn/action-semantic-pull-request/commit/1337dc5030fa93125957053c3bddd98be5056de3) e a issue vinculada [`#294`](https://github.com/amannn/action-semantic-pull-request/issues/294). O excerto registrou 0 registros de CI e nenhum limite de coleta; isso não significa que o PR não tenha sido testado ou que esteja correto.

Consulte o [excerto completo do PR #295](docs/validation/public-cases.md#credential-free-pr-295-evidence-excerpt) ou os [detalhes públicos de validação](docs/validation/public-cases.md). Se um link de evidência estiver ausente ou não for útil, informe esse link, sem dados privados, pelo [modelo de feedback](https://github.com/bingqilin456/maintainerkit/issues/new?template=maintainer-feedback.md) do próprio repositório.

## Autenticação e limites

`GITHUB_TOKEN` é opcional para execuções públicas com `--evidence-only`, mas é recomendado. O acesso anônimo à API do GitHub é limitado a 60 solicitações por hora, e normalmente a cota é compartilhada por todos os usuários atrás do mesmo endereço IP. Esse limite pode impedir uma execução ao vivo mesmo quando o pacote foi baixado com sucesso. Use um token somente leitura para ter os limites autenticados.

O endpoint autenticado de pesquisa de código do GitHub não pode ser usado anonimamente. Portanto, uma execução sem token não tem cobertura de pesquisa de código, e qualquer limite de coleta resultante deve constar no pacote de evidências.

Na v0.2.5, quando uma issue cita caminhos de código-fonte do repositório verificados na árvore permitida, os candidatos de código são limitados a esses arquivos nomeados e a pesquisa genérica de código é ignorada. Folhas de estilo e arquivos Markdown verificados continuam sendo evidências apenas no nível do arquivo, portanto, o mecanismo alternativo por palavras-chave do caminho e a pesquisa autenticada de código ainda se aplicam. Sem um caminho de origem explícito verificado, esse mecanismo alternativo permanece.

Um relatório completo de IA ainda requer tanto `GITHUB_TOKEN` quanto `OPENAI_API_KEY`. `--evidence-only` nunca chama o modelo.

## Executar a partir do código-fonte

Use Node.js 24 para o código-fonte TypeScript e seus testes TypeScript integrados. Execute os comandos a partir da raiz do repositório. Defina estas variáveis de ambiente ou crie um arquivo `.env` local:

```dotenv
# Optional for public evidence-only; recommended for authenticated limits.
GITHUB_TOKEN=your_read_only_github_token
# Required only for a full AI report.
OPENAI_API_KEY=your_model_api_key
# Optional for a compatible provider:
# OPENAI_BASE_URL=https://your-provider.example/v1
# OPENAI_MODEL=your_structured_output_model
```

```sh
npx tsx triage.ts 'octocat/Hello-World#7'
```

O alvo posicional é obrigatório. Ele pode ser `owner/repo#123` ou uma URL completa de issue ou PR do GitHub, como `https://github.com/octocat/Hello-World/issues/7` ou `https://github.com/octocat/Hello-World/pull/8`. As URLs de pull request podem incluir `/files`, `/commits` ou `/checks`; barras finais, parâmetros de consulta e fragmentos são aceitos. O MaintainerKit detecta issues e pull requests automaticamente a partir do GitHub. O chinês é o padrão por compatibilidade com versões anteriores. Use `--lang en` para títulos, textos alternativos e instruções do modelo em inglês.

```sh
npx tsx triage.ts 'octocat/Hello-World#7' --lang en
npx tsx triage.ts 'octocat/Hello-World#7' --format json
npx tsx triage.ts 'octocat/Hello-World#7' --out report.md
npx tsx triage.ts 'octocat/Hello-World#7' --lang en --format json --out report.json
npx tsx triage.ts 'octocat/Hello-World#8'
npx tsx triage.ts 'https://github.com/octocat/Hello-World/issues/7' --lang en
npx tsx triage.ts 'https://github.com/octocat/Hello-World/pull/8/files' --evidence-only
```

### Configuração do modelo e da saída

O relatório completo usa um endpoint `/chat/completions` compatível com OpenAI. `OPENAI_BASE_URL` tem como padrão `https://api.openai.com/v1`, `OPENAI_MODEL` tem como padrão `gpt-4o-mini`, e `OPENAI_API_KEY` é enviado como credencial bearer. Defina as duas variáveis opcionais para usar um provedor compatível e um modelo que ofereça suporte ao JSON Schema estrito solicitado.

O modelo deve retornar o relatório como JSON correspondente ao schema do MaintainerKit. Campos de resposta ou IDs de evidência inválidos acionam no máximo uma nova tentativa de formato.

`--format md|json` controla apenas o formato de saída da CLI e tem como padrão `md`. Markdown é o relatório de triagem legível por humanos. JSON inclui o mesmo relatório, além do pacote de evidências e dos IDs de evidência de mesclagem observados, com um `formatVersion` estável para scripts. `--out <file>` grava o formato selecionado em um arquivo em vez de usar a saída padrão.

A triagem de pull requests também registra o estado de rascunho ou mesclado, as branches base e head e seus SHAs, as contagens de linhas e arquivos, os arquivos alterados com excertos de patch, os commits do pull request, as issues referenciadas no mesmo repositório e as execuções de verificações de CI e os status de commit no commit head. Os arquivos alterados usam a URL de blob fixada retornada pelo GitHub. Portanto, os arquivos removidos apontam para sua versão anterior; se o GitHub não retornar uma URL de blob fixada verificada, o link recorre à página Files do pull request. Os links de arquivos nem sempre são reescritos para o SHA head.

## Ajuda e versão

`--help` e `--version` não leem `.env`, não exigem credenciais nem entram em contato com o GitHub. Ambos terminam com status 0.

```sh
npx tsx triage.ts --help
npx tsx triage.ts -h
npx tsx triage.ts --version
npx tsx triage.ts -v
```

## Instalação persistente opcional

O comando da primeira execução não instala o MaintainerKit permanentemente. Instale o tarball público da v0.2.6 somente se quiser ter um comando `maintainerkit` disponível continuamente:

```sh
npm install --global https://github.com/bingqilin456/maintainerkit/releases/download/v0.2.6/maintainerkit-0.2.6.tgz
maintainerkit --help
maintainerkit --version
```

Isso instala o binário JavaScript empacotado a partir do recurso da versão e não depende de publicação no registro npm. O ambiente de execução empacotado oferece suporte ao Node.js 20.12+.

## Inspecionar evidências sem um modelo

`--evidence-only` coleta as evidências do GitHub, mas nunca chama o endpoint compatível com OpenAI. Ele produz um pacote portátil contendo os metadados da issue ou do pull request, os comentários da discussão, os links e excertos de cada item de evidência coletado e quaisquer limites de coleta.

```sh
npx tsx triage.ts 'octocat/Hello-World#7' --evidence-only
npx tsx triage.ts 'octocat/Hello-World#7' --lang en --evidence-only --format json
npx tsx triage.ts 'https://github.com/octocat/Hello-World/issues/7' --evidence-only
```

O pacote Markdown foi criado para ser colado no Codex ou no ChatGPT e obter uma segunda opinião. O pacote JSON foi criado para inspeção ou uso por ferramentas. Os IDs de evidência correspondem aos índices baseados em zero usados nos relatórios completos de triagem. `--format` e `--evidence-only` podem aparecer em qualquer ordem.

Os relatórios vão para a saída padrão por padrão. `--out <file>` grava o formato Markdown ou JSON selecionado no disco e inclui uma nova linha final. A primeira execução do npx pode solicitar a instalação do tsx. O modelo padrão é gpt-4o-mini. Você paga ao seu provedor de modelos pelas solicitações. Nenhum serviço hospedado é necessário.

Com `--lang en`, todos os rótulos, anotações de evidência, erros e notas de limite de coleta gerados pelo MaintainerKit ficam em inglês. O texto de issues ou pull requests fornecido pelo usuário, os comentários, os rótulos, as mensagens de commit e o código permanecem no idioma original.

## Executar os testes

Os testes do código-fonte usam Node.js 24 para o suporte integrado a TypeScript. O ambiente de execução empacotado oferece suporte ao Node.js 20.12+, mas essa versão mínima anterior não é o ambiente compatível para os testes do código-fonte. Nem o código-fonte nem o pacote têm dependências de execução.

```sh
npm test
node --check triage.ts
node --test triage.test.ts
```

A CI executa os dois últimos comandos em cada push e pull request. Consulte os [casos públicos de validação](docs/validation/public-cases.md) para ver as verificações de issues e pull requests realizadas pelo autor.

## O que o relatório significa

- **Categoria e completude do contexto:** para issues, uma avaliação do modelo sobre ambiente, etapas, comportamento esperado e comportamento observado; para pull requests, motivação, resumo das alterações, evidências de validação e riscos. Não é uma probabilidade de que o relatório esteja correto.
- **Possíveis duplicatas:** selecionadas entre até 50 outras issues recentes. Não é uma pesquisa em todo o histórico de issues.
- **Pull requests:** o mesmo schema de relatório é usado para a completude do contexto de alterações, issues referenciadas, arquivos alterados, commits e CI no SHA head. Uma marca verde não prova que a alteração esteja correta.
- **Evidência:** para issues, linhas de arquivo correspondentes por palavras-chave com links fixados em commits, commits candidatos do histórico recente, a linha do tempo da issue ou PRs mesclados referenciados nela, e verificações/status em commits vinculados ou heads de PRs com referência cruzada. Folhas de estilo ou arquivos Markdown citados explicitamente na árvore permitida podem ser mantidos como evidência de arquivo fixada em commits quando nenhuma correspondência de linha é selecionada; essa retenção não é uma pesquisa genérica de código e não estabelece relevância por si só. Se nenhuma correspondência de símbolo específica for verificada, nenhuma linha será inventada. Fontes opcionais de PR podem estar ausentes enquanto evidências parciais permanecem; os limites de coleta revelam falhas da API.
- **Próxima etapa:** uma ação sugerida e uma resposta editável. Nada é enviado ao autor do relato.

**Privacidade e limites:** no modo normal de triagem, o texto selecionado da issue ou do pull request e excertos de até oito comentários da linha do tempo, títulos e excertos de candidatos, mensagens de commit, nomes de verificações e trechos de código são enviados ao endpoint de modelo configurado. Use apenas repositórios que você possa compartilhar com esse provedor. `--evidence-only` ignora essa solicitação ao modelo, mas ainda lê o GitHub e pode gravar os dados retornados em stdout ou em `--out`; execuções públicas podem funcionar anonimamente dentro do limite de taxa compartilhado do GitHub, enquanto execuções autenticadas podem usar a pesquisa de código. O modelo pode selecionar evidências irrelevantes; inspecione os links antes de agir. “未找到” e “None” significam que nenhum item de apoio foi selecionado entre as evidências amostradas, não uma prova de ausência. Falhas opcionais da API são indicadas separadamente.
