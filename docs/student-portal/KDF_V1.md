# Derivação das credenciais do Portal — KDF V1

`scrypt-hmac-sha256-v1`: N=32768, r=8, p=3, saída de 32 bytes; salt aleatório independente de 16 bytes e pepper versionado de 32 bytes aplicado como HMAC-SHA256 à saída do KDF, com separação de domínio. Guarda nativa `maxmem=64 MiB` (espaço principal de 32 MiB = 128 × N × r, mais o overhead da implementação). Parâmetros exatos são validados antes da execução: verificador desconhecido, rebaixado ou abusivo falha fechado. O buffer derivado é limpo depois do HMAC. Versão de pepper ou chave ausente falha fechada; versões antigas mantidas continuam verificando credenciais existentes.

É uma das alternativas de scrypt da [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html); Argon2 nativo não existe em Workers, e o PBKDF2 remoto recusa 600.000 iterações (limite de 100.000), por isso não é usado. Medição de 12/09/2026 com entradas sintéticas: p99 de 227 ms em workerd local e 335 ms em preview remoto por derivação.

Cada invocação faz no máximo uma derivação, dentro do limite de 1.000 ms de CPU. Falta de capacidade bloqueia a ativação; não se reduz o custo do KDF, não se aumentam limites nem se contrata plano automaticamente.

`tests/student-portal/runtime/crypto.workerd.ts` empacota e executa a implementação real (salt/pepper, segredo certo e errado, HMAC do QR e tokens opacos); testes unitários cobrem ausência/versão de chaves e parâmetros hostis, e os testes PostgreSQL nativos usam este KDF nas corridas de ativação, reset, bloqueio e rotação. A ação fixa do Turnstile é `student_portal_auth`, conferida com o hostname exato `aluno.escolaieda.com`.
