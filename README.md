# 121 Immigra Services Group LLC — README do projeto

Este repositório contém um site estático + backend mínimo (Razor Pages + minimal API) para o formulário de contato.

Resumo rápido
- Projeto: `ImmigrationServicesSite` (Razor Pages, .NET 8)
- Endpoint do formulário: `POST /api/contact`
- Campos esperados (envio via `FormData`): `name`, `email`, `phone`, `message`
- Frontend envia via JavaScript em `wwwroot/js/site.js`
- Se SMTP não estiver configurado o backend grava a mensagem em `App_Data/contact_YYYYMMDD_HHMMSS.txt` (fallback)

Arquivos principais
- `Pages/Index.cshtml` — marcação da página (header, hero, serviços, contato, rodapé).
- `wwwroot/js/site.js` — scripts front-end (envio do formulário, traduções, interações).
- `wwwroot/css/site.css` — estilo e layout (variável `--header-height` usada para offset do header fixo).
- `Program.cs` — minimal API para receber e processar o formulário.
- `Models/ContactMessage.cs` — DTO usado pelo endpoint (`[FromForm]`).
- `appsettings.json` — configuração (placeholder SMTP incluso).

1) Substituir informações visíveis (nome do escritório, textos, etc.)
- Nome/identidade visual (onde aparecer no HTML): editar `Pages/Index.cshtml`.
  - Logo/título: elemento com `id="logo-name"` e texto inicial. Altere para o nome real.
  - Texto de carregamento: `id="loading-title"`.
  - Texto no rodapé: `footer` / `#footer-title`.
- Traduções multi-idioma: em `wwwroot/js/site.js` há o objeto `translations` (chaves `en`, `pt`, `es`). Atualize os textos para cada idioma conforme necessário.

2) Configurar envio de e‑mail (SMTP)
Opções para configurar credenciais (não comite credenciais em repositórios públicos):

A) (rápido, não recomendado) editar `appsettings.json`
- Localize a seção `Smtp` e substitua os placeholders por valores reais:

```json
"Smtp": {
  "Host": "smtp.seuprovedor.com",
  "Port": 587,
  "EnableSsl": true,
  "Username": "seu-usuario",
  "Password": "sua-senha-ou-app-password",
  "From": "no-reply@seudominio.com",
  "To": "reception@seudominio.com"
}
```

B) Recomendado para desenvolvimento: `dotnet user-secrets`
1. No terminal PowerShell, abra a pasta do projeto (`.csproj`).
2. Execute:

```powershell
dotnet user-secrets init
dotnet user-secrets set "Smtp:Host" "smtp.seuprovedor.com"
dotnet user-secrets set "Smtp:Port" "587"
dotnet user-secrets set "Smtp:EnableSsl" "true"
dotnet user-secrets set "Smtp:Username" "seu-usuario"
dotnet user-secrets set "Smtp:Password" "sua-senha"
dotnet user-secrets set "Smtp:From" "no-reply@seudominio.com"
dotnet user-secrets set "Smtp:To" "reception@seudominio.com"
```

C) Produção: variáveis de ambiente (Windows PowerShell)
- Exemplo (sessão atual):

```powershell
$env:Smtp__Host = 'smtp.seuprovedor.com'
$env:Smtp__Port = '587'
$env:Smtp__EnableSsl = 'true'
$env:Smtp__Username = 'seu-usuario'
$env:Smtp__Password = 'sua-senha'
$env:Smtp__From = 'no-reply@seudominio.com'
$env:Smtp__To = 'reception@seudominio.com'
```
- Para persistir em Windows: use `setx` (atenção: modifica ambiente do usuário e exige nova sessão):

```powershell
setx Smtp__Host "smtp.seuprovedor.com"
setx Smtp__Username "seu-usuario"
setx Smtp__Password "sua-senha"
```

Observações sobre provedores comuns
- Gmail: use `smtp.gmail.com`, porta `587`, `EnableSsl=true`. Se usar conta Google, gere um *App Password* ou configure OAuth/SendGrid (contas padrão podem bloquear login).
- Office365: `smtp.office365.com`, porta `587`, `EnableSsl=true`.
- Em produção prefira provedores como SendGrid/Mailgun e integração por API.

3) Como o backend decide enviar ou gravar em arquivo
- Se `Smtp:Host` faltar ou for um placeholder (`smtp.example.com`) o endpoint grava a mensagem em `App_Data`.
- Caso `Smtp:Host` esteja configurado corretamente, o código usa `SmtpClient` para enviar o e‑mail.

4) Reiniciar a aplicação
- Após alterar `appsettings.json` ou User Secrets/variáveis de ambiente, reinicie a aplicação no Visual Studio (F5).
- Durante depuração, hot-reload pode aplicar mudanças de front-end, mas reiniciar garante que as configurações do host sejam recarregadas.

5) Testar envio do formulário
- Pelo browser: preencha o formulário em `#contact` e envie. Mensagens de sucesso/erro são exibidas acima do formulário.
- Via curl (exemplo):

```powershell
curl -X POST "https://localhost:5001/api/contact" -F "name=Teste" -F "email=test@example.com" -F "phone=123456" -F "message=Mensagem de teste"
```

6) Local de fallback / verificação
- Mensagens gravadas por fallback estarão em `App_Data/` na raiz do projeto. Verifique os arquivos `contact_YYYYMMDD_HHMMSS.txt`.

7) Onde personalizar estilo/offset do header
- A variável CSS `--header-height` está em `wwwroot/css/site.css` no `:root`. Ajuste se seu header tiver altura diferente.
- Também existe `scroll-margin-top` aplicado a `section`, `.hero`, `.container` para que âncoras não fiquem escondidas atrás do cabeçalho fixo.

8) Traduções e textos multi-idioma
- O objeto `translations` em `wwwroot/js/site.js` contém os textos para `en`, `pt` e `es`. Atualize esses valores para alterar textos exibidos dinamicamente.

9) Segurança / Boas práticas
- Não comite senhas em repositórios.
- Use User Secrets em dev e variáveis de ambiente / Key Vault em produção.
- Em produção, prefira envio via API (SendGrid) em vez do `SmtpClient` local.

10) Problemas comuns e como diagnosticar
- Erro 500 no envio: verifique a saída do servidor (Output / logs) no Visual Studio; a API retorna `ProblemDetails` com `title`/`detail` que o frontend exibe.
- Nenhuma mensagem aparece no frontend: confirme que `wwwroot/js/site.js` está carregado (verifique console do navegador) e que a aplicação foi reiniciada após alterações no backend.

Contato / próximos passos
- Se quiser, eu posso:
  - Gerar um script PowerShell para automatizar a configuração via `dotnet user-secrets`.
  - Integrar um provedor (SendGrid) com exemplo de código.
  - Traduzir todo o conteúdo visível do site para português.


---
Gerado automaticamente — GitHub Copilot
