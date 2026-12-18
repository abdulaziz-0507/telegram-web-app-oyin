-- E02: server-only state; do not expose this schema through public data APIs.
CREATE SCHEMA IF NOT EXISTS bizbir_private;
REVOKE ALL ON SCHEMA bizbir_private FROM PUBLIC;
CREATE TABLE IF NOT EXISTS bizbir_private.rooms (
 id uuid PRIMARY KEY, host_id text NOT NULL, request_id uuid NOT NULL,
 state jsonb NOT NULL CHECK (jsonb_typeof(state)='object'),
 schema_version integer NOT NULL DEFAULT 1 CHECK (schema_version=1),
 invite_hash text UNIQUE CHECK (invite_hash IS NULL OR invite_hash ~ '^[0-9a-f]{64}$'),
 UNIQUE(host_id,request_id), CHECK (state->>'id'=id::text AND state->>'hostId'=host_id)
);
CREATE TABLE IF NOT EXISTS bizbir_private.sessions (
 id uuid PRIMARY KEY, room_id uuid NOT NULL UNIQUE REFERENCES bizbir_private.rooms(id),
 state jsonb NOT NULL CHECK (jsonb_typeof(state)='object'),
 schema_version integer NOT NULL DEFAULT 1 CHECK (schema_version=1),
 CHECK (state->>'id'=id::text AND state->>'roomId'=room_id::text)
);
CREATE TABLE IF NOT EXISTS bizbir_private.choice_questions (
 id text PRIMARY KEY, version integer NOT NULL CHECK(version>0),
 locale text NOT NULL CHECK(locale='uz-Latn'), category text NOT NULL,
 prompt text NOT NULL CHECK(length(trim(prompt))>0), option_a text NOT NULL CHECK(length(trim(option_a))>0),
 option_b text NOT NULL CHECK(length(trim(option_b))>0 AND trim(option_a)<>trim(option_b)),
 status text NOT NULL CHECK(status IN ('draft','approved','retired'))
);
REVOKE ALL ON ALL TABLES IN SCHEMA bizbir_private FROM PUBLIC;
-- No seed data: only reviewed content may be approved through a trusted admin process.
