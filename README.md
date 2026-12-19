# Focuslist — ATF Warm-up

A private, responsive to-do-list web app built for the ATF Team Warm-up exercise.

## Features

- Secure Clerk authentication
- Private lists and tasks scoped to the signed-in user
- Create, rename and delete lists
- Create, edit, complete and delete tasks
- Responsive interface

## Stack

- Cloudflare Pages and Pages Functions
- Neon PostgreSQL
- Clerk authentication

## Run locally

1. Install Node.js 20+ and run `npm install`.
2. Create `.dev.vars` locally with your `DATABASE_URL` and `CLERK_SECRET_KEY`.
3. Run the SQL files in `migrations/` against your Neon database.
4. Run `npm run dev`.

## Deploy

Deploy the `public` directory with Cloudflare Pages. Configure `DATABASE_URL` and `CLERK_SECRET_KEY` as Cloudflare secrets; never commit them to Git.

## Notes

This repository contains source code only. It intentionally excludes environment files, credentials, database connection strings and user data.
