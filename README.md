# Keycloak + Vue + PostgREST

This repository shows how to use [Keycloak](https://www.keycloak.org/) to manage user authentication and authorization in a management application.

- The frontend is built with [Vue](https://vuejs.org/).
- The backend is handled by [PostgREST](https://github.com/PostgREST/postgrest), a tool that automatically exposes a [PostgreSQL](https://www.postgresql.org/) database as a RESTful API without writing any backend code in Node.js, Python, or Java.

Data access control is managed at two levels:

- [PostgREST](https://github.com/PostgREST/postgrest) uses roles defined in JWT tokens to control API access.
- [PostgreSQL](https://www.postgresql.org/) enforces permissions using roles and Row Level Security (RLS), providing fine-grained access to individual rows of data.

I've tried to keep everything as minimal as possible. There won't be any amazing UI, and the data used will be very simple. This project has an educational purpose. I plan to apply these technologies in future development work and use it for teaching.

**Note**: this repository was developed by a human, with the assistance of AI tools (Gemini and ChatGPT) to support the development process.

## Software requirements

- [Docker](https://www.docker.com/)
- [Node.js](https://nodejs.org/)
- [npm](https://www.npmjs.com/)

## Installation

You should start with [Keycloak](https://www.keycloak.org/) and configure it through the user interface (UI). I haven't really found a way to configure it from a config file.

- Start only the [Keycloak](https://www.keycloak.org/) service:

```
docker compose up keycloak -d
```

- Connect to [Keycloak](https://www.keycloak.org/) using the following credentials: Username: `admin`, Password: `admin`

- Create a new realm nmaed `intranet`

- Remove unused default roles: Go to **Realm Settings → User Registration**, remove all existing default roles, and add the client role `member`. This ensures that any newly created user will automatically be assigned the `member` role.

- Create a client named `postgrest` with three roles: `admin`, `manager` and `member`. Select the `Direct access grants` option to create a JWT token from a REST request (see later).

- Create a client named `vuejs` with the following settings:

  - **Root URL:** <http://localhost:5173>
  - **Valid Redirect URIs:** <http://localhost:5173/*>
  - **Web Origins:** *

- Create a new user `johnsona` with the following details:

  - **Email:** johnson.alice@example.com
  - **First Name:** Alice
  - **Last Name:** Johnson<br>
    The default assigned role will be `member`.

- Create a new user `smithb` with the following details:

  - **Email:** smith.bob@example.com
  - **First Name:** Bob
  - **Last Name:** Smith<br>
    Change the default role from `member` to `admin`.

- Navigate to the following URL to retrieve the public keys used by [PostgREST](https://github.com/PostgREST/postgrest) to validate JWT tokens: <http://localhost:8080/realms/intranet/protocol/openid-connect/certs>. Copy the returned JSON content and paste it into the `compose.yaml` file, replacing the value of `PGRST_JWT_SECRET`.

- Start all services

```
docker compose up -d
```

- Install all dependencies for the [Vue](https://vuejs.org/) project.

```
npm install
```

- Run the application in development mode.

```
npm run dev
```

## Usage via UI

- Navigate to the following URL to use the Vue application: <http://localhost:5173>

![With the anonym role](images/demo-anonym.png)

In the `Public data` area, all members are displayed because there are no role-based restrictions on the SQL view associated with the `member` table. However, the age field is not shown, as this information could be considered sensitive.

- Click the `Login` button and use a member account (username: `johnsona`, password: `test`).

![With the member role](images/demo-member.png)

You have access to the obtained JWT token, the username (`johnsona`), the email (`johnson.alice@example.com`), and the role (`member`). In the `Authenticated data` area, only the information of the logged-in user is displayed thanks to the Row Level Security (RLS) constraints.

- Click the `Logout` button.

- Click the Login button and use an admin account (username: `smith`, password: `test`).

![With the admin role](images/demo-admin.png)

You will notice that in the `Authenticated data` area, all rows of the `member` table are displayed because the `admin` role is being used.

## Usage via curl tool

Here are some REST queries that allow access to elements of the database thanks to the **curl** tool.

- Execute select query with anonym role (no JWT token is required).

```
curl http://localhost:3000/vw_members
```

In the following steps, you will need a user with the `admin` role. Please use the JWT token obtained from the previous user interface (UI) or from this REST request (only for the `postgrest` client, as the `Direct access grants` option has been enabled).

```
export TOKEN=$(curl -s -X POST \
  http://localhost:8080/realms/intranet/protocol/openid-connect/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "client_id=postgrest" \
  -d "username=smithb" \
  -d "password=test" \
  -d "grant_type=password" \
  | jq -r '.access_token')
```

- Execute select query with admin role.

```
curl http://localhost:3000/members -H "Authorization: Bearer $TOKEN"
```

- Execute update query with admin role.

```
curl -X PATCH "http://localhost:3000/members?username=eq.johnsona" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{
    "age": 30
  }'
```

The REST request returns the row that was actually modified if the `-H "Prefer: return=representation"` option is used.

```
[{"id":1,"username":"johnsona","email":"johnson.alice@example.com","last_name":"Johnson","first_name":"Alice","age":30}]
```

- Execute insert query with admin role.

```
curl -i -X POST "http://localhost:3000/members" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{
    "username": "dupontj",
    "email": "dupont.jean@example.com",
    "last_name": "Dupont",
    "first_name": "Jean",
    "age": 28
  }'
```

The REST request returns the row that was inserted.

```
[{"id":9,"username":"dupontj","email":"dupont.jean@example.com","last_name":"Dupont","first_name":"Jean","age":28}]
```

- Connect with a member role and retrieve the JWT Token.

```
export TOKEN=$(curl -s -X POST \
  http://localhost:8080/realms/intranet/protocol/openid-connect/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "client_id=postgrest" \
  -d "username=johnsona" \
  -d "password=test" \
  -d "grant_type=password" \
  | jq -r '.access_token')
```

- Execute select query with member role.

```
curl http://localhost:3000/members -H "Authorization: Bearer $TOKEN"
```

The REST request returns only the information of the current member.

```
[{"id":1,"username":"johnsona","email":"johnson.alice@example.com","last_name":"Johnson","first_name":"Alice","age":30}]
```

- Execute update query with member role on the row related to the user

```
curl -X PATCH "http://localhost:3000/members?username=eq.johnsona" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{
    "age": 30
  }'
```

The REST request returns the row that was modified.

```
[{"id":1,"username":"johnsona","email":"johnson.alice@example.com","last_name":"Johnson","first_name":"Alice","age":30}]
```

- Execute update query with member role on the row not related to the user.

```
curl -X PATCH "http://localhost:3000/members?username=eq.smithb" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{
    "age": 45
  }'
```

The REST request does not return any data because the row was not modified. The user johnsona can only modify their own data.

```
[]
```
