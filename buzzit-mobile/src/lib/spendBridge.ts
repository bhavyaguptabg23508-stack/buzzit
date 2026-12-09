import { NativeEventEmitter, NativeModules, Platform } from 'react-native';

export interface DetectedSpendEvent {
  amount: number;
  merchant: string;
  referenceId?: string;
  packageName?: string;
  timestamp: number;
}

export interface ListenerDebugLog {
  ts: number;
  source: string;
  label: string;
  status: string;
}

interface NativeBuzzitSpendModule {
  isNotificationAccessEnabled(): Promise<boolean>;
  openNotificationAccessSettings(): Promise<boolean>;
  openAppInfoSettings(): Promise<boolean>;
  isSmsPermissionGranted(): Promise<boolean>;
  scanRecentSms(hoursBack: number): Promise<number>;
  drainPendingSpends(): Promise<DetectedSpendEvent[]>;
  getRecentDebugLogs(): Promise<ListenerDebugLog[]>;
  clearDebugLogs(): Promise<boolean>;
}

const getNative = (): NativeBuzzitSpendModule | null => {
  if (Platform.OS !== 'android') return null;
  return (NativeModules.BuzzitSpendListener as NativeBuzzitSpendModule | undefined) ?? null;
};

export const isNativeSpendListenerAvailable = (): boolean => getNative() !== null;

export const isNotificationAccessEnabled = async (): Promise<boolean> => {
  const mod = getNative();
  if (!mod) return false;
  try {
    return await mod.isNotificationAccessEnabled();
  } catch {
    return false;
  }
};

export const openNotificationAccessSettings = async (): Promise<boolean> => {
  const mod = getNative();
  if (!mod) return false;
  try {
    return await mod.openNotificationAccessSettings();
  } catch {
    return false;
  }
};

export const openAppInfoSettings = async (): Promise<boolean> => {
  const mod = getNative();
  if (!mod) return false;
  try {
    return await mod.openAppInfoSettings();
  } catch {
    return false;
  }
};

export const isSmsPermissionGranted = async (): Promise<boolean> => {
  const mod = getNative();
  if (!mod) return false;
  try {
    return await mod.isSmsPermissionGranted();
  } catch {
    return false;
  }
};

export const scanRecentSms = async (hoursBack = 24): Promise<number> => {
  const mod = getNative();
  if (!mod) return 0;
  try {
    return await mod.scanRecentSms(hoursBack);
  } catch {
    return 0;
  }
};

export const drainPendingSpends = async (): Promise<DetectedSpendEvent[]> => {
  const mod = getNative();
  if (!mod) return [];
  try {
    return await mod.drainPendingSpends();
  } catch {
    return [];
  }
};

export const getRecentDebugLogs = async (): Promise<ListenerDebugLog[]> => {
  const mod = getNative();
  if (!mod) return [];
  try {
    return await mod.getRecentDebugLogs();
  } catch {
    return [];
  }
};

export const clearDebugLogs = async (): Promise<void> => {
  const mod = getNative();
  if (!mod) return;
  try {
    await mod.clearDebugLogs();
  } catch {}
};

export const subscribeToDetectedSpends = (
  listener: (event: DetectedSpendEvent) => void
): (() => void) => {
  const mod = getNative();
  if (!mod) return () => {};
  const emitter = new NativeEventEmitter(mod as never);
  const sub = emitter.addListener('onSpendDetected', (event) => {
    listener(event as DetectedSpendEvent);
  });
  return () => sub.remove();
};

export function parseSpendAlertText(
  rawText: string
): { amount: number; merchant: string } | null {
  const text = rawText.trim();
  if (!text) return null;

  const lower = text.toLowerCase();
  if (/\botp\b|one time password|verification code|payment failed|declined/.test(lower)) {
    return null;
  }

  const amountMatch =
    text.match(/(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d{1,2})?)/i) ||
    text.match(/([\d,]+(?:\.\d{1,2})?)\s*(?:rs\.?|inr)/i) ||
    text.match(/(?:debited|spent|paid|sent|deducted)(?:\s+(?:by|of|for))?\s+([\d,]+(?:\.\d{1,2})?)/i) ||
    text.match(/^([\d,]+(?:\.\d{1,2})?)$/);

  if (!amountMatch) return null;
  const amount = Number(amountMatch[1].replace(/,/g, ''));
  if (!Number.isFinite(amount) || amount <= 0 || amount > 500000) return null;

  const merchantMatch = text.match(
    /(?:trf\s+to|paid\s+to|sent\s+to|you\s+paid|to|at|towards)\s+([A-Za-z0-9][A-Za-z0-9 &._'@-]{1,28})/i
  );
  const merchant =
    merchantMatch?.[1]
      ?.split(/\s+(?:on|using|via|from|ref|refno|utr|avl|bal|date|for|if)\b/i)[0]
      ?.trim() || 'UPI Spend';

  return { amount, merchant };
}
