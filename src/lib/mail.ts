import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

const FROM_EMAIL = "CRM <noreply@yourdomain.com>"

export async function sendInviteEmail(
  email: string,
  inviteLink: string,
  invitedByName: string
) {
  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: `You've been invited to join the CRM`,
      html: `
        <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
          <h2>You're Invited!</h2>
          <p>${invitedByName} has invited you to join the agency CRM.</p>
          <p>Click the link below to create your account:</p>
          <a href="${inviteLink}" style="display: inline-block; padding: 12px 24px; background: #000; color: #fff; text-decoration: none; border-radius: 6px; margin: 16px 0;">
            Accept Invitation
          </a>
          <p style="color: #666; font-size: 14px;">This link expires in 7 days.</p>
        </div>
      `,
    })
  } catch (error) {
    console.error("Failed to send invite email:", error)
  }
}

export async function sendInvoiceEmail(email: string, invoice: any) {
  try {
    const itemsHtml = (invoice.lineItems || []).map((item: any) => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #eee;">${item.description}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">$${Number(item.unitPrice).toFixed(2)}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">$${(item.quantity * item.unitPrice).toFixed(2)}</td>
      </tr>
    `).join("")

    await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: `Invoice ${invoice.number} from Your Agency`,
      html: `
        <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; background: #fff;">
          <div style="border-bottom: 2px solid #000; padding-bottom: 16px; margin-bottom: 24px;">
            <h1 style="font-size: 24px; margin: 0;">Agency Name</h1>
            <p style="color: #666; margin: 4px 0 0;">Your tagline here</p>
          </div>
          <h2 style="font-size: 20px; color: #333;">Invoice ${invoice.number}</h2>
          <p style="color: #666;">Dear ${invoice.client?.name || "Client"},</p>
          <p style="color: #666;">Please find your invoice attached below. Payment is due by <strong>${invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : "N/A"}</strong>.</p>
          <table style="width: 100%; border-collapse: collapse; margin: 24px 0;">
            <thead>
              <tr style="background: #f5f5f5;">
                <th style="padding: 10px; text-align: left; font-size: 12px; text-transform: uppercase; color: #666;">Description</th>
                <th style="padding: 10px; text-align: center; font-size: 12px; text-transform: uppercase; color: #666;">Qty</th>
                <th style="padding: 10px; text-align: right; font-size: 12px; text-transform: uppercase; color: #666;">Unit Price</th>
                <th style="padding: 10px; text-align: right; font-size: 12px; text-transform: uppercase; color: #666;">Total</th>
              </tr>
            </thead>
            <tbody>${itemsHtml}</tbody>
          </table>
          <div style="border-top: 2px solid #000; padding-top: 16px; text-align: right; font-size: 18px;">
            <strong>Total: $${Number(invoice.total).toFixed(2)}</strong>
          </div>
          <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;" />
          <h3 style="font-size: 14px; color: #333;">Payment Instructions</h3>
          <p style="color: #666; font-size: 13px;">Bank Transfer — Account: XXXX-XXXX-XXXX-XXXX<br/>Routing: XXXXXXXX</p>
          <p style="color: #999; font-size: 12px; margin-top: 24px;">Thank you for your business!</p>
        </div>
      `,
    })
  } catch (error) {
    console.error("Failed to send invoice email:", error)
  }
}
