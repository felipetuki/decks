// Keywords do Magic explicadas em uma frase, conferidas com as Regras Abrangentes de 6 de novembro de 2026.
// Cada linha: nome em inglês | nome em português, quando existe um conhecido | o que faz
import { semAcento } from './cartas.js';
import { EM_INGLES } from './palavras-en.js';

const HABILIDADES = `
Flying|Voar|Só pode ser bloqueada por criaturas com voar ou alcance.
Reach|Alcance|Pode bloquear criaturas com voar.
Trample|Atropelar|O dano que sobra depois de matar os bloqueadores passa para o jogador atacado.
Haste|Ímpeto|Pode atacar e usar habilidades com {T} no turno em que entra.
Vigilance|Vigilância|Atacar não vira esta criatura.
Deathtouch|Toque Mortífero|Qualquer dano que ela cause a uma criatura já é suficiente para destruí-la.
Lifelink|Vínculo com a Vida|O dano que ela causa também dá a você essa quantidade de vida.
First strike|Iniciativa|Causa dano de combate antes das criaturas sem iniciativa.
Double strike|Golpe Duplo|Causa dano de combate duas vezes: antes, com quem tem iniciativa, e de novo na hora normal.
Menace|Ameaçar|Só pode ser bloqueada por duas ou mais criaturas.
Hexproof|Resistência a Magia|Seus oponentes não podem escolher como alvo. Você pode.
Shroud|Manto|Ninguém pode escolher como alvo, nem você.
Ward|Salvaguarda|Se um oponente a escolher como alvo, precisa pagar o custo indicado ou a mágica é anulada.
Indestructible|Indestrutível|Não é destruída por dano nem por "destrua". Exílio, sacrifício e resistência 0 ainda funcionam.
Protection|Proteção|Contra a qualidade indicada: não recebe dano, não é encantada nem equipada, não é bloqueada e não é alvo.
Defender|Defensor|Não pode atacar.
Flash|Lampejo|Você pode conjurar a qualquer momento em que poderia conjurar uma instantânea.
Prowess|Destreza|Quando você conjura uma mágica que não é de criatura, ela recebe +1/+1 até o fim do turno.
Equip|Equipar|Pague o custo para anexar o Equipamento a uma criatura sua, só na hora de um feitiço.
Enchant|Encantar|Diz em que a Aura pode ser colocada.
Intimidate|Intimidar|Só pode ser bloqueada por criaturas artefato ou que tenham uma cor em comum com ela.
Fear|Amedrontar|Só pode ser bloqueada por criaturas artefato ou pretas.
Skulk||Não pode ser bloqueada por criaturas com poder maior que o dela.
Shadow|Sombra|Só bloqueia e só é bloqueada por criaturas com sombra.
Horsemanship||Só pode ser bloqueada por criaturas com horsemanship.
Landwalk||Não pode ser bloqueada se o defensor controlar um terreno do tipo indicado, como em Forestwalk.
Cycling|Reciclar|Pague o custo e descarte esta carta da mão para comprar uma carta.
Kicker|Reforço|Custo extra opcional. Se pagar, a mágica ganha um efeito a mais.
Flashback|Recapitular|Conjure do cemitério pelo custo indicado. Depois ela é exilada.
Cascade|Cascata|Ao conjurar, exile do topo até achar uma carta que não seja terreno e custe menos. Você pode conjurá-la de graça.
Storm|Rajada|Ao conjurar, copie a mágica uma vez para cada outra conjurada antes neste turno.
Affinity|Afinidade|Custa {1} a menos para cada permanente do tipo indicado que você controla.
Convoke|Convocar|Suas criaturas ajudam a pagar: cada uma que você virar paga {1} ou um mana da cor dela.
Improvise||Seus artefatos ajudam a pagar: cada um que você virar paga {1}.
Delve|Escavar|Cada carta que você exilar do seu cemitério paga {1} do custo.
Infect|Infectar|O dano vira marcadores -1/-1 em criaturas e marcadores de veneno em jogadores. Dez de veneno e o jogador perde.
Toxic|Tóxico|Além do dano normal de combate, o jogador recebe essa quantidade de marcadores de veneno.
Poisonous||Ao causar dano de combate a um jogador, dá a ele essa quantidade de marcadores de veneno.
Wither|Fenecer|O dano em criaturas vira marcadores -1/-1.
Persist|Persistir|Quando morre sem marcador -1/-1, volta ao campo com um.
Undying|Imortal|Quando morre sem marcador +1/+1, volta ao campo com um.
Annihilator|Aniquilador|Quando ataca, o jogador atacado sacrifica essa quantidade de permanentes.
Exalted|Exaltado|Quando uma criatura sua ataca sozinha, ela recebe +1/+1 até o fim do turno.
Extort|Extorquir|Ao conjurar uma mágica, você pode pagar {W/B}: cada oponente perde 1 de vida e você ganha o total.
Evolve|Evoluir|Quando entra uma criatura sua com poder ou resistência maior, ela ganha um marcador +1/+1.
Partner|Parceiro|Você pode ter dois comandantes, se os dois tiverem Parceiro.
Partner with|Parceiro de|Forma dupla de comandantes com a carta indicada. Ao entrar, um jogador pode buscar a outra.
Friends forever||Você pode ter dois comandantes, se os dois tiverem Friends forever.
Choose a Background||Você pode ter um Background como segundo comandante.
Doctor's companion||Pode ser seu segundo comandante, se o outro for o Doutor.
Companion|Companheiro|Fica fora do deck se ele cumprir a condição. Uma vez por jogo, pague {3} na hora de um feitiço para pô-lo na mão.
Crew|Tripular|Vire criaturas com esse poder total para o Veículo virar criatura até o fim do turno.
Saddle||Na hora de um feitiço, vire outras criaturas com esse poder total para a Montaria ficar selada neste turno.
Station||Na hora de um feitiço, vire outra criatura sua para pôr marcadores de carga iguais ao poder dela.
Suspend|Suspender|Exile da mão com marcadores de tempo e tire um por turno. No último, conjure de graça.
Vanishing||Entra com marcadores de tempo e perde um por turno. Sem marcadores, é sacrificada.
Fading||Entra com marcadores e perde um por turno. Quando não puder tirar mais, é sacrificada.
Impending||Conjure mais barato: entra com marcadores de tempo e só vira criatura quando eles acabarem.
Morph|Metamorfose|Conjure virada para baixo como 2/2 por {3}. Desvire a qualquer momento pelo custo indicado.
Megamorph||Como Metamorfose, mas ganha um marcador +1/+1 quando é virada para cima.
Disguise||Conjure virada para baixo por {3} como 2/2 com salvaguarda {2}. Vire para cima pelo custo indicado.
Madness|Loucura|Se você a descartar, pode conjurá-la na hora pelo custo indicado.
Dredge|Dragar|Em vez de comprar, triture essa quantidade de cartas e devolva esta do cemitério para a mão.
Unearth|Desenterrar|Volta do cemitério com ímpeto por um turno e depois é exilada.
Escape|Escapar|Conjure do cemitério pagando o custo e exilando outras cartas do cemitério.
Encore||Do cemitério, exile-a para criar, para cada oponente, uma cópia que o ataca neste turno. Depois elas são sacrificadas.
Embalm|Embalsamar|Exile do cemitério para criar uma ficha que é cópia dela, mas um Zumbi branco.
Eternalize||Exile do cemitério para criar uma ficha que é cópia dela, mas um Zumbi preto 4/4.
Jump-start||Conjure do cemitério pagando o custo normal e descartando uma carta. Depois é exilada.
Retrace||Conjure do cemitério descartando um terreno como custo extra.
Aftermath||Esta metade só pode ser conjurada do cemitério, e depois é exilada.
Disturb||Conjure do cemitério já transformada, pelo custo indicado.
Harmonize||Conjure do cemitério pelo custo indicado e depois exile. Virar uma criatura desconta o poder dela.
Mayhem||Se você a descartou neste turno, pode conjurá-la do cemitério pelo custo indicado.
Beam me up||Conjure do cemitério pagando o custo e devolvendo uma criatura sua para a mão. Depois é exilada.
Scavenge||Exile do cemitério para pôr em uma criatura marcadores +1/+1 iguais ao poder desta.
Recover||Quando uma criatura sua morre, pague para devolver esta carta do cemitério à mão. Se não pagar, exile-a.
Ninjutsu|Ninjutsu|Devolva um atacante não bloqueado para a mão e ponha esta criatura atacando no lugar.
Commander ninjutsu||Ninjutsu que também funciona da zona de comando, sem pagar a taxa de comandante.
Sneak||Na etapa de bloqueio, conjure devolvendo um atacante não bloqueado. Se for permanente, entra virado e atacando.
Web-slinging||Conjure pelo custo indicado devolvendo uma criatura virada sua para a mão.
Dash||Conjure pelo custo indicado: ganha ímpeto e volta para a mão no fim do turno.
Blitz||Conjure pelo custo indicado: ganha ímpeto, é sacrificada no fim do turno e, ao morrer, compra uma carta.
Evoke|Evocar|Conjure mais barato: ela entra, dispara o efeito e é sacrificada.
Warp||Conjure da mão por um custo menor. É exilada no fim do turno, e você pode conjurá-la do exílio depois.
Foretell|Profetizar|No seu turno, pague {2} para exilar da mão virada para baixo. Em outro turno, conjure pelo custo indicado.
Plot||Na hora de um feitiço, pague para exilar da mão. Em outro turno, conjure de graça na hora de um feitiço.
Rebound||Se foi conjurada da mão, é exilada e conjurada de graça na sua próxima manutenção.
Buyback|Recompra|Pague o custo extra e a mágica volta para a sua mão em vez de ir ao cemitério.
Overload|Sobrecarga|Pague o custo indicado para trocar "alvo" por "cada": afeta tudo em vez de um só.
Cleave||Pague o custo indicado para ignorar as palavras entre colchetes.
Entwine||Pague o custo extra para usar todos os modos da mágica.
Escalate||Pague o custo extra para cada modo além do primeiro.
Spree||Escolha um ou mais modos e pague o custo de cada um.
Tiered||Escolha um modo e pague o custo extra dele.
Fuse||Conjure as duas metades juntas, da mão, pagando as duas.
Splice||Ao conjurar uma mágica do tipo indicado, revele esta da mão e pague para somar o texto dela.
Replicate||Pague o custo quantas vezes quiser para copiar a mágica.
Conspire||Vire duas criaturas que tenham uma cor em comum com a mágica para copiá-la.
Casualty||Sacrifique uma criatura com esse poder ou mais para copiar a mágica.
Demonstrate||Você pode copiar a mágica. Se copiar, um oponente à sua escolha também copia.
Gravestorm||Copie a mágica para cada permanente que foi para o cemitério neste turno.
Paradigm||Depois da primeira vez, você pode conjurar uma cópia de graça em cada uma das suas primeiras fases principais.
Teamwork||Custo extra opcional: vire criaturas suas com esse poder total para melhorar a mágica.
Bargain||Custo extra opcional: sacrifique um artefato, encantamento ou ficha para ganhar um bônus.
Gift||Ao conjurar, você pode prometer um presente a um oponente para ganhar um efeito melhor.
Offspring||Custo extra opcional: ao entrar, crie uma ficha 1/1 que é cópia da criatura.
Squad||Pague o custo extra quantas vezes quiser. Ao entrar, crie uma ficha cópia para cada vez.
Offering||Conjure a qualquer momento sacrificando um permanente do tipo indicado, que desconta o custo dele.
Emerge||Conjure pelo custo indicado sacrificando uma criatura, que desconta o valor de mana dela.
Surge||Custa menos se você ou um colega já conjurou outra mágica neste turno.
Spectacle||Conjure pelo custo indicado se um oponente perdeu vida neste turno.
Prowl||Conjure pelo custo indicado se uma criatura sua do mesmo tipo causou dano de combate a um jogador neste turno.
Freerunning||Conjure pelo custo indicado se um Assassino seu ou seu comandante causou dano de combate a um jogador neste turno.
Undaunted||Custa {1} a menos para cada oponente.
Assist||Outro jogador pode ajudar a pagar a parte genérica do custo.
Miracle|Milagre|Se for a primeira carta que você compra no turno, pode revelá-la e conjurar pelo custo indicado.
Awaken||Pague o custo indicado para também transformar um terreno seu em criatura com marcadores +1/+1.
Bestow|Conceder|Pode ser conjurada como Aura, que dá bônus a uma criatura. Se a criatura sair, vira criatura.
Mutate||Junte-a a uma criatura sua que não seja Humano. Fica uma criatura só, com as habilidades de todas.
Prototype||Pode ser conjurada numa versão menor e mais barata.
More Than Meets the Eye||Conjure já convertida para a outra face, pelo custo indicado.
Craft||Exile esta e os materiais indicados para ela voltar transformada, na hora de um feitiço.
Daybound|Diurna|Vira a face noturna quando anoitece, ou seja, quando alguém passa o próprio turno sem conjurar nada.
Nightbound|Noturna|Volta à face diurna quando amanhece, ou seja, quando um jogador conjura duas mágicas no próprio turno.
Transmute|Transmutar|Descarte da mão, pagando o custo, para buscar uma carta com o mesmo valor de mana.
Transfigure||Sacrifique para buscar uma criatura com o mesmo valor de mana e pô-la em campo.
Forecast||Na sua manutenção, revele da mão e pague para usar o efeito, uma vez por turno.
Reinforce||Descarte da mão, pagando o custo, para pôr marcadores +1/+1 em uma criatura.
Bloodthirst||Entra com marcadores +1/+1 se um oponente sofreu dano neste turno.
Devour||Ao entrar, sacrifique criaturas para ela ganhar marcadores +1/+1 por cada uma.
Ravenous||Entra com X marcadores +1/+1. Se X for 5 ou mais, compre uma carta.
Riot|Tumulto|Ao entrar, escolha: um marcador +1/+1 ou ímpeto.
Unleash||Pode entrar com um marcador +1/+1, mas não bloqueia enquanto tiver um.
Tribute||Ao entrar, um oponente escolhe se ela ganha marcadores. Se ele recusar, acontece outro efeito.
Fabricate|Fabricar|Ao entrar, ponha essa quantidade de marcadores +1/+1 nela ou crie essa quantidade de Servos 1/1.
Modular||Entra com marcadores +1/+1. Quando morre, você pode passá-los para uma criatura artefato.
Graft||Entra com marcadores +1/+1. Quando outra criatura entra, você pode mover um para ela.
Sunburst||Entra com um marcador para cada cor de mana usada para conjurá-la.
Amplify||Ao entrar, revele da mão cartas do mesmo tipo de criatura para ganhar marcadores +1/+1.
Backup||Ao entrar, ponha os marcadores em uma criatura. Se for outra, ela ganha as habilidades desta no turno.
Exploit||Ao entrar, você pode sacrificar uma criatura para disparar um efeito.
Champion||Ao entrar, exile outra criatura sua do tipo indicado ou sacrifique esta. A exilada volta quando esta sair.
Hideaway||Ao entrar, olhe as cartas do topo e exile uma virada para baixo, para jogar depois se cumprir a condição.
Living weapon||Ao entrar, cria um Germe 0/0 já equipado com este Equipamento.
For Mirrodin!||Ao entrar, cria um Rebelde 2/2 já equipado com este Equipamento.
Job select||Ao entrar, cria um Herói 1/1 já equipado com este Equipamento.
Reconfigure||Na hora de um feitiço, anexe ou solte. Anexado, é só Equipamento; solto, é criatura.
Fortify||Como Equipar, mas em um terreno seu.
Soulbond|Vínculo de Almas|Forme par com outra criatura sua. Enquanto estiverem juntas, as duas ganham o bônus.
Mentor|Mentor|Ao atacar, ponha um marcador +1/+1 em outro atacante com poder menor.
Training||Ao atacar junto com uma criatura de poder maior, ganha um marcador +1/+1.
Battle cry||Ao atacar, cada outro atacante recebe +1/+0 até o fim do turno.
Melee||Ao atacar, recebe +1/+1 para cada oponente que você atacou neste combate.
Myriad||Ao atacar, cria uma cópia virada e atacando cada outro oponente. Elas são exiladas no fim do combate.
Mobilize||Ao atacar, cria essa quantidade de Guerreiros 1/1 atacando, sacrificados no fim do turno.
Firebending||Ao atacar, gera essa quantidade de mana vermelho, que dura até o fim do combate.
Enlist||Ao atacar, você pode virar outra criatura sua que não ataca para somar o poder dela.
Dethrone||Ao atacar o jogador com mais vida, ganha um marcador +1/+1.
Afflict||Quando é bloqueada, o jogador atacado perde essa quantidade de vida.
Bushido|Bushido|Quando bloqueia ou é bloqueada, recebe o bônus indicado até o fim do turno.
Rampage||Quando é bloqueada, recebe o bônus para cada bloqueador além do primeiro.
Flanking||Criaturas sem flanking que a bloqueiam recebem -1/-1.
Frenzy||Se ataca e não é bloqueada, recebe o bônus de poder indicado.
Provoke||Ao atacar, você pode desvirar uma criatura do defensor e obrigá-la a bloquear esta.
Banding||Criaturas atacam ou bloqueiam em grupo, e quem controla o grupo decide como o dano recebido se divide.
Decayed||Não pode bloquear. Quando ataca, é sacrificada no fim do combate.
Boast||Só pode ser usada se a criatura atacou neste turno, uma vez por turno.
Renown||Na primeira vez que causa dano de combate a um jogador, ganha os marcadores +1/+1 indicados.
Ingest||Ao causar dano de combate a um jogador, ele exila a carta do topo do grimório.
Cipher||Ligue a mágica a uma criatura sua. Quando ela causa dano de combate a um jogador, conjure uma cópia de graça.
Haunt|Assombrar|Quando morre, é exilada assombrando uma criatura. O efeito acontece de novo quando essa criatura morrer.
Afterlife||Quando morre, cria essa quantidade de Espíritos 1/1 com voar.
Soulshift||Quando morre, você pode devolver do cemitério à mão um Espírito com esse valor de mana ou menos.
Absorb||Previne essa quantidade de dano cada vez que uma fonte causaria dano a ela.
Umbra armor||Se a criatura encantada seria destruída, a Aura é destruída no lugar e o dano é removido.
Phasing||Some no começo de um turno seu e volta no seguinte. Enquanto está fora, é como se não existisse.
Cumulative upkeep|Manutenção Cumulativa|Todo turno ganha um marcador e você paga o custo por marcador, ou a sacrifica.
Echo|Eco|Na sua próxima manutenção, pague o custo de novo ou a sacrifique.
Epic||Pelo resto do jogo você não conjura mais mágicas, mas copia esta em cada manutenção sua.
Ripple||Ao conjurar, revele cartas do topo e conjure de graça as que tiverem o mesmo nome.
Split second||Enquanto estiver na pilha, ninguém pode conjurar nem ativar nada, a não ser mana.
Aura swap||Troque esta Aura por outra Aura da sua mão.
Changeling|Morfolóide|É de todos os tipos de criatura, sempre.
Devoid|Desprovido|É incolor, não importa o custo de mana.
Ascend||Com dez ou mais permanentes, você ganha a bênção da cidade pelo resto do jogo.
Level up||Na hora de um feitiço, pague para pôr um marcador de nível. Níveis maiores dão outros poderes.
Outlast||Na hora de um feitiço, pague e vire para pôr um marcador +1/+1 nela.
Increment||Ao conjurar uma mágica gastando mais mana que o poder ou a resistência dela, ganha um marcador +1/+1.
Exhaust||Esta habilidade só pode ser usada uma vez.
Power-up||Só pode ser usada uma vez. No turno em que o permanente entra, desconta o custo de mana dele.
Start your engines!||Sua velocidade começa em 1 e sobe 1 por turno seu em que um oponente perde vida, até 4.
Max speed||Só funciona quando a sua velocidade é 4.
Storied||Com três ou mais artefatos, Sagas ou lendários, você ganha uma história duradoura pelo resto do jogo.
Infinity||Só funciona depois que o permanente foi atrelado (Harness).
Read ahead||A Saga pode começar no capítulo que você quiser, pulando os anteriores.
Solved||Só funciona depois que o Caso é resolvido.
Living metal||No seu turno, este Veículo também é criatura.
Compleated||Se você pagou mana phyrexiano com vida, entra com menos lealdade: dois marcadores a menos por símbolo.
Hidden agenda||Antes do jogo, anote em segredo o nome de uma carta para esta conspiração.
Space sculptor||Divide as criaturas em três setores, alfa, beta e gama, que outros efeitos consultam.
Visit||Acontece quando o dado de visita da Atração cai em um número aceso.`;

