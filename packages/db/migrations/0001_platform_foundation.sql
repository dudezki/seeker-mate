-- 0001 platform foundation: auth tables (Better Auth), tenants, members, profiles, preferences, RLS.
-- Purpose: Phase 1. Run as seekers_owner. Forward-only; fix forward with a new migration.
-- Locks: empty database, no impact.
-- Delete policy: RESTRICT by default; CASCADE only for ephemeral auth artefacts (sessions/accounts) of a user.

CREATE SCHEMA auth AUTHORIZATION seekers_owner;
CREATE SCHEMA platform AUTHORIZATION seekers_owner;
REVOKE ALL ON SCHEMA auth, platform FROM PUBLIC;
GRANT USAGE ON SCHEMA auth, platform TO seekers_app;

-- ---------- helper functions ----------
CREATE FUNCTION platform.current_tenant_id() RETURNS uuid LANGUAGE sql STABLE
AS $$ SELECT NULLIF(current_setting('app.tenant_id', true), '')::uuid $$;

CREATE FUNCTION platform.current_user_id() RETURNS uuid LANGUAGE sql STABLE
AS $$ SELECT NULLIF(current_setting('app.user_id', true), '')::uuid $$;

CREATE FUNCTION platform.set_updated_at() RETURNS trigger LANGUAGE plpgsql
AS $$ BEGIN NEW.updated_at := now(); RETURN NEW; END $$;

CREATE FUNCTION platform.reject_tenant_id_change() RETURNS trigger LANGUAGE plpgsql
AS $$ BEGIN
  IF NEW.tenant_id IS DISTINCT FROM OLD.tenant_id THEN
    RAISE EXCEPTION 'tenant_id is immutable' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;

-- ---------- auth (identity; not tenant-owned) ----------
CREATE TABLE auth.users (
  id uuid NOT NULL DEFAULT uuidv7(),
  name varchar(255) NOT NULL,
  email varchar(254) NOT NULL,
  email_verified boolean NOT NULL DEFAULT false,
  image varchar(2048),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pk_users PRIMARY KEY (id),
  CONSTRAINT chk_users_email_lowercase CHECK (email = lower(email))
);
CREATE UNIQUE INDEX uq_users_email ON auth.users (email);

CREATE TABLE auth.sessions (
  id uuid NOT NULL DEFAULT uuidv7(),
  user_id uuid NOT NULL,
  token varchar(255) NOT NULL,
  expires_at timestamptz NOT NULL,
  ip_address varchar(45),
  user_agent varchar(512),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pk_sessions PRIMARY KEY (id),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES auth.users (id) ON DELETE CASCADE,
  CONSTRAINT uq_sessions_token UNIQUE (token)
);
CREATE INDEX idx_sessions_user ON auth.sessions (user_id);

CREATE TABLE auth.accounts (
  id uuid NOT NULL DEFAULT uuidv7(),
  user_id uuid NOT NULL,
  account_id varchar(255) NOT NULL,
  provider_id varchar(64) NOT NULL,
  access_token text,
  refresh_token text,
  id_token text,
  access_token_expires_at timestamptz,
  refresh_token_expires_at timestamptz,
  scope varchar(1024),
  password text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pk_accounts PRIMARY KEY (id),
  CONSTRAINT fk_accounts_user FOREIGN KEY (user_id) REFERENCES auth.users (id) ON DELETE CASCADE,
  CONSTRAINT uq_accounts_provider_account UNIQUE (provider_id, account_id)
);
CREATE INDEX idx_accounts_user ON auth.accounts (user_id);

CREATE TABLE auth.verifications (
  id uuid NOT NULL DEFAULT uuidv7(),
  identifier varchar(320) NOT NULL,
  value text NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pk_verifications PRIMARY KEY (id)
);
CREATE INDEX idx_verifications_identifier ON auth.verifications (identifier);

CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON auth.users FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_sessions_updated_at BEFORE UPDATE ON auth.sessions FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_accounts_updated_at BEFORE UPDATE ON auth.accounts FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_verifications_updated_at BEFORE UPDATE ON auth.verifications FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();

GRANT SELECT, INSERT, UPDATE, DELETE ON auth.users, auth.sessions, auth.accounts, auth.verifications TO seekers_app;

