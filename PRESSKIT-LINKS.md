# Vava’s Boy — Ligações do Press Kit

Edita apenas `presskit-config.js` para alterar ou adicionar fotografias e documentos.

| Campo | Utilização |
|---|---|
| hero | Fotografia principal no topo da homepage |
| biography | Retrato na biografia |
| djSets | Reservado para DJ Sets / Live Sessions |
| pressPhoto01 … pressPhoto06 | Galeria de imprensa (campos vazios ocultos) |
| logo | Logótipo oficial (guardado para integração visual posterior) |
| technicalRider | Rider técnico (reservado) |
| promoPack | Promo Pack (reservado) |
| pressKitFolder | Botão de acesso ao Press Kit completo |

O código transforma links individuais de fotografias do Dropbox de `dl=0` em `raw=1` para os mostrar no website. Isto depende da disponibilidade, das permissões de partilha e do comportamento do Dropbox; não foi possível testar o carregamento real das fotografias neste ambiente. Para produção, recomenda-se alojar imagens otimizadas nos assets do website ou numa CDN autorizada.

O logótipo fornecido é a variante preta; antes de aplicá-lo sobre fundo escuro deve ser preparada uma versão clara.

Os links `djSets`, `technicalRider` e `promoPack` permanecem por preencher.
