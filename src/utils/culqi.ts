import { CULQI_CONFIG } from '../config/api';

declare global {
  interface Window {
    Culqi?: {
      publicKey: string;
      settings: (opts: {
        title: string;
        currency: 'PEN' | 'USD';
        amount: number;
        order?: string;
        xculqirsaid?: string;
        rsapublickey?: string;
      }) => void;
      options?: (opts: {
        lang?: 'auto' | 'es' | 'en';
        installments?: boolean;
        paymentMethods?: {
          tarjeta?: boolean;
          yape?: boolean;
          billetera?: boolean;
          bancaMovil?: boolean;
          agente?: boolean;
          cuotealo?: boolean;
        };
        style?: {
          logo?: string;
          bannerColor?: string;
          buttonBackground?: string;
          menuColor?: string;
          linksColor?: string;
          buttonText?: string;
          buttonTextColor?: string;
          priceColor?: string;
        };
      }) => void;
      open: () => void;
      close: () => void;
      token?: {
        id: string;
        email?: string;
      };
      order?: {
        id: string;
      };
      error?: {
        user_message?: string;
        merchant_message?: string;
      };
    };
    culqi?: () => void;
  }
}

const CULQI_SCRIPT_URL = 'https://checkout.culqi.com/js/v4';

export const isCulqiConfigured = (): boolean => Boolean(CULQI_CONFIG.publicKey);

export const isCulqiLiveMode = (): boolean =>
  CULQI_CONFIG.publicKey.startsWith('pk_live_');

export const toCulqiAmountCents = (amountPen: number): number =>
  Math.max(100, Math.round(amountPen * 100));

const loadCulqiScript = (): Promise<void> => {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Culqi Checkout solo está disponible en el navegador.'));
  }
  if (window.Culqi) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${CULQI_SCRIPT_URL}"]`
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('No se pudo cargar la pasarela Culqi Checkout v4.')),
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.src = CULQI_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error('No se pudo conectar con checkout.culqi.com. Verifica tu conexión.'));
    document.head.appendChild(script);
  });
};

export interface CulqiTokenResult {
  tokenId: string;
  orderId?: string;
  email?: string;
}

export interface AbrirCulqiCheckoutInput {
  title: string;
  amount?: number;
  amountPen?: number;
  currency?: 'PEN' | 'USD';
}

export const abrirCulqiCheckout = async (
  input: AbrirCulqiCheckoutInput
): Promise<CulqiTokenResult> => {
  if (!CULQI_CONFIG.publicKey) {
    throw new Error('Falta configurar la Public Key de Culqi.');
  }

  await loadCulqiScript();
  const Culqi = window.Culqi;
  if (!Culqi) {
    throw new Error('Culqi Checkout no se inicializó correctamente.');
  }

  const currency: 'PEN' | 'USD' = input.currency === 'USD' ? 'USD' : 'PEN';
  const amountVal = Number(input.amount ?? input.amountPen ?? 0);

  return new Promise((resolve, reject) => {
    Culqi.publicKey = CULQI_CONFIG.publicKey;
    Culqi.settings({
      title: input.title,
      currency,
      amount: toCulqiAmountCents(amountVal),
      ...(CULQI_CONFIG.rsaId && CULQI_CONFIG.rsaPublicKey
        ? {
            xculqirsaid: CULQI_CONFIG.rsaId,
            rsapublickey: CULQI_CONFIG.rsaPublicKey,
          }
        : {}),
    });

    if (Culqi.options) {
      Culqi.options({
        lang: 'es',
        installments: false,
        paymentMethods: {
          tarjeta: true,
          yape: true,
          billetera: false,
          bancaMovil: false,
          agente: false,
          cuotealo: false,
        },
        style: {
          bannerColor: '#0c66e4',
          buttonBackground: '#0c66e4',
          linksColor: '#0c66e4',
          buttonText: 'Pagar ahora',
        },
      });
    }

    window.culqi = () => {
      if (Culqi.token?.id) {
        const token = Culqi.token;
        try {
          Culqi.close();
        } catch {}
        resolve({
          tokenId: token.id,
          email: token.email,
        });
        return;
      }

      if (Culqi.order?.id) {
        const order = Culqi.order;
        try {
          Culqi.close();
        } catch {}
        resolve({
          tokenId: order.id,
          orderId: order.id,
        });
        return;
      }

      reject(
        new Error(
          Culqi.error?.user_message ||
            Culqi.error?.merchant_message ||
            'No se completó el pago en Culqi.'
        )
      );
    };

    Culqi.open();
  });
};

export interface CobrarCulqiBackendInput {
  tokenId: string;
  amount?: number;
  amountPen?: number;
  currency_code?: 'PEN' | 'USD';
  email: string;
  description: string;
  metadata?: Record<string, unknown>;
}

export interface CobrarCulqiBackendResult {
  chargeId: string;
  message: string;
}

export const cobrarTokenCulqiEnBackend = async (
  input: CobrarCulqiBackendInput
): Promise<CobrarCulqiBackendResult> => {
  const currencyCode: 'PEN' | 'USD' = input.currency_code === 'USD' ? 'USD' : 'PEN';
  const amountVal = Number(input.amount ?? input.amountPen ?? 0);
  const res = await fetch(CULQI_CONFIG.chargeEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tokenId: input.tokenId,
      amount: toCulqiAmountCents(amountVal),
      currency_code: currencyCode,
      email: input.email,
      description: input.description,
      metadata: input.metadata,
    }),
  });

  if (res.status === 404) {
    throw new Error(
      'Falta desplegar el endpoint de cobro Culqi en tu servidor Deno para ejecutar el cargo.'
    );
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json?.success) {
    throw new Error(
      json?.message || 'Culqi no pudo aprobar el cobro en el servidor.'
    );
  }

  return {
    chargeId: String(json?.data?.chargeId || input.tokenId),
    message: String(json?.message || 'Pago procesado correctamente con Culqi.'),
  };
};
