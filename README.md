# Vava's Boy — Website / EPK

Projeto estático refatorado a partir do ficheiro `VAVAS BOY 3.html`.

## Estrutura

- `index.html` — conteúdo e estrutura semântica.
- `styles.css` — identidade visual, layout e responsividade.
- `script.js` — tema, galerias, catálogo dinâmico, player, carrosséis e interações.
- `data/catalog.json` — catálogo manual de reserva (fallback local).
- `api/catalog.js` — integração server-side via SoundCloud RSS público + YouTube.
- `vercel.json` — atualização programada diária e cache com revalidação de seis em seis horas.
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
2. Os seis links sociais oficiais (Instagram, TikTok, YouTube, Spotify, SoundCloud e Beatport) já estão configurados no topo do website. Confirma-os antes da publicação.
3. Substitui as imagens de demonstração por fotografias e capas autorizadas, preferencialmente WebP/AVIF, com dimensões adequadas.
4. Atualiza os locais de gravação e as tracklists das Live Sessions.
5. Em `script.js`, substitui os três valores `audioUrl` por URLs HTTPS reais ou caminhos locais, por exemplo `assets/audio/want-you-preview.mp3` (o player aceita URLs HTTPS e caminhos relativos dentro do projeto).
6. Preenche o email de booking, telefone/WhatsApp e links da agência.
7. Adiciona o PDF real do Technical Rider e confirma os direitos de acesso aos downloads.
8. Escreve uma política de privacidade verdadeira. Só apresenta preferências de cookies se implementares efetivamente consentimento para cookies não essenciais.
9. Testa em telemóvel, tablet e desktop; testa links, áudio, galeria, tema e teclado.
10. Só depois configura domínio, GitHub e Vercel.

## Nota sobre o player

O player foi corrigido para não gerar tons artificiais quando falta um MP3. Sem um ficheiro de áudio real, informa que a prévia ainda não foi adicionada. O progresso acompanha a duração real do áudio.

## Catálogo automático

A estrutura de catálogo automático está preparada para Vercel. O feed RSS público do SoundCloud já está configurado; não exige Artist Pro. Para ativar a leitura do YouTube, segue `AUTOMATIC-CATALOG-SETUP.md` e adiciona as variáveis de ambiente no painel Vercel. A pré-visualização local usa `data/catalog.json` como catálogo de reserva. Spotify e Beatport continuam com links manuais até existir acesso autorizado às respetivas integrações.

## Publicação

O website pode ser publicado em Vercel; as funções de API e a atualização programada dependem do ambiente Vercel. Não inclui backend, painel de administração nem formulário de booking com envio para servidor. O botão de email deve usar um endereço real; para receber formulários sem abrir o cliente de email, será necessário integrar um serviço de formulários ou backend.

## Importante

O projeto ainda contém placeholders de conteúdo. Não publiques até os substituíres e confirmares todos os links, contactos, imagens, direitos de utilização e textos legais.


### YouTube channel integration

The public channel feed is configured with Channel ID `UCNXRmdlR6Wgqtr7WoaWwHaw`; recent uploads are read server-side without an API key. Clear DJ-set terms in video titles route videos to Live Sessions. The special Releases tab is not directly scraped.


### Spotify and Beatport

Spotify artist ID is configured as `7z0nOANRdNKF9EdNbrQvAo`; optional server-side API import is available through `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET`. Existing Spotify links work without API credentials. Beatport links are retained in the curated catalogue; automatic API ingestion awaits official API approval.


## Development checks

Run `npm test` to execute the catalogue classification and cross-platform merge tests. Run `npm run check` for JavaScript syntax checks. YouTube uploads are classified into releases, DJ sets, or unclassified; unrelated uploads are not automatically added to the music catalogue.


## Bookings

The booking section displays `vavasboy111@gmail.com` and includes an enquiry form. On submission, the form validates the required fields and opens the visitor's configured email application with a pre-filled message addressed to the booking email. It does **not** send or store submissions on a server. For automatic delivery without requiring the visitor's email app, configure a trusted email provider and server-side endpoint before launch.


## Newsletter / Updates

The newsletter section currently validates an email address and opens a pre-filled email to `vavasboy111@gmail.com`. It does not store addresses or subscribe visitors automatically. Connect an email marketing provider or a server-side subscription endpoint before describing this as an active mailing list.


## Estado após auditoria pré-publicação

- A secção Playlist Oficial está temporariamente fora da navegação e da página até existir uma playlist real.
- O cartão de agência e o telefone foram retirados até serem fornecidos contactos confirmados; o email direto permanece ativo.
- Os botões de prévia de áudio ficam desativados até serem adicionados ficheiros MP3 autorizados.
- Os links legais não são apresentados como políticas concluídas: a política de privacidade e a avaliação de cookies devem ser preparadas antes da publicação.
- `presskit-config.js` é a única fonte de verdade para imagens e links do Press Kit.
- O catálogo de reserva usa rótulos neutros para álbuns cujos títulos dependem da resposta real do Spotify oEmbed.
- As integrações de SoundCloud RSS e YouTube dependem da configuração das variáveis de ambiente no Vercel; os testes locais não comprovam conectividade externa.
