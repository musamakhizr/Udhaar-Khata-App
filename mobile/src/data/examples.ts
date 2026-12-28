/** Invented people for a look around. The days count back from today, so the overview is never empty. */
export const EXAMPLES = `
  DELETE FROM people;
  INSERT INTO people (id, name) VALUES (1, 'Rashid Electric'), (2, 'Ayesha'), (3, 'Office tea'), (4, 'Hamza'), (5, 'Sana'), (6, 'Bilal');
  INSERT INTO entries (person_id, direction, amount, note, day) VALUES
    (1, 'gave', 6500, 'Fans and wire', date('now', 'localtime', '-160 days')),
    (1, 'got', 2500, '', date('now', 'localtime', '-128 days')),
    (2, 'gave', 5200, 'Eid clothes', date('now', 'localtime', '-125 days')),
    (4, 'gave', 3000, 'Books', date('now', 'localtime', '-98 days')),
    (2, 'got', 5200, '', date('now', 'localtime', '-92 days')),
    (1, 'got', 4000, 'Last part', date('now', 'localtime', '-84 days')),
    (4, 'got', 3000, '', date('now', 'localtime', '-70 days')),
    (6, 'gave', 9000, 'Rent, October', date('now', 'localtime', '-64 days')),
    (3, 'gave', 1150, '10 days of chai', date('now', 'localtime', '-41 days')),
    (6, 'got', 9000, '', date('now', 'localtime', '-38 days')),
    (5, 'gave', 850, 'Groceries', date('now', 'localtime', '-33 days')),
    (5, 'got', 850, '', date('now', 'localtime', '-26 days')),
    (6, 'gave', 7000, 'Rent, December', date('now', 'localtime', '-20 days')),
    (3, 'gave', 1200, '12 days of chai', date('now', 'localtime', '-12 days')),
    (4, 'got', 800, 'Taxi fare', date('now', 'localtime', '-9 days')),
    (6, 'got', 2500, 'First part', date('now', 'localtime', '-6 days')),
    (5, 'gave', 700, 'Lunch', date('now', 'localtime', '-1 days')),
    (5, 'gave', 500, 'Cake', date('now', 'localtime'));
  INSERT INTO settings (id, examples) VALUES (1, 1);
`;
