<p align="center"><img src="arte/compartilhar.jpg" alt="Warrior: a Aurora partida" width="800"></p>

# Warrior: a Aurora partida

RPG de mundo aberto pintado à mão, em português, inglês, japonês e chinês, que roda direto no navegador do celular ou do computador.

Auren, capitão da guarda de Valdoro, anda por oito lugares para juntar os pedaços da Aurora, a luz que guardava o reino. No caminho aceita pedidos, caça monstros procurados, encontra companheiros, acha equipamento e sobe de nível.

## O que dá para jogar

- **Campanha**: a história de Auren, com seis heróis, oito classes para o capitão, vila que cresce e chefes escondidos.
- **Duelo**: um contra um ou dupla contra dupla, com 35 lutadores. Dá para desafiar um amigo por link ou lutar ao vivo.
- **Arena do Desafio**: ondas de monstros na roda do coliseu. Depois de cada onda, guarde as moedas do pote ou escolha uma de três bênçãos e arrisque mais uma. As moedas vão para a campanha.

## Jogar

**https://jaapa07.github.io/Warrior/**

Abre no navegador do celular ou do computador, sem instalar nada. No celular, use "Adicionar à Tela de Início" para jogar em tela cheia, com ícone próprio.

Para abrir uma cópia no seu computador:

```
python3 -m http.server 8080
```

Depois abra `http://localhost:8080`.

| | Celular | Teclado |
|---|---|---|
| Andar | arraste no lado esquerdo | W A S D ou setas |
| Atacar | botão da espada | F ou mouse |
| Esquivar | botão da bota | Espaço |
| Habilidades | três botões redondos | 1, 2, 3 |
| Supremo | botão grande quando brilhar | R |
| Poção | frasco | Q |
| Falar, abrir, colher | botão que aparece perto | E |
| Trocar de herói | retrato pequeno | Tab, Z, X, C |

O progresso fica salvo no próprio aparelho, em até 3 saves separados. Em Ajustes há um código para levar o jogo a outro aparelho.

## Como é feito

- `src/`: o código, sem bibliotecas. O desenho usa WebGL2 e a música é gerada na hora. Os efeitos misturam síntese com gravações de domínio público (`sons/`, créditos em `sons/CREDITOS.txt`).
- `src/dados/`: história, heróis, inimigos, itens e lugares.
- `arte/`: pinturas dos lugares em pedaços, quadros dos personagens, ícones e fontes.
- `medidas/`: onde cada quadro começa, por onde dá para andar e o que passa na frente do herói.
- `warrior.js`, `warrior.en.js`, `warrior.ja.js` e `warrior.zh.js`: o código já juntado em cada idioma. A página escolhe pelo idioma do aparelho ou pelo botão da abertura.
- `idiomas/`: os dicionários do português para o inglês, o japonês e o chinês. Texto novo sem tradução aparece em português; a montagem avisa os que sobraram sem uso.

Para mudar algo no código e juntar de novo:

```
npm install
npm run build
```

Cada envio para a `main` publica o jogo sozinho no GitHub Pages e na Vercel. O `warrior.js` precisa ir junto, já montado.

As pinturas e os personagens são do autor do jogo. As fontes Grenze e Grenze Gotisch têm licença SIL Open Font.
