# Revisão de Terraform com o Claude: resumo

Exemplo de hands-on para a seção de casos de uso (DevOps e managers).
Slide correspondente: `#uc-terraform` em `docs/claude-crash-course-pt-BR.html`.

## Arquivos

- `main.tf`: Terraform com falhas plantadas de propósito. Não aplique.
- `review-output.md`: a resposta esperada do Claude, para mostrar se a demo ao vivo falhar.

## Como rodar a demo (3 minutos)

1. Abra o `main.tf` e cole no Claude (ou, no Claude Code, peça: "revise examples/terraform-review/main.tf").
2. Pergunte: "o que tem de errado aqui?".
3. Mostre que ele ordena por gravidade e propõe a correção de cada item.
4. Opcional: "gere a versão corrigida" e rode `terraform validate` como verificação.

## O que está plantado

| Gravidade | Problema | Correção |
|---|---|---|
| Crítico | Banco com `publicly_accessible = true` | Banco em subnet privada |
| Crítico | Bucket S3 público com policy `Principal = "*"` | Bloqueio de acesso público ligado, sem policy pública |
| Crítico | Senha do banco escrita no código | `manage_master_user_password` ou variável `sensitive` |
| Alto | SSH (22) aberto para `0.0.0.0/0` | IP da VPN/bastion ou SSM Session Manager |
| Médio | `storage_encrypted = false` e `skip_final_snapshot = true` | Criptografia ligada e snapshot final |

Extras que o Claude costuma apontar: falta de tags, bucket sem versionamento.

## Para quem é

- **Júnior**: aprende o porquê de cada risco. Pergunte "por que esse security group é perigoso?".
- **Sênior**: ganha velocidade. Pega o que escapa num PR grande (tag faltando, IAM largo demais).
- **Manager**: vê o risco evitado, já priorizado por gravidade, sem precisar ler HCL.

## Outros exemplos para a live

- **DevOps**: colar o log de um deploy que falhou e perguntar "o que quebrou?"; o Claude aponta a linha e sugere o ajuste no pipeline.
- **Manager**: colar a transcrição de uma reunião e pedir "decisões, responsáveis e prazos"; sai uma ata pronta para o time.
- **Manager**: relatório semanal a partir das issues e PRs da semana.

## Para levar ao dia a dia

- Rodar a revisão em todo PR de infraestrutura com `claude -p` no CI, com `--allowedTools` restrito.
- Uma skill `terraform-review` com o checklist do time e `terraform validate` como verificação no final.
- O Claude revisa e propõe; uma pessoa aprova e aplica.
