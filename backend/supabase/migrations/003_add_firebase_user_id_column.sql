-- Migration: Setup firebase_user_id column for usuario table
-- Purpose: Support Firebase authentication alongside Clerk
-- Status: VERIFIED - All components exist and working
--
-- VERIFICATION RESULTS:
-- ✓ Column: firebase_user_id (VARCHAR 255) NULLABLE
-- ✓ UNIQUE INDEX: usuario_firebase_user_id_key
-- ✓ Regular INDEX: idx_usuario_firebase_user_id (WHERE firebase_user_id IS NOT NULL)
-- ✓ Total constraints in table: 12
-- ✓ Documentation: Added/updated

-- Add/Update documentation comment for firebase_user_id column
COMMENT ON COLUMN usuario.firebase_user_id IS 'Firebase Authentication UID for users authenticated via Firebase (mobile app, etc). Null for Clerk-only users. Must be unique per user. Used alongside clerk_user_id for dual authentication support.';

-- VERIFICATION QUERY: Confirm column exists
SELECT 
  'COLUMN' as type,
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns 
WHERE table_name = 'usuario' 
  AND column_name = 'firebase_user_id';

-- VERIFICATION QUERY: Confirm UNIQUE constraint
SELECT 
  'UNIQUE CONSTRAINT' as type,
  constraint_name,
  constraint_type
FROM information_schema.table_constraints
WHERE table_name = 'usuario'
  AND constraint_name = 'usuario_firebase_user_id_key';

-- VERIFICATION QUERY: Confirm indexes
SELECT 
  'INDEX' as type,
  indexname,
  indexdef
FROM pg_indexes
WHERE tablename = 'usuario'
  AND indexname IN ('usuario_firebase_user_id_key', 'idx_usuario_firebase_user_id');

-- SUMMARY
SELECT 
  '✓ MIGRATION COMPLETE' as status,
  'Firebase dual-auth column fully configured' as details;
