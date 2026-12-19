import { logger } from 'firebase-functions';

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
}

export interface EmailSender {
  send(message: EmailMessage): Promise<void>;
}

export const isEmulator = () => process.env.FUNCTIONS_EMULATOR === 'true';

/** Dev mode: prints the email (including the OTP) to the emulator console instead of sending it. */
class ConsoleEmailSender implements EmailSender {
  async send(message: EmailMessage) {
    const banner = '='.repeat(60);
    console.log(`\n${banner}\n[DEV EMAIL] To: ${message.to}\nSubject: ${message.subject}\n\n${message.text}\n${banner}\n`);
  }
}

/**
 * Production slot. Student-Edge v1.0 has no mail provider contract yet, so this fails clearly
 * instead of silently dropping codes. Plug the provider in here (e.g. SMTP or SendGrid).
 */
class UnconfiguredEmailSender implements EmailSender {
  async send() {
    logger.error('Email provider is not configured. Set it up in functions/src/email.ts.');
    throw new Error('EMAIL_NOT_CONFIGURED');
  }
}

export function getEmailSender(): EmailSender {
  return isEmulator() || process.env.EMAIL_MODE === 'console' ? new ConsoleEmailSender() : new UnconfiguredEmailSender();
}
