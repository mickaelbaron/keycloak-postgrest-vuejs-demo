CREATE SCHEMA IF NOT EXISTS api;

CREATE TABLE
  api.members (
    id SERIAL PRIMARY KEY,
    username VARCHAR(25) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    age INT CHECK (age >= 0)
  );

INSERT INTO
  api.members (username, email, first_name, last_name, age)
VALUES
  (
    'johnsona',
    'johnson.alice@example.com',
    'Alice',
    'Johnson',
    24
  ),
  (
    'smithb',
    'smith.bob@example.com',
    'Bob',
    'Smith',
    31
  ),
  (
    'davisc',
    'davis.charlie@example.com',
    'Charlie',
    'Davis',
    45
  ),
  (
    'princed',
    'prince.diana@example.com',
    'Diana',
    'Prince',
    29
  ),
  (
    'hunte',
    'hunt.ethan@example.com',
    'Ethan',
    'Hunt',
    42
  ),
  (
    'gallagherf',
    'gallagher.fiona@example.com',
    'Fiona',
    'Gallagher',
    19
  ),
  (
    'millerg',
    'miller.george@example.com',
    'George',
    'Miller',
    55
  ),
  (
    'abbotth',
    'abbott.hannah@example.com',
    'Hannah',
    'Abbott',
    22
  );

CREATE VIEW
  api.vw_members AS
SELECT
  username,
  first_name,
  last_name,
  email
FROM
  api.members;

-- Roles and permissions
CREATE ROLE authenticator NOINHERIT LOGIN PASSWORD 'mysecretpassword';

CREATE ROLE anon NOLOGIN;

CREATE ROLE member NOLOGIN;

CREATE ROLE admin NOLOGIN;

GRANT anon,
member,
admin TO authenticator;

GRANT USAGE ON SCHEMA api TO anon;

GRANT
SELECT
  ON api.vw_members TO anon;

GRANT USAGE ON SCHEMA api TO member;

GRANT
SELECT
,
UPDATE ON api.members TO member;

GRANT USAGE,
SELECT
  ON ALL SEQUENCES IN SCHEMA api TO member;

GRANT USAGE,
CREATE ON SCHEMA api TO admin;

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA api TO admin;

GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA api TO admin;

-- Row Level Security
ALTER TABLE api.members ENABLE ROW LEVEL SECURITY;

CREATE POLICY member_access_own_row ON api.members FOR ALL TO member USING (
  username = current_setting ('request.jwt.claims', true)::json->>'preferred_username'
)
WITH
  CHECK (
    username = current_setting ('request.jwt.claims', true)::json->>'preferred_username'
  );

CREATE POLICY admin_all_access ON api.members FOR ALL TO admin USING (true);