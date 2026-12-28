# Udhaar Khata

Remember who owes you money, and whom you owe.

<img src="docs/screenshots/khata.png" width="200" alt="All people"> <img src="docs/screenshots/person.png" width="200" alt="The page of a person"> <img src="docs/screenshots/entry.png" width="200" alt="A new entry"> <img src="docs/screenshots/overview.png" width="200" alt="Overview over the months">

<img src="docs/screenshots/welcome.png" width="200" alt="Welcome"> <img src="docs/screenshots/empty.png" width="200" alt="An empty khata"> <img src="docs/screenshots/khata-dark.png" width="200" alt="All people in the dark theme"> <img src="docs/screenshots/settings.png" width="200" alt="Settings in the dark theme">

## How it works

```mermaid
flowchart TD
  open["Open the khata: what people owe you, what you owe"] --> entry["New entry: I gave, or I got"]
  entry --> person{"Is the name known?"}
  person -- "yes" --> old["The entry goes on the page of this person"]
  person -- "no" --> fresh["The person gets a page of their own"]
  old --> preview["The form says what the balance will be"]
  fresh --> preview
  preview --> saved[("Database on the phone")]
  saved --> undo{"A mistake?"}
  undo -- "yes" --> back["Undo, correct or delete"] --> saved
  undo -- "no" --> balance["Balance is added up from all entries"]
  balance --> open
  balance --> page["Page of a person: entries by day, balance after each one"]
  page --> whatsapp["Reminder or statement in WhatsApp"]
  page --> paid["All paid: the last entry brings the balance to zero"] --> saved
  balance --> months["Overview: each month, and who has been quiet for long"]
```

A balance is never typed in and never stored. It is always the sum of the entries.

## What it does

- Show how much people owe you, and how much you owe.
- Give each person a page with all entries, day by day, and the balance after each one.
- Add an entry with “I gave” or “I got”. The form says first what the balance will be.
- Never list one person twice.
- Correct or delete an entry. A new, paid or deleted entry can be undone.
- Close an account with “All paid”. The history stays under “Settled”.
- Find people by name or note, and sort them by amount, last entry or longest quiet.
- Write a reminder or a statement for WhatsApp, with the name of your shop.
- Show what you gave and got in each month, and who has not paid for a long time.
- Save a backup and restore it. Light and dark theme.

**Server:** none, because debts are private, and they must work in a shop without internet.

## Run it

You need [Node.js](https://nodejs.org) 22.13 or newer.

```
cd mobile
npm install
npm start
```

Then press `w` for the browser, or scan the QR code with Expo Go on your phone. The phone and the computer must be in the same Wi-Fi.

## Check it

```
cd mobile
npm run check
```

This runs the type check and the unit tests.

## Built with

React Native and Expo SDK 58, TypeScript, Expo Router, Reanimated, Gesture Handler, and SQLite on the phone.

## Documents

- [Requirements](docs/REQUIREMENTS.md): who it is for, what it must do and how each point is checked
- [Architecture](docs/ARCHITECTURE.md): how the code is built, and why
- [Privacy](docs/PRIVACY.md): what is saved, and where
- [Changes](CHANGELOG.md): what is new in each version

## Limits

- Capitals are ignored only for Latin letters. Urdu script has none, so nothing changes there.
- The khata is only on the phone. Save a backup in the settings now and then.
- It was used in a browser. It has not been tried on a real phone yet.

The names and amounts in the app are invented examples.

## License

MIT. You may use, change and share this code, also in paid products, as long as you keep the copyright notice. See [LICENSE](LICENSE).
