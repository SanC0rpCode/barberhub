-- Apply only after the appointments table has been created in PostgreSQL.
-- Timestamps are stored as UTC-naive values by the current application; therefore tsrange is intentional.
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE appointments
    ADD CONSTRAINT appointments_no_active_overlap_per_barber
    EXCLUDE USING gist (
        tenant_id WITH =,
        barber_id WITH =,
        tsrange(starts_at, occupied_end_at, '[)') WITH &&
    )
    WHERE (status IN ('pending', 'confirmed'));
