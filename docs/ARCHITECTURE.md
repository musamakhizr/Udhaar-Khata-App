# Udhaar Khata: architecture

## Overview

One app on one phone. There is no server.

```
mobile/
  App.tsx            fonts, database and first screen
  src/domain/        the rules and sums, as plain functions with tests
  src/data/          reads and writes the database
  src/features/      the screens and their parts
  src/ui/            buttons, fields and cards in the look of the app
```

The parts depend on each other in one direction:

```
features  ->  data  ->  domain
```

`domain` knows nothing about screens, storage or React. So the sums can be tested in milliseconds, and the look can change without touching a rule.

## Decisions

### The database guards the rule “one row for each name”

The name column is unique and ignores capitals, so no path through the code can add a person twice.

### Undo instead of “Are you sure?”

“Paid” is pressed often and is almost always right. A question each time would teach people to tap it away.

### Only the balance is stored, not every entry

It is what the requirements ask for. A history needs a second table and is the first item on the list for later.

### Reminders use a wa.me link

It needs no permission, no account and no contact list. The app sends nothing by itself.

### SQLite on the phone, and a queue for writes

The database enforces its own limits with CHECK and UNIQUE, so wrong data cannot get in. `useWriteQueue` runs one write after another and keeps a failure for the screen to show.

### The look is part of the app

The files in `src/ui` are small and belong to this app alone. A shared library would tie projects together that have nothing else in common.

## Changing the database

Add a new entry to `MIGRATIONS` in `src/data/database.ts`. Never edit an entry that people already have on their phones. The app runs the missing ones at the next start, each in one transaction.
