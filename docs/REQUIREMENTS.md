# Udhaar Khata: requirements

Version 2.0, 28 December 2026

## 1. Purpose

**Problem.** Debts are kept in a paper khata or in the head. Paper gets lost, and asking for money is awkward.

**Users.** Shopkeepers who sell on credit (udhaar), and friends who lend each other money.

**Goal.** One look shows how much is owed. Every amount can be explained, and a reminder is one tap away.

## 2. User stories

- As a shopkeeper I write down credit while the customer is still in front of me.
- As a friend I see at once who owes me and how much I owe.
- As a customer I get a statement and can check every amount.
- As a polite person I send a friendly reminder without looking for words.

## 3. Functional requirements

| No. | The app must | It is right when | Checked by |
|---|---|---|---|
| FR-1 | Show how much people owe you, and how much you owe. | The two sums are apart: Rs 8,050 and Rs 800 in the example. | Unit test and browser check |
| FR-2 | List every person with the amount, the last day and its note. | “+” in green is money for you, “−” in red is money you owe. | Browser check |
| FR-3 | Add an entry with “I gave” or “I got”. | A name and an amount are needed. Without them a hint appears and nothing is saved. Two fast taps save once. | Unit test and browser check |
| FR-4 | Never list one person twice. | “sana” writes on the page of “Sana”. A name that is taken is refused. | Unit test and browser check |
| FR-5 | Move an account that comes to zero out of the open list. | Getting exactly what was given moves the person to “Settled”. | Unit test and browser check |
| FR-6 | Close an account with “All paid”. | One entry brings the balance to zero, and both sums change. | Unit test and browser check |
| FR-7 | Undo a new entry, “All paid” and a deleted entry for six seconds. | “Undo” brings the old balance back. A person who came with the entry leaves again. | Browser check |
| FR-8 | Write a reminder for WhatsApp. | WhatsApp opens with the text. The person presses send. | Unit test for the text; browser check for the link. Not checked with WhatsApp on a phone yet |
| FR-9 | Show the history of each person. | Entries are grouped by day, the newest first, each with the balance after it. | Unit test and browser check |
| FR-10 | Correct or delete an entry. | All later balances follow. | Unit test and browser check |
| FR-11 | Write a statement for WhatsApp. | The last 15 entries from the view of the other person, the balance before them, and the balance now. | Unit test and browser check |
| FR-12 | Save a name and a WhatsApp number for a person. | A number that cannot be right is refused. With a number the link opens that chat. | Unit test and browser check |
| FR-13 | Find people by name or note, filter and sort them. | The search ignores capitals. | Unit test and browser check |
| FR-14 | Show each month. | What you gave and got, what people owed you at its end, and who has paid nothing for 30 days. | Unit test and browser check |
| FR-15 | Delete a whole khata after a question. | The entries go with it. | Browser check |
| FR-16 | Welcome a new person, who starts empty or with examples. | “Start” leaves no example behind, and never deletes the khata of someone who used version 1. | Browser check for a new installation. The change of an old database was tried separately |
| FR-17 | Save, delete and restore all data. | After deleting and restoring, the sums are the same. A backup of another app is refused. | Unit test and browser check |

“Unit test” means the tests in this repository. “Browser check” means a script that used the web version like a person. None of the points has been checked on a real phone yet.

## 4. Rules

- Amounts are whole rupees.
- Above zero: the person owes you. Below zero: you owe the person. Zero: settled.
- The balance is always the sum of the entries.
- An entry can be dated back, but not into the future.
- “Remind” is offered only for people who owe you.
- A wait is counted from the last payment, or from the day the open debt began.

## 5. Data

| Table | Content |
|---|---|
| people | id, name (one row for each name, capitals do not matter), phone (may be empty) |
| entries | id, person_id, direction (gave or got), amount, note, day |
| settings | one row at most: the name below messages, and whether only examples are saved |

The welcome pages offer a few invented examples to look around. “Start” removes them.

## 6. Quality requirements

| Topic | Requirement |
|---|---|
| Offline | Everything works without internet. Only WhatsApp itself needs it. |
| Data | The data stays on the phone. The app sends nothing anywhere by itself. |
| Safe saving | Changes are saved one after another, in the order they were made. If saving fails, a message says so. |
| Backup | All data can be saved as a file, deleted, and restored. A wrong file changes nothing. |
| Light and dark | Follows the phone, or the choice in the settings. Text has a contrast of at least 4.5 to 1 in both. |
| Motion | Short, and less of it when the phone asks for less motion. |
| Small screens | Works from 360 points wide, without scrolling sideways. |
| Accessibility | Every button and field has a spoken name. State is never shown by colour alone where a mistake would matter. |
| Language | Short, plain English. Amounts in rupees. |
| Platforms | Android 7 or newer, iOS 16.4 or newer, and current browsers. |

## 7. Not part of version 2

- Due dates and instalments
- Reading the contacts of the phone
- Sharing one khata between two phones
- Paying through the app

## 8. Known limits

- Capitals are ignored only for Latin letters. Urdu script has none, so nothing changes there.
- The backup is a file that the person saves. Nothing is copied to a server automatically.
