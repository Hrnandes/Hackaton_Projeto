import { Global, Module } from '@nestjs/common';
import { CustomerServiceAgent } from '@op/ai-agent';
import { GoogleMapsService } from '@op/maps';
import { WhatsAppCloudClient } from '@op/whatsapp';

export const MAPS_CLIENT = Symbol('MAPS_CLIENT');
export const WHATSAPP_CLIENT = Symbol('WHATSAPP_CLIENT');
export const AI_AGENT = Symbol('AI_AGENT');

@Global()
@Module({
  providers: [
    {
      provide: MAPS_CLIENT,
      useFactory: () =>
        new GoogleMapsService({
          apiKey: process.env.GOOGLE_MAPS_API_KEY,
          mock: process.env.MOCK_EXTERNAL_SERVICES !== 'false',
        }),
    },
    {
      provide: WHATSAPP_CLIENT,
      useFactory: () =>
        new WhatsAppCloudClient({
          accessToken: process.env.WHATSAPP_ACCESS_TOKEN,
          phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID,
          verifyToken: process.env.WHATSAPP_VERIFY_TOKEN,
          appSecret: process.env.META_APP_SECRET,
          mock: process.env.MOCK_EXTERNAL_SERVICES !== 'false',
        }),
    },
    {
      provide: AI_AGENT,
      useFactory: () =>
        new CustomerServiceAgent({
          apiKey: process.env.OPENAI_API_KEY,
          model: process.env.OPENAI_MODEL,
          mock: process.env.MOCK_EXTERNAL_SERVICES !== 'false',
        }),
    },
  ],
  exports: [MAPS_CLIENT, WHATSAPP_CLIENT, AI_AGENT],
})
export class IntegrationsModule {}
