export interface Mailer { send(to: string, subject: string, text: string): Promise<void> }

/** Dev/test only. Production is blocked until an email provider decision is recorded (see plan/DECISIONS.md). */
export class ConsoleMailer implements Mailer {
  readonly outbox: { to: string; subject: string; text: string }[] = [];
  constructor(private readonly nodeEnv: string) {}
  async send(to: string, subject: string, text: string) {
    if (this.nodeEnv === 'production') throw new Error('No email provider configured for production');
    this.outbox.push({ to, subject, text });
  }
}
