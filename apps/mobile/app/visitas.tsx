import { OfflineBanner } from '@/components/offline-banner';
import { VisitForm } from '@/components/visit-form';
import { MobileHeader, MobileScreen, SectionTitle } from '@/components/visual';
import { enqueueSync } from '@/offline/db';
import { localId } from '@/utils/local-id';

export default function VisitasScreen() {
  return (
    <MobileScreen>
      <OfflineBanner />
      <MobileHeader
        eyebrow="Campo"
        title="Visitas"
        description="Registre atendimento presencial com localizacao, resultado e proxima acao."
      />
      <SectionTitle title="Nova visita" description="Os registros entram na fila offline quando a conexao cair." />
      <VisitForm
        onSave={async (payload) => {
          await enqueueSync({
            id: localId('visit'),
            entity: 'visit',
            action: 'create',
            payload: {
              ...payload,
              customerId: payload.customerId ?? 'selecionar-cliente',
              visitDate: new Date().toISOString(),
              latitude: payload.location?.latitude,
              longitude: payload.location?.longitude,
            },
            createdAt: new Date().toISOString(),
            attempts: 0,
          });
        }}
      />
    </MobileScreen>
  );
}
