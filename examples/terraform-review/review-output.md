# Exemplo de resposta do Claude

Pergunta: "o que tem de errado aqui?", com o `main.tf` desta pasta colado.
A resposta real varia um pouco a cada vez; esta é a forma esperada.

---

**Revisão de segurança do Terraform**

Encontrei 5 problemas, sendo 3 críticos. Em ordem de gravidade:

**🔴 Crítico 1: banco de dados exposto na internet**
`aws_db_instance.principal` tem `publicly_accessible = true`. Qualquer pessoa pode tentar conectar no Postgres.
→ Use `publicly_accessible = false` e coloque o banco em subnet privada.

**🔴 Crítico 2: bucket S3 público com dados financeiros**
O bloqueio de acesso público está desligado e a policy libera `s3:GetObject` para `Principal = "*"`. Pelo nome (`relatorios-financeiros`), é um vazamento de dados esperando para acontecer.
→ Ative os quatro flags do `public_access_block` como `true` e remova a policy pública.

**🔴 Crítico 3: senha no código**
`password = "Senha123!"` fica no Git e no state do Terraform em texto puro.
→ Use `manage_master_user_password = true` (o RDS guarda no Secrets Manager) ou uma variável `sensitive`.

**🟠 Alto: SSH aberto para o mundo**
O security group libera a porta 22 para `0.0.0.0/0`, alvo constante de força bruta.
→ Restrinja ao IP da VPN ou do bastion, ou use o SSM Session Manager e feche a porta 22.

**🟡 Médio: banco sem criptografia e sem snapshot final**
`storage_encrypted = false` deixa os dados em repouso sem proteção (problema de compliance, como a LGPD). `skip_final_snapshot = true` apaga o banco sem backup num `destroy`.
→ `storage_encrypted = true` e `skip_final_snapshot = false`.

**Observações extras:** nenhum recurso tem tags (dificulta custo e ownership), e o bucket não tem versionamento nem criptografia configurados.

Quer que eu gere a versão corrigida do arquivo?
