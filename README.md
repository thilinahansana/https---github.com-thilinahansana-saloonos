# SaloonOS demo salon

A working salon: the website clients use, and the desk the staff use. Next.js (App Router), TypeScript, plain CSS. There is no database. Everything is sample data kept in the browser's localStorage, shared live between tabs.

    npm install
    npm run dev        # http://localhost:3100
    npm run build

## Pages

| Address | What it is |
| --- | --- |
| `/` | Salon website: prices, team, opening hours, chat |
| `/services` | Price list with search by name or need |
| `/book`, `/my-booking` | Book one or several services in one visit, then move or cancel |
| `/admin` | Salon desk: today, calendar, messages, clients, reminders, services, reports, settings |
| `/present` | Client phone and salon desk side by side, for sales meetings |

To show a customer their own salon, change the name, contact details and colour in **Settings** in the salon desk. "Reset demo" on the same page puts the sample salon back.

## Code

| To change | Edit |
| --- | --- |
| Sample salon, services, staff, bookings | `src/lib/seed.ts` (raise `version` there and `VERSION` in `store.ts` so browsers reload it) |
| Rules and actions (free times, booking, reminders) | `src/lib/store.ts` |
| Search words, and the sets under "Not sure what to book?" | `src/lib/catalog.ts` |
| Pictures of the services | `src/components/Art.tsx` |
| Chat assistant replies | `src/lib/bot.ts` |
| Colour themes | `src/lib/themes.ts` |

For a real backend, make the functions in `src/lib/store.ts` call an API. The chat assistant is rule-based, reminders only appear in Messages, and sign-in has no password: all three need real services before going live.
