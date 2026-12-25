interface SendEmailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
}

interface BrandedEmailOptions {
  eyebrow: string;
  title: string;
  body: string;
  action?: { label: string; url: string };
}

interface CompletedOrderEmailInput {
  orderNumber: string;
  invoiceId: string;
  customerName: string;
  paymentMethod: string;
  total: number;
  currency: string;
  invoiceUrl: string;
  items: Array<{ productName: string; quantity: number; lineTotal: number; deliverables?: unknown }>;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[character] || character));
}

export function brandedEmail({ eyebrow, title, body, action }: BrandedEmailOptions) {
  const logoUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/logo.png`;

  return `
    <div style="margin:0;padding:42px 12px;background:#07100d;font-family:Arial,Helvetica,sans-serif;color:#f5f5f5;">
      <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${eyebrow}</div>
      <div style="max-width:680px;margin:0 auto;background:#101412;border:1px solid #26322d;border-radius:4px;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.28);">
        <div style="height:7px;background:#22c55e;"><div style="width:34%;height:7px;background:#f4b942;"></div></div>
        <div style="padding:34px 52px 28px;border-bottom:1px solid #26322d;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="vertical-align:middle;"><img src="${logoUrl}" width="46" height="46" alt="CHOR BAZARplace" style="display:block;width:46px;height:46px;object-fit:contain;border:0;"></td><td style="padding-left:14px;vertical-align:middle;"><div style="font-size:12px;line-height:1;font-weight:800;letter-spacing:3px;color:#f4b942;text-transform:uppercase;">SOLAR / MARKETPLACE</div><div style="margin-top:7px;color:#75877d;font-size:10px;letter-spacing:1px;text-transform:uppercase;">Digital access, clearly delivered</div></td></tr></table>
          <div style="margin-top:22px;color:#75877d;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;">Personal access note <span style="color:#22c55e;">//</span> ${eyebrow}</div>
        </div>
        <div style="padding:42px 52px 48px;">
          <div style="width:42px;height:4px;margin-bottom:24px;background:#22c55e;"></div>
          <h1 style="margin:0 0 22px;color:#f8f8f8;font-size:38px;line-height:1.08;letter-spacing:-1.3px;font-weight:800;">${title}</h1>
          <div style="color:#a7a7ad;font-size:16px;line-height:1.7;">${body}</div>
          ${action ? `<div style="margin:34px 0 26px;"><a href="${action.url}" style="display:inline-block;padding:16px 25px;border-radius:3px;background:#f4b942;color:#14100a;text-decoration:none;font-size:14px;font-weight:800;letter-spacing:.2px;">${action.label} &nbsp; -></a></div><p style="margin:0;color:#77777f;font-size:12px;line-height:1.6;">Direct link<br><span style="color:#a7a7ad;word-break:break-all;">${action.url}</span></p>` : ""}
        </div>
        <div style="border-top:1px solid #26322d;padding:24px 52px;color:#68776f;font-size:12px;line-height:1.7;"><span style="color:#22c55e;">●</span> CHOR BAZARplace<br>This is an automated access note. Please do not reply directly.</div>
      </div>
    </div>
  `;
}

export function buildCompletedOrderEmail(order: CompletedOrderEmailInput) {
  const itemRows = order.items.map((item) => `<tr><td style="padding:14px 0;border-bottom:1px solid #26322d;color:#f5f5f5;font-weight:700;">${escapeHtml(item.productName)}<div style="margin-top:4px;color:#75877d;font-size:12px;font-weight:400;">Quantity ${item.quantity}</div></td><td style="padding:14px 0;border-bottom:1px solid #26322d;color:#f4b942;text-align:right;white-space:nowrap;">${order.currency} ${item.lineTotal.toFixed(2)}</td></tr>`).join("");
  const accountDetails = order.items.flatMap((item) => Array.isArray(item.deliverables) ? item.deliverables.filter((value): value is string => typeof value === "string" && value.trim().length > 0) : []);
  const detailsBlock = accountDetails.length > 0
    ? `<div style="margin:28px 0;padding:18px;background:#0a1710;border:1px solid #285536;border-radius:3px;"><div style="color:#22c55e;font-size:11px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;">Account details / access keys</div><div style="margin-top:12px;">${accountDetails.map((detail) => `<div style="margin-top:8px;padding:10px;background:#07100d;border-left:3px solid #f4b942;color:#e9f5ed;font-family:monospace;font-size:13px;word-break:break-all;">${escapeHtml(detail)}</div>`).join("")}</div><p style="margin:14px 0 0;color:#75877d;font-size:12px;">Keep these details private. You can retrieve them again from your invoice page.</p></div>`
    : `<div style="margin:28px 0;padding:18px;background:#17150d;border:1px solid #69521c;border-radius:3px;color:#d7c58c;font-size:13px;">Your account details are being prepared for manual delivery. We will update your order and invoice when they are available.</div>`;
  const body = `<p style="margin:0 0 22px;color:#a7a7ad;">Hello ${escapeHtml(order.customerName)}, your order has completed successfully. Everything you need is gathered below.</p><div style="padding:16px 18px;background:#171c18;border-left:3px solid #22c55e;"><table style="width:100%;border-collapse:collapse;font-size:12px;"><tr><td style="padding:5px 0;color:#75877d;text-transform:uppercase;letter-spacing:1px;">Order ID</td><td style="padding:5px 0;color:#f5f5f5;text-align:right;font-family:monospace;">${escapeHtml(order.orderNumber)}</td></tr><tr><td style="padding:5px 0;color:#75877d;text-transform:uppercase;letter-spacing:1px;">Payment</td><td style="padding:5px 0;color:#f5f5f5;text-align:right;">${escapeHtml(order.paymentMethod)}</td></tr><tr><td style="padding:5px 0;color:#75877d;text-transform:uppercase;letter-spacing:1px;">Invoice</td><td style="padding:5px 0;color:#f5f5f5;text-align:right;font-family:monospace;">${escapeHtml(order.invoiceId)}</td></tr><tr><td style="padding:12px 0 4px;color:#75877d;text-transform:uppercase;letter-spacing:1px;">Total</td><td style="padding:12px 0 4px;color:#f4b942;text-align:right;font-size:18px;font-weight:800;">${order.currency} ${order.total.toFixed(2)}</td></tr></table></div><h2 style="margin:30px 0 8px;color:#f5f5f5;font-size:17px;">Your purchase</h2><table style="width:100%;border-collapse:collapse;font-size:14px;">${itemRows}</table>${detailsBlock}<div style="margin-top:28px;padding-top:20px;border-top:1px solid #26322d;color:#a7a7ad;font-size:13px;">Need to review your purchase? Open the invoice anytime to access your order, account details, and review link.</div>`;
  return {
    subject: `Order completed - ${order.invoiceId}`,
    text: `Your order ${order.orderNumber} is complete. Invoice: ${order.invoiceUrl}\n\n${accountDetails.length ? `Account details:\n${accountDetails.join("\n")}` : "Manual account delivery is pending."}`,
    html: brandedEmail({ eyebrow: "Order completed", title: "Your access is ready", body, action: { label: "Open invoice and review", url: order.invoiceUrl } }),
  };
}

export interface EmailService {
  sendEmail(options: SendEmailOptions): Promise<boolean>;
  sendVerificationEmail(email: string, name: string, token: string): Promise<boolean>;
  sendPasswordResetEmail(email: string, name: string, token: string): Promise<boolean>;
  sendWelcomeEmail(email: string, name: string): Promise<boolean>;
}

class SolarEmailService implements EmailService {
  private appUrl: string;

  constructor() {
    this.appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  }

  async sendEmail(options: SendEmailOptions): Promise<boolean> {
    const resendApiKey = process.env.RESEND_API_KEY;
    const sender = process.env.EMAIL_FROM || "CHOR BAZARplace <onboarding@resend.dev>";

    if (resendApiKey) {
      try {
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: sender,
            to: [options.to],
            subject: options.subject,
            text: options.text,
            html: options.html,
          }),
        });

        if (response.ok) return true;

        const error = await response.text();
        console.error("Resend email failed:", response.status, error);
        return false;
      } catch (error) {
        console.error("Resend email request failed:", error);
        return false;
      }
    }

    // Keep local development usable when no email provider has been configured.
    console.log("\n=======================================================");
    console.log(`[SOLAR EMAIL PREVIEW] To: ${options.to}`);
    console.log(`Subject: ${options.subject}`);
    console.log("-------------------------------------------------------");
    console.log(options.text);
    console.log("=======================================================\n");
    return true;
  }

  async sendVerificationEmail(email: string, name: string, token: string): Promise<boolean> {
    const verifyUrl = `${this.appUrl}/verify-email?token=${token}`;
    const subject = "Verify your CHOR BAZARplace account";
    const text = `Hello ${name},\n\nThank you for joining CHOR BAZARplace!\nPlease verify your email address by clicking the link below:\n\n${verifyUrl}\n\nThis verification link expires in 24 hours.\nIf you did not create this account, you can safely ignore this message.`;
    const html = brandedEmail({
      eyebrow: "Account verification",
      title: "Confirm your email address",
      body: `<p style="margin:0 0 12px;">Hello ${name},</p><p style="margin:0;">Welcome to CHOR BAZARplace. Confirm your email address to activate your account.</p><p style="margin:18px 0 0;color:#77777f;font-size:13px;">This link expires in 24 hours.</p>`,
      action: { label: "Confirm email address", url: verifyUrl },
    });

    return this.sendEmail({ to: email, subject, text, html });
  }

  async sendPasswordResetEmail(email: string, name: string, token: string): Promise<boolean> {
    const resetUrl = `${this.appUrl}/reset-password?token=${token}`;
    const subject = "Reset your CHOR BAZARplace password";
    const text = `Hello ${name},\n\nWe received a request to reset your CHOR BAZARplace password.\nClick the link below to set a new password:\n\n${resetUrl}\n\nThis link will expire in 1 hour.\nIf you did not request this, please ignore this email.`;
      const html = brandedEmail({
        eyebrow: "Password security",
        title: "Reset your password",
        body: `<p style="margin:0 0 12px;">Hello ${name},</p><p style="margin:0;">We received a request to reset your CHOR BAZARplace password. Use the button below to choose a new one.</p><p style="margin:18px 0 0;color:#77777f;font-size:13px;">This link expires in 1 hour. If you did not request this, you can ignore this email.</p>`,
        action: { label: "Reset password", url: resetUrl },
      });

    return this.sendEmail({ to: email, subject, text, html });
  }

  async sendWelcomeEmail(email: string, name: string): Promise<boolean> {
    const subject = "Welcome to CHOR BAZARplace";
    const text = `Hello ${name},\n\nWelcome to CHOR BAZARplace! Your account is active and verified.\nExplore gaming, discord, and streaming subscriptions on our platform: ${this.appUrl}`;
      const html = brandedEmail({
        eyebrow: "Your account is ready",
        title: `Welcome to CHOR BAZARplace, ${name}`,
        body: "<p style=\"margin:0;\">Your account is verified and ready. Explore digital products, manage orders, and keep every invoice in one place.</p>",
        action: { label: "Visit CHOR BAZARplace", url: this.appUrl },
      });
    return this.sendEmail({ to: email, subject, text, html });
  }
}

export const emailService = new SolarEmailService();
