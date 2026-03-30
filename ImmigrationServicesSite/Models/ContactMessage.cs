namespace ImmigrationServicesSite.Models;

// DTO simples que representa os campos do formulário de contato.
// Usado para binding em endpoints mínimos (minimal APIs) com [FromForm].
public class ContactMessage
{
    // Nome completo do remetente
    public string Name { get; set; } = string.Empty;

    // Endereço de e-mail do remetente
    public string Email { get; set; } = string.Empty;

    // Telefone de contato (opcional mas atualmente requerido no frontend)
    public string Phone { get; set; } = string.Empty;

    // Mensagem / descrição da questão jurídica
    public string Message { get; set; } = string.Empty;
}
