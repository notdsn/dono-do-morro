# Dono do Morro (v2)

Jogo de estratégia para celular (PWA) no mapa real do Rio de Janeiro. Você começa com uma boca numa comunidade independente. Daí monta a tropa, paga o arrego dos batalhões e cresce até virar Rei do Rio. Também dá para assumir uma facção, a milícia ou a polícia.

Jogar: https://notdsn.github.io/dono-do-morro/
Versão antiga (v1, estilo WAR): https://notdsn.github.io/dono-do-morro/v1/

## Dados reais
- Mapa: Leaflet 1.9.4, com as imagens de satélite da Esri World Imagery e as camadas de ruas e nomes da Esri. Também há uma opção de mapa de ruas da CARTO/OpenStreetMap.
- Limites das favelas: IPP/Data.Rio, "Limites de Favelas 2022". São 1.072 favelas, agrupadas por complexo. A Maré e o Alemão foram divididos nas suas comunidades principais.
- Região metropolitana: IBGE, Aglomerados Subnormais 2019 (Niterói, São Gonçalo e Baixada).
- Cidade de Deus, Vila Kennedy, Cidade Alta: OpenStreetMap/Nominatim. A área da Cidade Alta é aproximada.
- Batalhões da PMERJ: as sedes são aproximadas.
- O mapa tem 220 territórios. Para gerar os dados, rode `tools/build_v2.py`.

## Ficção
Facções, chefes e acontecimentos são inventados. Só são reais os nomes e limites das comunidades e os números dos batalhões. O jogo não faz apologia ao crime.

## Arquivos
- `js/territorios.js`: dados gerados
- `js/dados.js`: armas, equipe e facções
- `js/motor.js`: regras, IA e polícia
- `js/mapa.js`: mapa Leaflet
- `js/ui.js`: interface
- Imagens: `img/armas`, `img/obj`, `img/chefes2` e `img/fundo.webp`. São imagens geradas para o jogo.
