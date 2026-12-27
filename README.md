# Udhaar Khata

Remember who owes you money, and whom you owe.

<img src="docs/screenshots/khata.png" width="260" alt="The khata"> 

## What it does

- Show how much people owe you, and how much you owe.
- List every person with the amount and a short note.
- Add an entry with “I gave” or “I took”.
- Never list one person twice.
- Remove an account that comes to zero.
- Close an account with “Paid”.
- Undo “Paid” for six seconds.
- Write a reminder for WhatsApp.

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

React Native and Expo SDK 58, TypeScript, and SQLite on the phone.

## Documents

- [Requirements](docs/REQUIREMENTS.md): who it is for, what it must do and how each point is checked
- [Architecture](docs/ARCHITECTURE.md): how the code is built, and why

## Limits

- Capitals are ignored only for Latin letters. Urdu script has none, so nothing changes there.
- If the phone is lost, the khata is lost too. There is no backup yet.
- It was used in a browser. It has not been tried on a real phone yet.

The names and amounts in the app are invented examples.

## License

MIT. You may use, change and share this code, also in paid products, as long as you keep the copyright notice. See [LICENSE](LICENSE).
