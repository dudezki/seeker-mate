-- Run ONCE per cluster/database by a superuser (psql -v ... -f bootstrap.sql). Not a migration.
-- psql vars: db_name, owner_password, app_password
SELECT format('CREATE ROLE seekers_owner LOGIN PASSWORD %L NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS', :'owner_password')
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='seekers_owner') \gexec
SELECT format('CREATE ROLE seekers_app LOGIN PASSWORD %L NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS NOINHERIT', :'app_password')
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='seekers_app') \gexec
SELECT format('CREATE DATABASE %I OWNER seekers_owner', :'db_name')
WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname=:'db_name') \gexec
\connect :db_name
REVOKE ALL ON SCHEMA public FROM PUBLIC;
REVOKE CREATE ON SCHEMA public FROM seekers_app;
REVOKE ALL ON DATABASE :"db_name" FROM PUBLIC;
GRANT CONNECT ON DATABASE :"db_name" TO seekers_app, seekers_owner;
