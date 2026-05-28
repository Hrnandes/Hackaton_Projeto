import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { enqueueSync } from '@/offline/db';
import { LocationButton } from '@/components/location-button';
import { OfflineBanner } from '@/components/offline-banner';
import { localId } from '@/utils/local-id';
import { ActionButton, MobileCard, MobileHeader, MobileInput, MobileScreen } from '@/components/visual';

const customerFields = [
  ['companyName', 'Razao social'],
  ['tradeName', 'Nome fantasia'],
  ['document', 'Documento'],
  ['responsibleName', 'Responsavel'],
  ['phone', 'Telefone'],
  ['whatsapp', 'WhatsApp'],
  ['addressStreet', 'Rua'],
  ['addressNumber', 'Numero'],
  ['addressCity', 'Cidade'],
  ['notes', 'Observacoes'],
] as const;

export default function NovoClienteScreen() {
  const [form, setForm] = useState<any>({ customerType: 'PADARIA', status: 'LEAD' });
  return (
    <MobileScreen>
      <OfflineBanner />
      <MobileHeader
        eyebrow="Prospeccao"
        title="Novo cliente"
        description="Cadastre leads em campo com dados comerciais e localizacao."
      />
      <MobileCard>
        {customerFields.map(([key, placeholder]) => (
          <MobileInput
            key={key}
            className="mb-3"
            placeholder={placeholder}
            value={form[key] ?? ''}
            onChangeText={(value) => setForm((current: any) => ({ ...current, [key]: value }))}
          />
        ))}
        <LocationButton onLocation={(location) => setForm((current: any) => ({ ...current, ...location }))} />
        <View className="mb-2 mt-5">
          <ActionButton
            className="py-4"
            onPress={async () => {
              const id = localId('customer');
              await enqueueSync({
                id,
                entity: 'customer',
                action: 'create',
                payload: {
                  id,
                  ...form,
                  stateRegistration: null,
                  email: null,
                  addressDistrict: form.addressDistrict ?? 'Centro',
                  addressState: form.addressState ?? 'RS',
                  addressZip: form.addressZip ?? '00000000',
                },
                createdAt: new Date().toISOString(),
                attempts: 0,
              });
              router.back();
            }}
          >
            Salvar para sincronizar
          </ActionButton>
          <Text className="mt-3 text-center text-xs text-slate-500">UUID local evita duplicidade quando a internet voltar.</Text>
        </View>
      </MobileCard>
    </MobileScreen>
  );
}
