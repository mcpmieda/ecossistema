-- Auditoria ENX-004: publication_due vinha da fila legada student_portal.publication_job, que não
-- recebe trabalho desde a publicação V2; o Worker deixou de lê-la e grava 0. O valor padrão deixa
-- uma versão seguinte omitir a coluna no INSERT e, depois, removê-la. Não muda dados nem permissões.
BEGIN;
SET LOCAL lock_timeout = '2s';
SET LOCAL statement_timeout = '10s';
ALTER TABLE system_health.portal_sample_v1 ALTER COLUMN publication_due SET DEFAULT 0;
COMMIT;
