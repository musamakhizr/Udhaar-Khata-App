import { useState } from 'react';

import { TABLES } from '../data/database';
import * as repository from '../data/khataRepository';
import { Button } from '../kit/components/Button';
import { Card } from '../kit/components/Card';
import { useToast } from '../kit/components/Feedback';
import { Field } from '../kit/components/Field';
import { Screen } from '../kit/components/Screen';
import { AboutCard, AppearanceCard, DataCard } from '../kit/screens/SettingsParts';
import { useData } from '../store';

export function SettingsScreen() {
  const { data, change } = useData();
  return (
    <Screen title="Settings">
      <ShopCard key={data.shop} />
      <AppearanceCard />
      <DataCard tables={TABLES} change={change} />
      <AboutCard
        privacy="Your khata is saved only on this phone. The app has no account, no advertising and no tracking, and it never moves money. A message leaves the phone only when you send it in WhatsApp yourself."
        help={[
          { question: 'I gave or I got?', answer: '“I gave” is money or goods that went to the other person. “I got” is money that came back, or something you took yourself.' },
          { question: 'Can I correct a mistake?', answer: 'Yes. Open the person and tap the entry. You can change everything in it, or delete it.' },
          { question: 'Where do paid people go?', answer: 'At zero a person moves to “Settled”. The history stays, and the next entry opens the account again.' },
          { question: 'How do I move to a new phone?', answer: 'Save a backup here, send the file to the new phone, and restore it there.' },
        ]}
      />
    </Screen>
  );
}

function ShopCard() {
  const { data, change } = useData();
  const toast = useToast();
  const [shop, setShop] = useState(data.shop);
  const changed = shop.trim() !== data.shop;
  return (
    <Card title="Your name in messages">
      <Field label="Name or shop" placeholder="Noor General Store" value={shop} onChangeText={setShop} hint="It stands below reminders and statements." />
      {changed ? (
        <Button
          kind="quiet"
          label="Save the name"
          onPress={async () => {
            if (await change((db) => repository.saveShop(db, shop.trim()))) toast({ text: 'The name is saved.' });
          }}
        />
      ) : null}
    </Card>
  );
}
