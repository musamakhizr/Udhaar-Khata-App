import { useRef, useState } from 'react';

import { entryProblem, findByName, suggestPeople, type Account, type Entry } from '../domain/khata';
import { formatRupees } from '../domain/money';
import { parseAmount } from '../domain/number';
import { Button } from '../kit/components/Button';
import { DateField } from '../kit/components/Calendar';
import { Notice } from '../kit/components/Card';
import { Chips } from '../kit/components/Choices';
import { Field } from '../kit/components/Field';
import { Sheet } from '../kit/components/Sheet';
import { Trash } from '../kit/icons';
import type { Day } from '../kit/logic/calendar';
import { balanceWords } from './balance';
import { DirectionChoice } from './DirectionChoice';
import { useOpenCount } from './useOpenCount';

export type EntryDraft = Omit<Entry, 'id' | 'personId'>;

type Props = {
  open: boolean;
  today: Day;
  accounts: Account[];
  /** The person of the page. Without it the form asks for one. */
  account?: Account;
  /** The entry to correct. Without it the form is for a new one. */
  entry?: Entry | null;
  direction?: Entry['direction'];
  onClose: () => void;
  onSave: (name: string, draft: EntryDraft) => void;
  onDelete?: (entry: Entry) => void;
};

export function EntryForm(props: Props) {
  const opened = useOpenCount(props.open);
  return <Form key={opened} {...props} />;
}

function Form({ open, today, accounts, account: owner, entry, direction: first = 'gave', onClose, onSave, onDelete }: Props) {
  const [direction, setDirection] = useState(entry?.direction ?? first);
  const [name, setName] = useState(owner?.person.name ?? '');
  const [amountText, setAmountText] = useState(entry ? String(entry.amount) : '');
  const [note, setNote] = useState(entry?.note ?? '');
  const [day, setDay] = useState(entry?.day ?? today);
  const [tried, setTried] = useState(false);
  const saved = useRef(false);

  const account = owner ?? findByName(accounts, name);
  const amount = Math.round(parseAmount(amountText));
  const found = entryProblem(name, amount);
  const problem = tried ? found : null;
  // Once the name is complete, there is nothing left to suggest.
  const suggestions = owner || account ? [] : suggestPeople(accounts, name);

  // What the account stands at without the entry that is being corrected.
  const before = (account?.balance ?? 0) - (entry ? (entry.direction === 'gave' ? entry.amount : -entry.amount) : 0);
  const after = before + (direction === 'gave' ? amount : -amount);
  const paysAll = !entry && before !== 0 && (direction === 'got') === before > 0;

  function save() {
    if (found) return setTried(true);
    if (saved.current) return; // a second fast tap, while the sheet slides away
    saved.current = true;
    onSave(account?.person.name ?? name.trim(), { direction, amount, note: note.trim(), day });
  }

  return (
    <Sheet open={open} title={entry ? 'Correct the entry' : owner ? `New entry for ${owner.person.name}` : 'New entry'} onClose={onClose} footer={<Button label="Save the entry" onPress={save} />}>
      <DirectionChoice value={direction} onChange={setDirection} />
      {owner ? null : (
        <>
          <Field label="Person" placeholder="Name" autoCapitalize="words" autoCorrect={false} value={name} onChangeText={setName} error={problem?.field === 'name' ? problem.text : null} />
          {suggestions.length ? (
            <Chips
              label="People in your khata"
              options={suggestions.map(({ person }) => ({ value: person.name, label: person.name }))}
              value={null}
              onChange={setName}
            />
          ) : null}
        </>
      )}
      <Field label="Amount" prefix="Rs" placeholder="0" keyboardType="number-pad" value={amountText} onChangeText={setAmountText} error={problem?.field === 'amount' ? problem.text : null} />
      {paysAll ? (
        <Chips
          label="Usual amounts"
          options={[{ value: Math.abs(before), label: `Everything, ${formatRupees(Math.abs(before))}` }]}
          value={amount || null}
          onChange={(value) => setAmountText(String(value))}
        />
      ) : null}
      <Field label="What for? (optional)" placeholder="Lunch" value={note} onChangeText={setNote} />
      <DateField label="Day" value={day} today={today} max={today} onChange={setDay} />
      {!found ? (
        <Notice tone="info">{`Afterwards: ${balanceWords(account?.person.name ?? name.trim(), after)}${after ? ` ${formatRupees(Math.abs(after))}` : ''}.`}</Notice>
      ) : null}
      {entry && onDelete ? <Button kind="danger" icon={Trash} label="Delete this entry" onPress={() => onDelete(entry)} /> : null}
    </Sheet>
  );
}