-- ---------- platform ----------
CREATE TABLE platform.tenant_roles (
  id uuid NOT NULL DEFAULT uuidv7(),
  code varchar(32) NOT NULL,
  description varchar(255) NOT NULL,
  CONSTRAINT pk_tenant_roles PRIMARY KEY (id),
  CONSTRAINT uq_tenant_roles_code UNIQUE (code)
);
INSERT INTO platform.tenant_roles (code, description) VALUES ('owner', 'Owner of a personal job-seeker tenant');

CREATE TABLE platform.tenants (
  id uuid NOT NULL DEFAULT uuidv7(),
  kind varchar(16) NOT NULL DEFAULT 'personal',
  name varchar(150) NOT NULL,
  owner_user_id uuid NOT NULL,
  status varchar(16) NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pk_tenants PRIMARY KEY (id),
  CONSTRAINT fk_tenants_owner_user FOREIGN KEY (owner_user_id) REFERENCES auth.users (id) ON DELETE RESTRICT,
  CONSTRAINT chk_tenants_kind CHECK (kind IN ('personal')),
  CONSTRAINT chk_tenants_status CHECK (status IN ('active', 'suspended'))
);
CREATE UNIQUE INDEX uq_tenants_personal_owner ON platform.tenants (owner_user_id) WHERE kind = 'personal';
CREATE TRIGGER trg_tenants_updated_at BEFORE UPDATE ON platform.tenants FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();

CREATE TABLE platform.tenant_members (
  tenant_id uuid NOT NULL,
  user_id uuid NOT NULL,
  role_id uuid NOT NULL,
  status varchar(16) NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pk_tenant_members PRIMARY KEY (tenant_id, user_id),
  CONSTRAINT fk_tenant_members_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants (id) ON DELETE RESTRICT,
  CONSTRAINT fk_tenant_members_user FOREIGN KEY (user_id) REFERENCES auth.users (id) ON DELETE RESTRICT,
  CONSTRAINT fk_tenant_members_role FOREIGN KEY (role_id) REFERENCES platform.tenant_roles (id) ON DELETE RESTRICT,
  CONSTRAINT chk_tenant_members_status CHECK (status IN ('active', 'revoked'))
);
CREATE INDEX idx_tenant_members_user ON platform.tenant_members (user_id);
CREATE TRIGGER trg_tenant_members_tenant_immutable BEFORE UPDATE ON platform.tenant_members FOR EACH ROW EXECUTE FUNCTION platform.reject_tenant_id_change();

CREATE TABLE platform.user_profiles (
  id uuid NOT NULL DEFAULT uuidv7(),
  user_id uuid NOT NULL,
  display_name varchar(150) NOT NULL,
  timezone varchar(64) NOT NULL DEFAULT 'UTC',
  locale varchar(16) NOT NULL DEFAULT 'en',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pk_user_profiles PRIMARY KEY (id),
  CONSTRAINT fk_user_profiles_user FOREIGN KEY (user_id) REFERENCES auth.users (id) ON DELETE RESTRICT,
  CONSTRAINT uq_user_profiles_user UNIQUE (user_id)
);
CREATE TRIGGER trg_user_profiles_updated_at BEFORE UPDATE ON platform.user_profiles FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();

CREATE TABLE platform.tenant_preferences (
  id uuid NOT NULL DEFAULT uuidv7(),
  tenant_id uuid NOT NULL,
  timezone varchar(64) NOT NULL DEFAULT 'UTC',
  locale varchar(16) NOT NULL DEFAULT 'en',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pk_tenant_preferences PRIMARY KEY (id),
  CONSTRAINT uq_tenant_preferences_tenant_id UNIQUE (tenant_id, id),
  CONSTRAINT uq_tenant_preferences_tenant UNIQUE (tenant_id),
  CONSTRAINT fk_tenant_preferences_tenant FOREIGN KEY (tenant_id) REFERENCES platform.tenants (id) ON DELETE RESTRICT
);
CREATE TRIGGER trg_tenant_preferences_updated_at BEFORE UPDATE ON platform.tenant_preferences FOR EACH ROW EXECUTE FUNCTION platform.set_updated_at();
CREATE TRIGGER trg_tenant_preferences_tenant_immutable BEFORE UPDATE ON platform.tenant_preferences FOR EACH ROW EXECUTE FUNCTION platform.reject_tenant_id_change();

