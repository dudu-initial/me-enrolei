# Ativação dos grupos compartilhados

Esta etapa exige um projeto Supabase. O site estático já está publicado; os arquivos desta pasta são o banco preparado para ele. O login, convites, votos e orçamento de grupo **não funcionam** até a configuração abaixo ser concluída.

1. Crie ou conecte um projeto Supabase gratuito. No SQL Editor, execute `schema.sql` e depois `catalogo.sql`. Não coloque a chave `service_role` no site.
2. Em Authentication → Email Templates, ajuste **Magic Link** e **Confirm signup** para mostrar `{{ .Token }}` no corpo. Isso entrega um PIN para contas existentes e novas. Consulte a [documentação oficial](https://supabase.com/docs/guides/auth/auth-email-passwordless).
3. Em Authentication → URL Configuration, adicione `https://dudu-initial.github.io/me-enrolei/` aos URLs autorizados. Confira a configuração de envio de e-mail e os limites gratuitos do projeto.
4. Em `backend-config.js`, informe a URL do projeto e a **publishable key** pública. Publique esse arquivo atualizado. A chave pública pode ficar no navegador porque o banco restringe o acesso com autenticação e políticas; nunca use uma chave secreta.
5. Teste com dois e-mails diferentes: crie o grupo, gere o convite para o segundo e-mail, entre pelo link, inicie rodada, vote em cada conta e confira um único resultado. Teste um voto repetido e acesso a grupo de terceiros.

Convites são links gerados para um e-mail específico; o app não envia e-mails de convite. O PIN é enviado pelo Supabase. As rodadas e orçamentos são compartilhados apenas entre membros autenticados. A lista de membros mostra os e-mails aos demais membros do mesmo grupo. O ranking de visitas do app continua local ao navegador e não é prova de comparecimento.

O sorteio é feito uma vez no banco quando se chega a `ceil(n/2)` votos. As opções da rodada vêm do catálogo de IDs conhecido pelo servidor, impedindo que um cliente envie um lugar de outra cidade. O número de participantes e o limiar ficam congelados ao iniciar. Uma pessoa que entra depois pode ver a rodada como membro, mas só vota na próxima. A chave pública e o código do frontend não substituem as regras de acesso SQL.
