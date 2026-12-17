# IdeaHub

IdeaHub is a project for the CSCC Tech Department challenge. It follows the challenge design: members share ideas, vote and comment, while an admin reviews ideas before they appear publicly.

## Run the app

|              | Local (Windows CMD)                                                   | Docker                                                          |
| ------------ | --------------------------------------------------------------------- | --------------------------------------------------------------- |
| Requirements | Node.js, pnpm, Java 21, and Docker Desktop (for PostgreSQL and Redis) | Docker Desktop                                                  |
| Start        | `pnpm install`<br>`docker compose up -d postgres redis`<br>`pnpm dev` | `docker compose up --build`                                     |
| Open         | [App](http://localhost:3000) · [Backend](http://localhost:8080)       | [App](http://localhost:3000) · [Backend](http://localhost:8080) |
| Stop         | Press `Ctrl+C`, then run `docker compose down`                        | Press `Ctrl+C` or run `docker compose down`                     |

Run the commands from the project folder.

## Admin login

- Email: `admin@gmail.com`
- Password: `admin123`
