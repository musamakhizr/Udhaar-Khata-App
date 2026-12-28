# Udhaar Khata: architecture

## Overview

One app on one phone. There is no server.

```
mobile/
  src/app/           the pages and tabs (Expo Router), one short file for each address
  src/brand.ts       name and colours of the app
  src/store.ts       the data for all screens, and one queue for changes
  src/domain/        accounts, history, months and messages: plain functions with tests
  src/data/          reads and writes the database
  src/features/      the screens and their parts
  src/kit/           colours, motion and components, the same in all my apps
```

The parts depend on each other in one direction:

```
features  ->  data  ->  domain
```

`domain` knows nothing about screens, storage or React. So the sums can be tested in milliseconds, and the look can change without touching a rule.

## Decisions

### Only the entries are stored, the balance is worked out

Version 1 saved one balance for each person. Now each entry is a row, and the balance is their sum. So a corrected entry changes everything after it, and a balance can never disagree with its history. The second migration turns each old balance into a first entry, so nobody loses an account.

### The database guards the rule “one page for each name”

The name column is unique and ignores capitals, so no path through the code can add a person twice.

### Undo instead of “Are you sure?”

New entries, “All paid” and deleting an entry are pressed often and are almost always right. A question each time would teach people to tap it away. Only deleting a whole khata asks first, because it cannot be undone.

### “Start” deletes examples, never a khata

The database remembers whether it holds nothing but the invented examples. Someone who comes from version 1 sees the welcome pages too, and keeps everything.

### Reminders use a wa.me link

It needs no permission, no account and no contact list. The app sends nothing by itself. A number is optional: with it the right chat opens, without it the person chooses.

### SQLite on the phone, and a queue for writes

The database enforces its own limits with CHECK and UNIQUE, so wrong data cannot get in. The store runs one change after another. If one fails, a message says so and the screen shows what is really saved.

### One kit for all screens

`src/kit` has the colours, motion, buttons, sheets, charts, the welcome pages and the settings. It is developed in a project of its own and copied into the app, so this repository works alone. Nothing in the kit knows this app: colours come from `src/brand.ts`. Every pair of text and background colour is tested for a contrast of 4.5 to 1, in the light and the dark theme.

### Motion explains, it does not decorate

A sheet follows the finger, a new row fades in, a bar grows to its value. Movement runs on the UI thread with Reanimated and takes about a quarter of a second. When the phone asks for less motion, there is less motion.

### A backup is a plain file

The settings can save all tables as one JSON file and bring them back. The file names the app and the version of the database. A file of another app or of a newer version is refused before anything is changed, and restoring is one transaction: everything or nothing.

## Changing the database

Add a new entry to `MIGRATIONS` in `src/data/database.ts`. Never edit an entry that people already have on their phones. The app runs the missing ones at the next start, each in one transaction.
