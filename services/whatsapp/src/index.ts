import { createHmac, timingSafeEqual } from 'node:crypto';

export type WhatsAppClientConfig = {
  accessToken?: string | undefined;
  phoneNumberId?: string | undefined;
  verifyToken?: string | undefined;
  appSecret?: string | undefined;
  mock?: boolean;
};

export type WhatsAppTemplateVariable = string | number | boolean;

export type WhatsAppSendResult = {
  id: string;
  mocked: boolean;
  raw?: unknown;
};

export type IncomingWhatsAppMessage = {
  from: string;
  senderName?: string;
  messageId?: string;
  type: 'text' | 'image' | 'audio' | 'document' | 'interactive' | 'unknown';
  text: string;
  raw: unknown;
};

export class WhatsAppCloudClient {
  private readonly apiVersion = 'v20.0';

  constructor(private readonly config: WhatsAppClientConfig) {}

  verifyWebhook(
    mode: string | undefined,
    token: string | undefined,
    challenge: string | undefined,
  ) {
    if (mode !== 'subscribe') return null;
    if (!this.config.verifyToken || token !== this.config.verifyToken) return null;
    return challenge ?? null;
  }

  validateSignature(rawBody: string, signatureHeader?: string | string[]) {
    if (!this.config.appSecret || !signatureHeader) return true;
    const signature = Array.isArray(signatureHeader) ? signatureHeader[0] : signatureHeader;
    if (!signature) return false;

    const expected = `sha256=${createHmac('sha256', this.config.appSecret).update(rawBody).digest('hex')}`;
    const left = Buffer.from(signature);
    const right = Buffer.from(expected);
    return left.length === right.length && timingSafeEqual(left, right);
  }

  extractMessages(payload: any): IncomingWhatsAppMessage[] {
    const entries = payload?.entry ?? [];
    return entries.flatMap((entry: any) =>
      (entry?.changes ?? []).flatMap((change: any) => {
        const contacts = change?.value?.contacts ?? [];
        const messages = change?.value?.messages ?? [];
        return messages.map((message: any) => {
          const contact = contacts.find((item: any) => item?.wa_id === message?.from);
          const text =
            message?.text?.body ??
            message?.button?.text ??
            message?.interactive?.button_reply?.title ??
            message?.interactive?.list_reply?.title ??
            '';
          return {
            from: message?.from,
            senderName: contact?.profile?.name,
            messageId: message?.id,
            type: this.mapMessageType(message?.type),
            text,
            raw: message,
          };
        });
      }),
    );
  }

  async sendText(phone: string, text: string): Promise<WhatsAppSendResult> {
    if (this.config.mock || !this.config.accessToken || !this.config.phoneNumberId) {
      return { id: `mock-wa-${Date.now()}`, mocked: true, raw: { phone, text } };
    }

    const response = await fetch(this.endpoint('/messages'), {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: phone,
        type: 'text',
        text: { preview_url: false, body: text },
      }),
    });
    return this.parseSendResponse(response);
  }

  async sendTemplate(
    phone: string,
    templateName: string,
    languageCode: string,
    variables: WhatsAppTemplateVariable[] = [],
  ): Promise<WhatsAppSendResult> {
    if (this.config.mock || !this.config.accessToken || !this.config.phoneNumberId) {
      return {
        id: `mock-wa-template-${Date.now()}`,
        mocked: true,
        raw: { phone, templateName, languageCode, variables },
      };
    }

    const response = await fetch(this.endpoint('/messages'), {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: phone,
        type: 'template',
        template: {
          name: templateName,
          language: { code: languageCode },
          components: variables.length
            ? [
                {
                  type: 'body',
                  parameters: variables.map((value) => ({
                    type: 'text',
                    text: String(value),
                  })),
                },
              ]
            : [],
        },
      }),
    });
    return this.parseSendResponse(response);
  }

  private endpoint(path: string) {
    return `https://graph.facebook.com/${this.apiVersion}/${this.config.phoneNumberId}${path}`;
  }

  private headers() {
    return {
      Authorization: `Bearer ${this.config.accessToken}`,
      'Content-Type': 'application/json',
    };
  }

  private mapMessageType(type: string | undefined): IncomingWhatsAppMessage['type'] {
    if (type === 'text' || type === 'image' || type === 'audio' || type === 'document') return type;
    if (type === 'interactive') return 'interactive';
    return 'unknown';
  }

  private async parseSendResponse(response: Response): Promise<WhatsAppSendResult> {
    const raw = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(`Falha ao enviar WhatsApp: ${response.status} ${JSON.stringify(raw)}`);
    }
    return {
      id: raw?.messages?.[0]?.id ?? `wa-${Date.now()}`,
      mocked: false,
      raw,
    };
  }
}
