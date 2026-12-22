-- Hibernate schema update does not expand existing PostgreSQL enum checks.
-- Keep the old values readable until all historical enquiries have been reviewed.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = to_regclass('public.enquiries')
          AND conname = 'enquiries_status_check'
          AND contype = 'c'
          AND pg_get_constraintdef(oid) LIKE '%CONTACTED%'
          AND pg_get_constraintdef(oid) NOT LIKE '%IN_PROGRESS%'
    ) THEN
        ALTER TABLE public.enquiries
            DROP CONSTRAINT enquiries_status_check,
            ADD CONSTRAINT enquiries_status_check CHECK (
                status IN ('NEW', 'IN_PROGRESS', 'ENROLLED', 'REJECTED', 'CONTACTED', 'CONVERTED', 'CLOSED')
            );
    END IF;
END $$;
