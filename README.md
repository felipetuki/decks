# Decks

Plataforma pessoal de decks de Commander, Oathbreaker e Brawl. O site fica no GitHub Pages, as cartas vêm do Scryfall uma vez por semana e os seus decks ficam no navegador e, se você quiser, numa planilha do seu Google Drive.

## Pôr no ar

1. No GitHub, abra o repositório em **Settings → Pages** e, em **Source**, escolha **GitHub Actions**.
2. Em **Actions → Publicar**, toque em **Run workflow**. A primeira vez baixa todas as cartas e demora alguns minutos.
3. O endereço do site aparece no fim da execução: `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

O repositório precisa ser público no plano gratuito do GitHub. Nenhum dado seu fica nele.

## Ligar o Google Drive

Melhor fazer no computador: o editor de scripts não funciona bem no celular.

1. Crie uma planilha vazia em [sheets.new](https://sheets.new) e dê um nome a ela.
2. Abra **Extensões → Apps Script**, apague o que estiver lá e cole o conteúdo de [`drive/Code.gs`](drive/Code.gs). Salve.
3. No alto do editor, escolha a função **configurar** e toque em **Executar**. O Google pede sua autorização. Como o script é seu e não passou por revisão, aparece um aviso: toque em **Avançado** e siga.
4. A chave aparece no registro de execução. Ela também fica no menu **Decks → Ver chave** da planilha.
5. Toque em **Implantar → Nova implantação → App da Web**. Em **Executar como**, escolha você. Em **Quem pode acessar**, escolha **Qualquer pessoa**. Sem a chave, quem abrir o link não lê nem grava nada.
6. Copie o link que termina em `/exec`.
7. No site, abra a engrenagem, cole o link e a chave em **Drive** e toque em **Ligar**. Repita em cada aparelho.

Não coloque a chave no repositório nem a mande para ninguém. Se ela vazar, use **Decks → Trocar chave** na planilha.

### Editar a planilha à mão

Pode. Para pôr uma carta, escreva o nome do deck, o nome da carta e a quantidade na aba **Cartas** e deixe os códigos vazios: o site os preenche. Se o nome não existir, a linha continua lá, mas não aparece no site.

## Mexer no código

```
npm install
npm run cartas   # baixa as cartas (algumas centenas de MB, uma vez)
npm run dev      # abre o site no seu computador
npm test
```

| Onde | O quê |
| --- | --- |
| `scripts/cartas.mjs` | baixa e enxuga os dados do Scryfall |
| `src/lib/` | cartas, busca, decks, simulação, imagens e sincronização |
| `src/telas/` | as telas |
| `src/lib/tema.js` | cores e ícones |
| `drive/Code.gs` | o script da planilha |

## Bom saber

- **Keywords**: as explicações ficam em `src/lib/palavras.js` (português) e `src/lib/palavras-en.js` (inglês), uma por linha. Quando sair uma keyword nova, basta acrescentar uma linha em cada.
- **Diagnóstico** vale só para Commander. As metas ficam em `src/lib/diagnostico.js` e podem ser ajustadas em cada deck. Uma carta pode contar em mais de uma função. **Cartas-chave** são as que você mesmo marca na janela da carta.
- **Comparar** guarda uma única versão anterior por deck: ela é tirada quando você volta a mexer depois de uma hora parado, ao substituir a lista inteira ou quando você toca em **Guardar agora**.
- **Coleções**: o marcador de cada carta abre a escolha. **Compras** e **Salvas** existem sempre; as outras são suas. Dá para criar várias listas de compras: cada uma soma os preços, aceita quantidades, puxa o que falta em cada deck e, ao marcar **Comprei**, passa a carta para o inventário. Na planilha, tudo fica na aba Salvas.
- **No celular**, a grade mostra só as cartas. Tocar abre a carta; segurar e soltar mostra os atalhos; segurar mais seleciona.
- **Várias cartas de uma vez**: no computador, clique na bolinha da carta e use Shift para pegar um intervalo. No celular, segure a carta até ela ser marcada e arraste para pegar várias, ou toque nas outras. Esc ou voltar sai.
- **Exibir** muda a ordem, mostra cartas ou só nomes e separa por categoria, em linhas ou lado a lado. Os decks e a galeria lembram escolhas diferentes.
- **Versões**: ao abrir uma carta, o site pergunta ao Scryfall quais são as outras ilustrações. É uma consulta por carta, guardada enquanto o site estiver aberto.
- **Sem internet**, o site abre com seus decks, a busca e as regras das cartas dos seus decks. As imagens aparecem só para as cartas já vistas no aparelho.
- **Similares** compara as tags de função da comunidade e as palavras do texto de cada carta. Ele não conhece o plano do deck nem enxerga sinergia: a decisão é sua.
- A simulação é uma estimativa: ela lê custo, cor, tipo, função e poder das cartas, não o texto inteiro.
- O GitHub pausa a atualização semanal de um repositório que fica 60 dias sem mudanças. Se isso acontecer, abra **Actions → Publicar** e ative de novo.

## Créditos

Dados e imagens das cartas: [Scryfall](https://scryfall.com). Magic: The Gathering é © Wizards of the Coast. Este é um projeto de fã, sem vínculo com as duas empresas. Fontes League Gothic, Sometype Mono e Libre Caslon Condensed, todas com licença SIL OFL.

## Filtros

Cada marca restringe mais: a carta precisa ter todas ao mesmo tempo. Em custo, raridade e coleção, em que a carta só tem um de cada, vale qualquer um dos marcados.

## Combos

A aba **Combos** do deck mostra os que já estão completos e as cartas que, sozinhas, completam outros. Os dados são do [Commander Spellbook](https://commanderspellbook.com/), baixados toda semana por `scripts/combos.mjs`; a comparação com o deck é feita no aparelho.

## Boosters (só por diversão)

Em Opções → **Abrir boosters**. É uma área à parte: a coleção virtual fica em um banco separado do navegador e não entra nos decks, no backup nem no Drive. O conteúdo e os pesos de cada booster vêm de [magic-sealed-data](https://github.com/taw/magic-sealed-data) e as cartas, do Scryfall; `scripts/boosters.mjs` junta os dois toda semana.