const ACOES = `
Scry|Vidência|Olhe essa quantidade de cartas do topo. Ponha as que quiser no fundo e o resto no topo, na ordem que quiser.
Surveil|Vigiar|Olhe essa quantidade de cartas do topo. Ponha as que quiser no cemitério e o resto no topo.
Mill|Triturar|Ponha essa quantidade de cartas do topo do grimório no cemitério.
Fight|Lutar|As duas criaturas causam dano uma à outra, igual ao poder de cada uma.
Proliferate|Proliferar|Escolha quantos permanentes e jogadores quiser. Cada um ganha mais um de cada marcador que já tem.
Goad|Incitar|Até o seu próximo turno, a criatura precisa atacar, e atacar outro jogador que não você, se puder.
Populate|Povoar|Crie uma cópia de uma ficha de criatura sua.
Investigate|Investigar|Crie uma Pista, que você pode sacrificar por {2} para comprar uma carta.
Explore|Explorar|Revele o topo. Terreno vai para a mão. Se não for, ela ganha um marcador +1/+1 e a carta fica no topo ou vai ao cemitério.
Connive||Compre uma carta e descarte uma. Se descartou algo que não é terreno, ela ganha um marcador +1/+1.
Recruit||Compre uma carta e descarte uma. Se descartou algo que não é terreno, crie um Soldado 1/1.
Discover||Exile do topo até achar uma carta que não seja terreno com esse valor ou menos. Conjure de graça ou ponha na mão.
Manifest|Manifestar|Ponha a carta do topo virada para baixo como criatura 2/2. Se for criatura, pode desvirar pelo custo dela.
Manifest dread||Olhe as duas do topo. Manifeste uma e ponha a outra no cemitério.
Cloak||Ponha a carta virada para baixo como 2/2 com salvaguarda {2}. Se for criatura, pode desvirar pelo custo dela.
Amass||Ponha os marcadores +1/+1 no seu Exército. Se não tiver um, crie um 0/0 primeiro.
Incubate||Crie uma ficha Incubadora com esses marcadores +1/+1. Pague {2} para ela virar uma criatura.
Adapt|Adaptar|Se ela não tiver marcadores +1/+1, ganha essa quantidade.
Monstrosity||Se ainda não for monstruosa, ganha esses marcadores +1/+1 e fica monstruosa. Só uma vez.
Bolster||Ponha os marcadores +1/+1 na sua criatura com menor resistência.
Support||Ponha um marcador +1/+1 em até essa quantidade de criaturas.
Endure||Escolha: pôr esses marcadores +1/+1 nela ou criar um Espírito desse tamanho.
Blight||Ponha essa quantidade de marcadores -1/-1 em uma criatura sua.
Regenerate|Regenerar|Na próxima vez que ela seria destruída neste turno, em vez disso é virada, sai do combate e perde o dano.
Transform|Transformar|Vire a carta de dupla face para o outro lado.
Convert||Vire a carta para a outra face, igual a transformar.
Meld||Junte as duas cartas do par em uma só criatura gigante.
Detain||Até o seu próximo turno, não pode atacar, bloquear nem usar habilidades ativadas.
Suspect||A criatura ganha ameaçar e não pode bloquear.
Exert||Você pode forçá-la para ganhar um efeito, mas ela não desvira no seu próximo turno.
Learn||Descarte uma carta para comprar outra, ou pegue uma Lição de fora do jogo.
Behold||Revele da mão uma carta do tipo indicado ou escolha um permanente seu desse tipo.
Forage||Exile três cartas do seu cemitério ou sacrifique uma Comida.
Collect evidence||Exile do seu cemitério cartas que somem esse valor de mana ou mais.
Venture into the dungeon||Entre em uma masmorra ou avance uma sala. Cada sala tem um efeito.
The Ring tempts you||Escolha uma criatura para portar o Anel. A cada tentação o Anel fica mais forte, até quatro vezes.
Time travel||Ponha ou tire um marcador de tempo de cada permanente seu ou carta suspensa que quiser.
Clash||Você e um oponente revelam o topo. Vence quem tiver o maior valor de mana.
Fateseal||Como vidência, mas no grimório de um oponente.
Vote||Cada jogador, em ordem, escolhe uma das opções indicadas.
Face a villainous choice||O jogador escolhe uma das duas opções ruins e sofre o que ela diz.
Open an Attraction||Ponha em campo a carta do topo do seu deck de Atrações.
Harness||Marca o permanente como atrelado, o que libera a habilidade com o símbolo de infinito.
Airbend||Exile. Enquanto estiver exilado, o dono pode conjurá-lo por {2}.
Earthbend||Um terreno seu vira criatura 0/0 com ímpeto e ganha esses marcadores +1/+1. Se morrer ou for exilado, volta virado.
Waterbend||Ao pagar este custo, cada artefato ou criatura que você virar paga {1}.
Heal||Remove o dano marcado no permanente.
Empower Jace||Se não tiver uma ficha de Jace, crie uma. Depois ponha esses marcadores de lealdade nela.
Assimilate||Ganhe o controle do permanente, com um marcador +1/+1. Ele vira uma criatura artefato Borg.
Double||Some ao valor ele mesmo: poder 3 dobrado vira +3/+0.
Triple||Some ao valor o dobro dele: poder 3 triplicado vira +6/+0.`;

