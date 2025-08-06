-- Initialize the master database with proper permissions
-- This script runs when the PostgreSQL container starts for the first time

-- Create the master database (already created by POSTGRES_DB env var)
\echo 'Master database created: tenancy-master'

-- You can add any additional initialization here
-- For example, creating roles or initial data

\echo 'Database initialization completed successfully!'
