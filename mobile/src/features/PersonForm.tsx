import { useState } from 'react';

import { findByName, type Account, type Person } from '../domain/khata';
import { whatsappNumber } from '../domain/messages';
import { Button } from '../kit/components/Button';
import { Field } from '../kit/components/Field';
import { Sheet } from '../kit/components/Sheet';
import { useOpenCount } from './useOpenCount';

type Props = { open: boolean; person: Person; accounts: Account[]; onClose: () => void; onSave: (person: Person) => void };

export function PersonForm(props: Props) {
  const opened = useOpenCount(props.open);
  return <Form key={opened} {...props} />;
}

function Form({ open, person, accounts, onClose, onSave }: Props) {
  const [name, setName] = useState(person.name);
  const [phone, setPhone] = useState(person.phone);
  const [tried, setTried] = useState(false);

  const same = findByName(accounts, name)?.person;
  const nameProblem = !name.trim() ? 'Please write a name.' : same && same.id !== person.id ? `${same.name} is already in your khata.` : null;
  const phoneProblem = phone.trim() && !whatsappNumber(phone) ? 'Please write it like 0300 0000000, or with + and the country.' : null;

  function save() {
    if (nameProblem || phoneProblem) return setTried(true);
    onSave({ id: person.id, name: name.trim(), phone: phone.trim() });
  }

  return (
    <Sheet open={open} title="Change the person" onClose={onClose} footer={<Button label="Save the person" onPress={save} />}>
      <Field label="Name" autoCapitalize="words" autoCorrect={false} value={name} onChangeText={setName} error={tried ? nameProblem : null} />
      <Field
        label="WhatsApp number (optional)"
        placeholder="0300 0000000"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
        error={tried ? phoneProblem : null}
        hint="With a number, WhatsApp opens the right chat."
      />
    </Sheet>
  );
}