const EFEITOS = `
Landfall||Acontece sempre que um terreno entra sob seu controle.
Threshold||Melhora se você tem sete ou mais cartas no cemitério.
Delirium||Melhora se há quatro ou mais tipos de carta no seu cemitério.
Metalcraft||Melhora se você controla três ou mais artefatos.
Hellbent||Melhora se você não tem cartas na mão.
Ferocious||Melhora se você controla uma criatura com poder 4 ou mais.
Formidable||Melhora se suas criaturas somam poder 8 ou mais.
Coven||Melhora se você controla três ou mais criaturas com poderes diferentes.
Domain||Conta quantos tipos básicos de terreno você controla, de 0 a 5.
Converge||Conta quantas cores de mana você usou para conjurar.
Adamant||Melhora se você gastou três ou mais manas da mesma cor indicada.
Morbid||Melhora se uma criatura morreu neste turno.
Revolt||Melhora se um permanente seu saiu do campo neste turno.
Raid||Melhora se você atacou neste turno.
Celebration||Melhora se dois ou mais permanentes que não são terrenos entraram sob seu controle neste turno.
Constellation||Acontece quando um encantamento entra sob seu controle.
Eerie||Acontece quando um encantamento seu entra ou quando você desbloqueia por completo uma Sala.
Heroic||Acontece quando você conjura uma mágica que tem esta criatura como alvo.
Valiant||Acontece na primeira vez por turno em que ela vira alvo de algo seu.
Magecraft||Acontece quando você conjura ou copia uma instantânea ou feitiço.
Enrage||Acontece quando a criatura sofre dano.
Battalion||Acontece quando ela ataca com pelo menos outras duas criaturas.
Pack tactics||Acontece ao atacar com criaturas que somam poder 6 ou mais.
Alliance||Acontece quando outra criatura entra sob seu controle.
Inspired||Acontece quando a criatura é desvirada.
Undergrowth||Conta as criaturas no seu cemitério.
Descend 4||Melhora se há quatro ou mais cartas permanentes no seu cemitério.
Fathomless descent||Conta as cartas permanentes no seu cemitério.
Corrupted||Melhora se um oponente tem três ou mais marcadores de veneno.
Lieutenant||Melhora se você controla o seu comandante.
Eminence||Funciona mesmo com o comandante ainda na zona de comando.
Imprint||Exila uma carta para que esta use as características ou o texto dela.
Channel||Descarte da mão, pagando o custo, para usar o efeito.
Bloodrush||Descarte da mão para dar o tamanho e as habilidades dela a um atacante.
Chroma||Conta símbolos de mana da cor indicada nos custos.
Fateful hour||Melhora se você tem 5 de vida ou menos.
Spell mastery||Melhora se há duas ou mais instantâneas ou feitiços no seu cemitério.
Addendum||Melhora se você conjurar na sua fase principal.
Tempting offer||Você ganha o efeito. Cada oponente que aceitar também ganha, e você repete por cada um.
Will of the council||Os jogadores votam, e vence a opção com mais votos.
Council's dilemma||Os jogadores votam, e cada voto tem efeito.
Parley||Cada jogador revela a carta do topo, e o efeito conta as que não são terrenos.
Join forces||Todos os jogadores podem pagar mana para aumentar o efeito.
Strive||Pague o custo extra para cada alvo além do primeiro.
Survival||Acontece na sua segunda fase principal se a criatura estiver virada.
Flurry||Acontece quando você conjura a sua segunda mágica no turno.
Renew||Exile do cemitério, pagando o custo, para pôr marcadores em uma criatura.
Grandeur||Descarte outra carta com o mesmo nome para usar o efeito.
Radiance||Afeta o alvo e tudo que tenha uma cor em comum com ele.
Sweep||Devolva terrenos do tipo indicado para a mão. O efeito cresce com cada um.
Rally||Acontece quando esta ou outro Aliado entra sob seu controle.
Cohort||Vire esta e outro Aliado seu para usar o efeito.
Void||Melhora se um permanente que não é terreno saiu do campo neste turno ou se alguém conjurou com Warp.`;

