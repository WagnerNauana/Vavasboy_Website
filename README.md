# Vava's Boy — Website / EPK

Projeto estático refatorado a partir do ficheiro `VAVAS BOY 3.html`.

## Estrutura

- `index.html` — conteúdo e estrutura semântica.
- `styles.css` — identidade visual, layout e responsividade.
- `script.js` — tema, galerias, catálogo dinâmico, player, carrosséis e interações.
- `data/catalog.json` — catálogo manual de reserva (fallback local).
- `api/catalog.js` — lógica central do catálogo (Spotify oEmbed, SoundCloud RSS e YouTube).
- `netlify/functions/catalog.cjs` — endpoint serverless publicado em `/api/catalog`.
- `netlify/functions/catalog-refresh.mjs` — aquecimento diário da cache às 03:00 UTC.
- `netlify.toml` — publicação, encaminhamento da API e agendamento no Netlify.
- `build.js` — cria `dist/` com apenas os ficheiros públicos do website.
- `.env.example` — nomes das credenciais necessárias (sem segredos).
- `AUTOMATIC-CATALOG-SETUP.md` — guia para ligar as APIs.
- `assets/favicon.svg` — favicon inicial.
- `assets/images/` — fotografias e capas do artista.
- `assets/audio/` — prévias MP3 autorizadas.

## Abrir no VS Code (Windows 11)

1. Extrai o ZIP para uma pasta, por exemplo `C:\Users\SEU_UTILIZADOR\Projects\vavas-boy-site`.
2. Abre o VS Code.
3. Escolhe **File → Open Folder** e seleciona `vavas-boy-site`.
4. Instala a extensão **Live Server** (Ritwick Dey), se ainda não estiver instalada.
5. Clica com o botão direito em `index.html` e escolhe **Open with Live Server**.
6. O browser abre uma versão local. Cada vez que guardares HTML, CSS ou JS, o browser atualiza.

## Antes de publicar — checklist obrigatório

1. Procura no VS Code `[` e `]` (Ctrl+Shift+F) para encontrar os placeholders.
2. Os seis links sociais oficiais (Instagram, TikTok, YouTube, Spotify, SoundCloud e Beatport) estão configurados; confirma-os antes da publicação.
3. Substitui imagens de demonstração e placeholders por fotografias e capas autorizadas.
4. Atualiza os locais de gravação e as tracklists das Live Sessions.
5. Em `script.js`, substitui os três valores `audioUrl` por URLs HTTPS reais ou caminhos locais.
6. Adiciona o PDF real do Technical Rider e confirma os direitos de acesso aos downloads.
7. Escreve uma política de privacidade verdadeira e avalia a necessidade de consentimento para cookies não essenciais.
8. Testa em telemóvel, tablet e desktop; testa links, áudio, galeria, tema e teclado.
9. Configura as variáveis de ambiente no Netlify antes de depender das integrações externas.

## Nota sobre o player

O player foi corrigido para não gerar tons artificiais quando falta um MP3. Sem um ficheiro de áudio real, informa que a prévia ainda não foi adicionada. O progresso acompanha a duração real do áudio.

## Catálogo automático

A estrutura de catálogo automático está adaptada para Netlify. O feed RSS público do SoundCloud já está configurado; não exige Artist Pro. Para ativar a leitura do YouTube, segue `AUTOMATIC-CATALOG-SETUP.md` e adiciona as variáveis de ambiente no painel Netlify. A pré-visualização local usa `data/catalog.json` como catálogo de reserva. Spotify e Beatport continuam com links manuais até existir acesso autorizado às respetivas integrações.

## Publicação

O website é publicado no Netlify. O endpoint `/api/catalog` é executado por uma Netlify Function; a função programada faz um aquecimento diário da cache às 03:00 UTC. Os formulários Booking e Newsletter usam Netlify Forms para registar submissões no painel do site depois da publicação. A captura e as notificações por email ainda precisam de ser confirmadas num teste online; consulta `NETLIFY-FORMS-SETUP.md`.

## Importante

O projeto ainda contém placeholders de conteúdo. Não publiques até os substituíres e confirmares todos os links, contactos, imagens, direitos de utilização e textos legais.


### YouTube channel integration

The public channel feed is configured with Channel ID `UCNXRmdlR6Wgqtr7WoaWwHaw`; recent uploads are read server-side without an API key. Clear DJ-set terms in video titles route videos to Live Sessions. The special Releases tab is not directly scraped.


### Spotify and Beatport

Spotify artist ID is configured as `7z0nOANRdNKF9EdNbrQvAo`; optional server-side API import is available through `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET`. Existing Spotify links work without API credentials. Beatport links are retained in the curated catalogue; automatic API ingestion awaits official API approval.


## Development checks

Run `npm test` to execute the catalogue classification and cross-platform merge tests. Run `npm run check` for JavaScript syntax checks. YouTube uploads are classified into releases, DJ sets, or unclassified; unrelated uploads are not automatically added to the music catalogue.


## Bookings

The booking section displays `vavasboy111@gmail.com` and includes a Netlify Forms enquiry form. On the deployed Netlify site, valid submissions are POSTed to Netlify Forms and stored in the site's Forms dashboard. To receive booking enquiries by email, enable a Netlify form notification addressed to `vavasboy111@gmail.com`. This capture and notification flow has not yet been verified on the live deployment.


## Newsletter / Updates

The newsletter form records the visitor's email and consent as a separate Netlify Forms submission on the deployed site. This is **not** an active mailing-list subscription: no campaign, welcome email, or automated newsletter delivery is configured. Connect a mailing-list provider and implement confirmed opt-in and unsubscribe handling before sending marketing emails.


## Estado após auditoria pré-publicação

- A secção Playlist Oficial está temporariamente fora da navegação e da página até existir uma playlist real.
- O cartão de agência e o telefone foram retirados até serem fornecidos contactos confirmados; o email direto permanece ativo.
- Os botões de prévia de áudio ficam desativados até serem adicionados ficheiros MP3 autorizados.
- Os links legais não são apresentados como políticas concluídas: a política de privacidade e a avaliação de cookies devem ser preparadas antes da publicação.
- `presskit-config.js` é a única fonte de verdade para imagens e links do Press Kit.
- O catálogo de reserva usa rótulos neutros para álbuns cujos títulos dependem da resposta real do Spotify oEmbed.
- As integrações de SoundCloud RSS e YouTube dependem da configuração das variáveis de ambiente no Netlify; os testes locais não comprovam conectividade externa.


## Publicação no Netlify

1. O repositório deve usar a branch `main`.
2. Netlify deve ler `netlify.toml`; comando de build `npm run build`; diretório publicado `dist`; funções em `netlify/functions`.
3. A função `catalog` é encaminhada para `/api/catalog`.
4. A função agendada `catalog-refresh` executa diariamente às 03:00 UTC e aquece a cache do endpoint.
5. Configura as variáveis de ambiente necessárias em Project configuration → Environment variables e faz novo deploy. Nunca coloques segredos no GitHub.
6. O build copia apenas HTML, CSS, JS público, `assets/` e `data/` para `dist/`; o código server-side e os testes não são publicados como ficheiros estáticos.

Executa `npm test`, `npm run check` e `npm run build` antes de publicar. Os testes locais não comprovam a disponibilidade das APIs externas.


## Intended temporary website address
The artist selected `https://vavasboy.netlify.app/`. The Netlify site itself must be renamed to `vavasboy` in the dashboard if that site name is available; the code configuration alone does not reserve or activate the subdomain.
