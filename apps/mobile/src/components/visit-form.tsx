import { useState } from 'react';
import { Text } from 'react-native';
import { LocationButton } from './location-button';
import { ActionButton, MobileCard, MobileInput } from './visual';

export function VisitForm({ onSave }: { onSave?: (payload: any) => void }) {
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [customerId, setCustomerId] = useState('');
  const [objective, setObjective] = useState('');
  const [notes, setNotes] = useState('');
  return (
    <MobileCard>
      <Text className="text-xl font-black text-ink">Registrar visita</Text>
      <Text className="mt-1 text-sm text-slate-500">Capture localizacao, objetivo e proxima acao da visita.</Text>
      <MobileInput className="mt-4" placeholder="ID do cliente" value={customerId} onChangeText={setCustomerId} />
      <MobileInput className="mt-3" placeholder="Objetivo" value={objective} onChangeText={setObjective} />
      <MobileInput className="mt-3 min-h-24" placeholder="Observacoes" value={notes} onChangeText={setNotes} multiline />
      <LocationButton onLocation={setLocation} />
      <ActionButton className="mt-4 py-4" onPress={() => onSave?.({ customerId, objective, notes, location })}>
        Salvar visita
      </ActionButton>
    </MobileCard>
  );
}