const TERMOS = `
Commander tax|Taxa de comandante|Cada vez que você conjura o comandante da zona de comando, a próxima custa {2} a mais.
Commander damage|Dano de comandante|Quem sofre 21 ou mais de dano de combate do mesmo comandante perde o jogo.
Color identity|Identidade de cor|São as cores do custo e dos símbolos no texto. Só entram no deck cartas dentro das cores do comandante.
Command zone|Zona de comando|Onde o comandante começa. Se ele morrer ou for exilado, você pode devolvê-lo para lá.
Summoning sickness|Enjoo de invocação|A criatura não ataca nem usa {T} se não está com você desde o começo do seu turno. Ímpeto ignora isso.
Stack|Pilha|Mágicas e habilidades esperam aqui. A última a entrar é a primeira a resolver.
Priority|Prioridade|A vez de agir. Algo só resolve quando todos passam sem responder.
State-based actions|Ações baseadas no estado|Checagens automáticas, como criatura com resistência 0 ou jogador com 0 de vida.
Legend rule|Regra das lendas|Se você controla dois lendários com o mesmo nome, fica com um e o outro vai para o cemitério.
Mana value|Valor de mana|O total de mana do custo. Fora da pilha, X vale 0.
Token|Ficha|Permanente que não é uma carta. Se sair do campo, deixa de existir.
Treasure|Tesouro|Artefato: vire e sacrifique para gerar um mana de qualquer cor.
Clue|Pista|Artefato: pague {2} e sacrifique para comprar uma carta.
Food|Comida|Artefato: pague {2}, vire e sacrifique para ganhar 3 de vida.
Blood|Sangue|Artefato: pague {1}, vire, descarte uma carta e sacrifique para comprar uma carta.
Map|Mapa|Artefato: pague {1}, vire e sacrifique para uma criatura sua explorar, na hora de um feitiço.
Powerstone||Artefato: gera um {C}, que não pode pagar mágicas que não sejam de artefato.
Energy|Energia|Marcadores {E} que você junta e gasta para pagar efeitos.
Poison|Veneno|Com dez marcadores de veneno, o jogador perde. Em Commander também são dez.
Rad counter||No começo da sua fase principal, triture um por marcador. Cada carta que não for terreno custa 1 de vida e tira um.
Shield counter||Se o permanente sofreria dano ou seria destruído, em vez disso perde este marcador.
Stun counter||Se o permanente fosse desvirar, em vez disso perde um destes marcadores.
Monarch|Monarca|No fim do seu turno, compra uma carta. Quem causar dano de combate ao monarca toma a coroa.
Initiative||Quem tem avança na masmorra Undercity na sua manutenção. Perde para quem lhe causar dano de combate.
City's blessing|Bênção da cidade|Você ganha ao ter dez permanentes e nunca perde.
Day and night|Dia e noite|Anoitece se alguém passa o turno sem conjurar. Amanhece se alguém conjura duas mágicas no próprio turno.
Emblem|Emblema|Efeito que fica na zona de comando e não pode ser removido.
Saga||Ganha um marcador por turno e faz o capítulo correspondente. Depois do último, é sacrificada.
Vehicle|Veículo|Artefato que só vira criatura quando é tripulado.
Battle|Batalha|Entra com marcadores de defesa e pode ser atacada. No tipo Cerco, ao zerar, você conjura o verso de graça.
Phyrexian mana|Mana phyrexiano|Cada símbolo pode ser pago com mana da cor ou com 2 de vida.
Colorless|Incolor|Não tem cor. O símbolo {C} só pode ser pago com mana incolor.
Mulligan||Troque a mão por outra de sete e ponha no fundo uma carta por troca. Com três ou mais jogadores, a primeira é grátis.
Sacrifice|Sacrificar|Ponha um permanente seu no cemitério. Ignora indestrutível e regeneração.
Destroy|Destruir|Mande o permanente para o cemitério. Indestrutível e regeneração evitam.
Exile|Exilar|Tire a carta do jogo. Em geral não volta.
Counter a spell|Anular|A mágica sai da pilha sem fazer nada e vai para o cemitério.
Dies|Morrer|Quando uma criatura vai do campo para o cemitério.
Enters|Entrar|Quando o permanente chega ao campo de batalha, não importa como.`;

