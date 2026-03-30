using ImmigrationServicesSite.Models;
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);

// Adiciona serviços ao contêiner de injeção de dependência.
// Aqui registramos Razor Pages e habilitamos o explorador de endpoints
// para permitir binding de DTOs em endpoints mínimos (minimal APIs).
builder.Services.AddRazorPages();

// Habilita suporte a documentação/exploração de endpoints (útil para binding simples de DTOs)
builder.Services.AddEndpointsApiExplorer();

var app = builder.Build();

// Configura o pipeline HTTP.
// Em ambiente não-desenvolvimento, habilitamos um handler de exceção
// e HSTS para segurança adicional em produção.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Error");
    // O valor padrão do HSTS é 30 dias. Ajuste conforme necessário para produção.
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseStaticFiles();

app.UseRouting();

app.UseAuthorization();

app.MapRazorPages();

// Endpoint mínimo (Minimal API) para receber submissões do formulário de contato.
// Recebe dados via FormData (binding com [FromForm] no ContactMessage).
app.MapPost("/api/contact", async ([FromForm] ContactMessage contact, IConfiguration config, IWebHostEnvironment env) =>
{
    // Validação básica dos campos obrigatórios
    if (string.IsNullOrWhiteSpace(contact.Name) || string.IsNullOrWhiteSpace(contact.Email) || string.IsNullOrWhiteSpace(contact.Message))
    {
        return Results.BadRequest(new { error = "Nome, email e mensagem são obrigatórios." });
    }

    // Lê as configurações SMTP a partir do configuration (appsettings, user-secrets, env vars, etc.)
    var smtp = config.GetSection("Smtp");
    var host = smtp.GetValue<string>("Host");

    // Se o host apontar para um placeholder (ex.: smtp.example.com), tratamos como 'não configurado'
    var hostIsPlaceholder = string.IsNullOrWhiteSpace(host) || host.Contains("example", StringComparison.OrdinalIgnoreCase);

    try
    {
        if (!hostIsPlaceholder)
        {
            // envia o email via SmtpClient (adequado para testes e pequenos envios)
            using var message = new System.Net.Mail.MailMessage();
            var from = smtp.GetValue<string>("From") ?? "no-reply@example.com";
            var to = smtp.GetValue<string>("To") ?? from;
            message.From = new System.Net.Mail.MailAddress(from);
            message.To.Add(to);
            message.Subject = $"[Site Contact] {contact.Name} - {contact.Email}";
            message.Body = $"Name: {contact.Name}\nEmail: {contact.Email}\nPhone: {contact.Phone}\n\nMessage:\n{contact.Message}";

            using var client = new System.Net.Mail.SmtpClient(host, smtp.GetValue<int>("Port", 25));
            client.EnableSsl = smtp.GetValue<bool>("EnableSsl", false);
            var user = smtp.GetValue<string>("Username");
            var pass = smtp.GetValue<string>("Password");
            if (!string.IsNullOrEmpty(user)) client.Credentials = new System.Net.NetworkCredential(user, pass);

            // envio (pode lançar exceção em caso de erro de conexão/credenciais)
            await client.SendMailAsync(message);
        }
        else
        {
            // fallback: grava a mensagem em um arquivo dentro de App_Data para revisão local
            var folder = Path.Combine(env.ContentRootPath, "App_Data");
            Directory.CreateDirectory(folder);
            var file = Path.Combine(folder, $"contact_{DateTime.UtcNow:yyyyMMdd_HHmmss}.txt");
            var content = $"Name: {contact.Name}\nEmail: {contact.Email}\nPhone: {contact.Phone}\n\nMessage:\n{contact.Message}\n";
            await File.WriteAllTextAsync(file, content);
        }

        return Results.Ok(new { success = true });
    }
    catch (Exception ex)
    {
        // Em produção não retornar detalhes sensíveis. Aqui retornamos ProblemDetails com título e detalhes mínimos.
        return Results.Problem(detail: ex.Message, statusCode: 500, title: "Erro ao processar a solicitação.");
    }
});

app.Run();
