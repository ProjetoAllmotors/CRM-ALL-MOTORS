DROP TRIGGER trg_atividade_vendedor_append_only ON atividade_vendedor;
DROP FUNCTION impedir_alteracao_atividade_vendedor();

CREATE FUNCTION impedir_alteracao_atividade_vendedor()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF TG_OP = 'UPDATE'
        AND pg_trigger_depth() > 1
        AND OLD.cliente_id IS NOT NULL
        AND NEW.cliente_id IS NULL
        AND (to_jsonb(OLD) - 'cliente_id') = (to_jsonb(NEW) - 'cliente_id') THEN
        RETURN NEW;
    END IF;
    RAISE EXCEPTION 'atividade_vendedor is append-only';
END;
$$;

CREATE TRIGGER trg_atividade_vendedor_append_only
    BEFORE UPDATE OR DELETE ON atividade_vendedor
    FOR EACH ROW EXECUTE FUNCTION impedir_alteracao_atividade_vendedor();
