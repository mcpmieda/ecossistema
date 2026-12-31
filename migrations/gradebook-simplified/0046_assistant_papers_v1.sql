-- What a teacher sends to the robot of the portal by the clip is opened in the Painel dos Professores, beside what
-- the robot made of it (BN-DEC-178): the request says where the file is, in a private bucket, and both go after the
-- same 90 days (papers-v1.ts). Additive. Apply BEFORE the deploy, after 0045.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

ALTER TABLE gradebook.assistente_pedido DROP CONSTRAINT assistente_pedido_origem_check,
  ADD CONSTRAINT assistente_pedido_origem_check CHECK (origem IN ('voz', 'texto', 'cartao', 'arquivo')),
  ADD COLUMN arquivo text UNIQUE
    CHECK (arquivo ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(pdf|xlsx|xlsm|xlsb|xls|docx|jpg)$');

-- The private bucket for the files (Supabase only; absent in local test databases).
DO $$ BEGIN
  IF to_regclass('storage.buckets') IS NOT NULL THEN
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES ('teacher-papers', 'teacher-papers', false, 10485760, ARRAY[
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel.sheet.macroEnabled.12',
      'application/vnd.ms-excel.sheet.binary.macroEnabled.12',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg'
    ])
    ON CONFLICT (id) DO NOTHING;
  END IF;
END $$;
COMMIT;
