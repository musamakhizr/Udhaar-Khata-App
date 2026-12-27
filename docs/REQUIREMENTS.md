# Udhaar Khata: requirements

Version 1.0, 27 December 2026

## 1. Purpose

**Problem.** Debts are kept in a paper khata or in the head. Paper gets lost, and asking for money is awkward.

**Users.** Shopkeepers who sell on credit (udhaar), and friends who lend each other money.

**Goal.** One look shows how much is owed. One tap closes an account or writes a polite reminder.

## 2. User stories

- As a shopkeeper I write down credit while the customer is still in front of me.
- As a friend I see at once who owes me and how much I owe.
- As a polite person I send a friendly reminder without looking for words.

## 3. Functional requirements

| No. | The app must | It is right when | Checked by |
|---|---|---|---|
| FR-1 | Show how much people owe you, and how much you owe. | The two sums are apart: Rs 8,050 and Rs 800 in the example. | Unit test and browser check |
| FR-2 | List every person with the amount and a short note. | “+” in green is money for you, “−” in red is money you owe. | Browser check |
| FR-3 | Add an entry with “I gave” or “I took”. | A name and an amount are needed. Without them a hint appears and nothing is saved. | Browser check |
| FR-4 | Never list one person twice. | “sana” changes the account of “Sana”. | Unit test and browser check |
| FR-5 | Remove an account that comes to zero. | Taking exactly what was given removes the person. | Unit test and browser check |
| FR-6 | Close an account with “Paid”. | The person leaves the list, and both sums change. | Browser check |
| FR-7 | Undo “Paid” for six seconds. | “Undo” brings the person back in the same place. If the name was added again meanwhile, the amounts become one. | Browser check |
| FR-8 | Write a reminder for WhatsApp. | WhatsApp opens with the text. The person chooses the chat and presses send. | Unit test for the text; browser check for the link. Not checked with WhatsApp on a phone yet |

“Unit test” means the tests in this repository. “Browser check” means a script that used the web version like a person. None of the points has been checked on a real phone yet.

## 4. Rules

- Amounts are whole rupees.
- Above zero: the person owes you. Below zero: you owe the person. Zero does not exist in the list.
- A new note replaces the old one. An empty note keeps it.
- “Remind” is offered only for people who owe you.

## 5. Data

| Table | Content |
|---|---|
| people | id, name (one row for each name, capitals do not matter), note, balance (never zero) |

The first start adds a few invented examples, so the screen is not empty.

## 6. Quality requirements

| Topic | Requirement |
|---|---|
| Offline | Everything works without internet. Only WhatsApp itself needs it. |
| Data | The data stays on the phone. The app sends nothing anywhere by itself. |
| Safe saving | Changes are saved one after another, in the order they were made. If saving fails, a red message says so. |
| Small screens | Works from 360 points wide, without scrolling sideways. |
| Accessibility | Every button and field has a spoken name. State is never shown by colour alone where a mistake would matter. |
| Language | Short, plain English. Amounts in rupees. |
| Platforms | Android 7 or newer, iOS 16.4 or newer, and current browsers. |

## 7. Not part of version 1

- A history of every entry
- Due dates
- Phone numbers from the contacts
- Backup to another phone

## 8. Known limits

- Capitals are ignored only for Latin letters. Urdu script has none, so nothing changes there.
- If the phone is lost, the khata is lost too. There is no backup yet.