const COMUNS = ['Flying', 'Reach', 'Trample', 'Haste', 'Vigilance', 'Deathtouch', 'Lifelink', 'First strike', 'Double strike', 'Menace', 'Hexproof', 'Ward', 'Indestructible', 'Protection', 'Defender', 'Flash', 'Prowess', 'Equip', 'Enchant', 'Scry', 'Surveil', 'Mill', 'Fight', 'Goad', 'Proliferate'];
const ING = new Map(EM_INGLES.trim().split('\n').map((l) => l.split('|')));
const le = (t, g) => t.trim().split('\n').map((l) => { const [en, pt, def] = l.split('|'); const def_en = ING.get(en) || def; return { en, pt, def, def_en, g, b: semAcento(en + ' ' + pt), k: semAcento(en), p: semAcento(pt), d: semAcento(def + ' ' + def_en) }; });
export const PALAVRAS = [...le(HABILIDADES, 'hab'), ...le(ACOES, 'acao'), ...le(EFEITOS, 'efeito'), ...le(TERMOS, 'termo')].sort((a, b) => a.k.localeCompare(b.k));
export const GRUPOS_P = [['', 'Tudo'], ['hab', 'Habilidades'], ['acao', 'Ações'], ['efeito', 'Condições'], ['termo', 'Termos']];
// nome e explicação no idioma da bandeira; o outro nome vem ao lado, quando existe
export const nomeDe = (x, l) => l === 'pt' && x.pt ? x.pt : x.en;
export const outroNome = (x, l) => { const o = l === 'pt' ? x.en : x.pt; return x.pt && semAcento(x.pt) !== x.k ? o : ''; };
export const explica = (x, l) => l === 'pt' ? x.def : x.def_en;
const mapa = new Map(PALAVRAS.map((x) => [x.k, x]));
export const comuns = COMUNS.map((n) => mapa.get(semAcento(n)));
const ANDAR = /^(plains|island|swamp|mountain|forest|desert|legendary land|nonbasic land)walk$/;
export const palavra = (n) => { const k = semAcento(n); return mapa.get(k) || (ANDAR.test(k) ? mapa.get('landwalk') : / cycling$|cycling$/.test(k) ? mapa.get('cycling') : /^hexproof from/.test(k) ? mapa.get('hexproof') : /^protection from/.test(k) ? mapa.get('protection') : /^partner with/.test(k) ? mapa.get('partner with') : undefined); };
// nome igual vem antes, depois começo, depois meio, e por último o texto da explicação
export function procurar(q, g = '', lg = 'en') {
  const n = semAcento(q).trim(), raiz = n.length > 4 ? n.replace(/(ar|er|ir)$/, '') : n, l = g ? PALAVRAS.filter((x) => x.g === g) : PALAVRAS; if (!n) return lg === 'pt' ? l.slice().sort((a, b) => nomeDe(a, lg).localeCompare(nomeDe(b, lg), 'pt')) : l;
  const nota = (x) => [x.k, x.p].includes(n) ? 0 : x.k.startsWith(n) || (x.p && x.p.startsWith(n)) ? 1 : (' ' + x.b).includes(' ' + n) ? 2 : x.b.includes(n) ? 3 : n.length > 2 && (' ' + x.d).includes(' ' + raiz) ? 4 : 9;
  return l.map((x) => [nota(x), x]).filter((x) => x[0] < 9).sort((a, b) => a[0] - b[0] || comuns.includes(b[1]) - comuns.includes(a[1]) || a[1].k.localeCompare(b[1].k)).map((x) => x[1]);
}
