# Database (reference until Phase 9)

Do not connect to Supabase before the user starts Phase 9. This file exists so the types and the mock data match the real schema.

## Schema

Run this in the Supabase SQL Editor. It is safe to re-run on a fresh project. It drops the two tables first, so existing rows are lost.

```sql
drop table if exists reviews;
drop table if exists users;

create table users (
  id serial primary key,
  name text not null,
  username text unique not null,
  password text not null,
  role text not null check (role in ('manager', 'employee'))
);

create table reviews (
  id serial primary key,
  employee_id int not null references users(id),
  manager_id int not null references users(id),
  review_month date not null,
  output_quality smallint not null check (output_quality between 1 and 5),
  attendance smallint not null check (attendance between 1 and 5),
  teamwork smallint not null check (teamwork between 1 and 5),
  comment text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (employee_id, review_month)
);

insert into users (name, username, password, role) values
  ('Ravi Sharma', 'ravi', 'manager123', 'manager'),
  ('Priya Nair', 'priya', 'emp123', 'employee'),
  ('Amit Verma', 'amit', 'emp123', 'employee'),
  ('Sneha Rao', 'sneha', 'emp123', 'employee'),
  ('Karan Mehta', 'karan', 'emp123', 'employee'),
  ('Divya Iyer', 'divya', 'emp123', 'employee'),
  ('Rohan Gupta', 'rohan', 'emp123', 'employee'),
  ('Ananya Das', 'ananya', 'emp123', 'employee'),
  ('Vikram Singh', 'vikram', 'emp123', 'employee'),
  ('Meera Joshi', 'meera', 'emp123', 'employee'),
  ('Arjun Reddy', 'arjun', 'emp123', 'employee'),
  ('Pooja Patel', 'pooja', 'emp123', 'employee'),
  ('Nikhil Bansal', 'nikhil', 'emp123', 'employee'),
  ('Kavya Menon', 'kavya', 'emp123', 'employee'),
  ('Saurabh Kulkarni', 'saurabh', 'emp123', 'employee'),
  ('Ishita Banerjee', 'ishita', 'emp123', 'employee'),
  ('Harsh Agarwal', 'harsh', 'emp123', 'employee'),
  ('Neha Kapoor', 'neha', 'emp123', 'employee'),
  ('Aditya Chauhan', 'aditya', 'emp123', 'employee'),
  ('Tanvi Deshmukh', 'tanvi', 'emp123', 'employee'),
  ('Siddharth Malhotra', 'siddharth', 'emp123', 'employee');

grant usage on schema public to anon, authenticated;
grant all on all tables in schema public to anon, authenticated;
grant all on all sequences in schema public to anon, authenticated;
```

The insert order gives ids 1 to 21 (1 manager and 20 employees), which must match `src/data/users.ts` exactly.

## Column to field mapping

| Database | TypeScript (`Review`) |
|---|---|
| `id` | `id` |
| `employee_id` | `employeeId` |
| `manager_id` | `managerId` |
| `review_month` | `reviewMonth` (`YYYY-MM-01`) |
| `output_quality` | `outputQuality` |
| `attendance` | `attendance` |
| `teamwork` | `teamwork` |
| `comment` | `comment` |
| `created_at` | `createdAt` |
| `updated_at` | not used (no editing in this version) |

Keep the snake_case to camelCase conversion in one small function inside `src/lib/data/reviews.ts`.

## Phase 9: switching from mock to Supabase

1. Ask the user for the project URL and the public API key from the Supabase dashboard (check the dashboard for the current key name). Put them in `.env.local` and list the variable names in `.env.example`.
2. Install `@supabase/supabase-js` (ask the user first, it is outside the allowed list until Phase 9). Check the current Supabase docs for the installed Next.js version before writing the client, and do not use outdated helper packages or patterns. Create one client file at `src/lib/supabase.ts`.
3. Rewrite the four functions in `src/lib/data/reviews.ts` to query Supabase. Signatures stay identical.
4. A unique violation (Postgres code `23505`) must be turned into `DuplicateReviewError`.
5. Keep `withMinDelay` around every call. The 1 second minimum loading time stays.
6. Delete `mockStore.ts` and `seedReviews.ts` only after the user has seeded real data. Provide a seed SQL for the demo reviews if the user wants one.
7. Users stay hardcoded in code. The `users` table exists for foreign keys and for readability in the dashboard.
8. Test: submit a review as the manager, log in as that employee and see it, try to submit a duplicate and see the friendly message.

## Security notes for the final documentation

Row level security is off and the public key can read and write both tables. Passwords are plain text and the login is client-side. These are accepted because the assignment allows hardcoded login. With more time: Supabase Auth, hashed credentials, row level security so employees can only read their own rows and only managers can insert, and a server-side check on the AI route handlers.
