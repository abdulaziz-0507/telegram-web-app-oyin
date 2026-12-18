-- Transactional invalidation only. Never publish votes, actors, prompts or tokens.
CREATE OR REPLACE FUNCTION bizbir_private.notify_state_change() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP = 'UPDATE' THEN
  IF NEW.state IS NOT DISTINCT FROM OLD.state THEN RETURN NEW; END IF;
 END IF;
 PERFORM pg_notify('bizbir_state_v1', TG_TABLE_NAME || ':' || NEW.id::text);
 RETURN NEW;
END;
$$;
CREATE OR REPLACE TRIGGER bizbir_room_change AFTER INSERT OR UPDATE OF state ON bizbir_private.rooms
FOR EACH ROW EXECUTE FUNCTION bizbir_private.notify_state_change();
CREATE OR REPLACE TRIGGER bizbir_session_change AFTER INSERT OR UPDATE OF state ON bizbir_private.sessions
FOR EACH ROW EXECUTE FUNCTION bizbir_private.notify_state_change();