-- ---------- RLS ----------
ALTER TABLE platform.tenants ENABLE ROW LEVEL SECURITY;  ALTER TABLE platform.tenants FORCE ROW LEVEL SECURITY;
ALTER TABLE platform.tenant_members ENABLE ROW LEVEL SECURITY;  ALTER TABLE platform.tenant_members FORCE ROW LEVEL SECURITY;
ALTER TABLE platform.user_profiles ENABLE ROW LEVEL SECURITY;  ALTER TABLE platform.user_profiles FORCE ROW LEVEL SECURITY;
ALTER TABLE platform.tenant_preferences ENABLE ROW LEVEL SECURITY;  ALTER TABLE platform.tenant_preferences FORCE ROW LEVEL SECURITY;

-- tenants: visible to the tenant context or its owner; row creation only via provisioning function
CREATE POLICY rls_tenants_tenant_isolation ON platform.tenants FOR ALL
  USING (id = platform.current_tenant_id() OR owner_user_id = platform.current_user_id())
  WITH CHECK (owner_user_id = platform.current_user_id());
-- members: a user sees their own memberships (needed to resolve tenant) and members of the active tenant
CREATE POLICY rls_tenant_members_tenant_isolation ON platform.tenant_members FOR ALL
  USING (user_id = platform.current_user_id() OR tenant_id = platform.current_tenant_id())
  WITH CHECK (tenant_id = platform.current_tenant_id());
CREATE POLICY rls_user_profiles_owner_only ON platform.user_profiles FOR ALL
  USING (user_id = platform.current_user_id())
  WITH CHECK (user_id = platform.current_user_id());
CREATE POLICY rls_tenant_preferences_tenant_isolation ON platform.tenant_preferences FOR ALL
  USING (tenant_id = platform.current_tenant_id())
  WITH CHECK (tenant_id = platform.current_tenant_id());

-- ---------- provisioning ----------
-- One private personal tenant per registered user. Caller must be the authenticated user (app.user_id).
CREATE FUNCTION platform.provision_personal_tenant(p_user_id uuid, p_display_name varchar)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, platform, auth
AS $$
DECLARE
  v_tenant_id uuid;
  v_role_id uuid;
  v_prev text := current_setting('app.tenant_id', true);
BEGIN
  IF p_user_id IS NULL OR p_user_id IS DISTINCT FROM platform.current_user_id() THEN
    RAISE EXCEPTION 'provisioning requires matching authenticated user context' USING ERRCODE = '42501';
  END IF;
  SELECT id INTO v_tenant_id FROM platform.tenants WHERE owner_user_id = p_user_id AND kind = 'personal';
  IF v_tenant_id IS NULL THEN
    SELECT id INTO STRICT v_role_id FROM platform.tenant_roles WHERE code = 'owner';
    INSERT INTO platform.tenants (name, owner_user_id) VALUES (p_display_name, p_user_id) RETURNING id INTO v_tenant_id;
    PERFORM set_config('app.tenant_id', v_tenant_id::text, true);
    INSERT INTO platform.tenant_members (tenant_id, user_id, role_id) VALUES (v_tenant_id, p_user_id, v_role_id);
    INSERT INTO platform.tenant_preferences (tenant_id) VALUES (v_tenant_id);
    INSERT INTO platform.user_profiles (user_id, display_name) VALUES (p_user_id, p_display_name)
      ON CONFLICT ON CONSTRAINT uq_user_profiles_user DO NOTHING;
    PERFORM set_config('app.tenant_id', COALESCE(v_prev, ''), true);
  END IF;
  RETURN v_tenant_id;
END $$;

REVOKE ALL ON FUNCTION platform.current_tenant_id(), platform.current_user_id(), platform.set_updated_at(),
  platform.reject_tenant_id_change(), platform.provision_personal_tenant(uuid, varchar) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION platform.current_tenant_id(), platform.current_user_id(),
  platform.provision_personal_tenant(uuid, varchar) TO seekers_app;

-- ---------- grants (least privilege; no INSERT on tenants/members, provisioning via function only) ----------
GRANT SELECT ON platform.tenant_roles TO seekers_app;
GRANT SELECT, UPDATE (name) ON platform.tenants TO seekers_app;
GRANT SELECT ON platform.tenant_members TO seekers_app;
GRANT SELECT, UPDATE (display_name, timezone, locale) ON platform.user_profiles TO seekers_app;
GRANT SELECT, UPDATE (timezone, locale) ON platform.tenant_preferences TO seekers_app;
