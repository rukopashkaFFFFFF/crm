import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)
const FROM_EMAIL = "CRM <noreply@yourdomain.com>"
const AGENCY_NAME = "Agency Name"

function layout(content: string) {
  return `<!DOCTYPE html>
<html><body style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; background: #fff;">
<div style="border-bottom: 2px solid #000; padding-bottom: 16px; margin-bottom: 24px;">
<h1 style="font-size: 22px; margin: 0;">${AGENCY_NAME}</h1>
<p style="color: #666; margin: 4px 0 0;">Web Development Agency</p>
</div>
${content}
<hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;" />
<p style="color: #999; font-size: 12px;">© ${new Date().getFullYear()} ${AGENCY_NAME}. All rights reserved.</p>
</body></html>`
}

export async function sendInviteEmail(email: string, inviteLink: string, invitedByName: string) {
  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: `You've been invited to join ${AGENCY_NAME} CRM`,
      html: layout(`
        <h2 style="font-size: 20px;">You're Invited!</h2>
        <p style="color: #555;">${invitedByName} has invited you to join the agency CRM.</p>
        <p style="color: #555;">Click the link below to create your account:</p>
        <a href="${inviteLink}" style="display: inline-block; padding: 12px 24px; background: #000; color: #fff; text-decoration: none; border-radius: 6px; margin: 16px 0;">Accept Invitation</a>
        <p style="color: #999; font-size: 14px;">This link expires in 7 days.</p>
      `),
    })
  } catch (error) { console.error("Failed to send invite email:", error) }
}

export async function sendInvoiceEmail(email: string, invoice: any) {
  try {
    const itemsHtml = (invoice.lineItems || []).map((item: any) => `
      <tr><td style="padding: 8px; border-bottom: 1px solid #eee;">${item.description}</td>
      <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
      <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">$${Number(item.unitPrice).toFixed(2)}</td>
      <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">$${(item.quantity * item.unitPrice).toFixed(2)}</td></tr>
    `).join("")

    await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: `Invoice ${invoice.number} from ${AGENCY_NAME}`,
      html: layout(`
        <h2 style="font-size: 20px;">Invoice ${invoice.number}</h2>
        <p style="color: #555;">Dear ${invoice.client?.name || "Client"},</p>
        <p style="color: #555;">Please find your invoice below. Payment is due by <strong>${invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : "N/A"}</strong>.</p>
        <table style="width: 100%; border-collapse: collapse; margin: 24px 0;">
          <thead><tr style="background: #f5f5f5;">
            <th style="padding: 10px; text-align: left; font-size: 12px; text-transform: uppercase; color: #666;">Description</th>
            <th style="padding: 10px; text-align: center; font-size: 12px; text-transform: uppercase; color: #666;">Qty</th>
            <th style="padding: 10px; text-align: right; font-size: 12px; text-transform: uppercase; color: #666;">Unit Price</th>
            <th style="padding: 10px; text-align: right; font-size: 12px; text-transform: uppercase; color: #666;">Total</th>
          </tr></thead>
          <tbody>${itemsHtml}</tbody>
        </table>
        <div style="border-top: 2px solid #000; padding-top: 16px; text-align: right; font-size: 18px;"><strong>Total: $${Number(invoice.total).toFixed(2)}</strong></div>
        <h3 style="font-size: 14px; color: #333; margin-top: 24px;">Payment Instructions</h3>
        <p style="color: #555; font-size: 13px;">Bank Transfer — Account: XXXX-XXXX-XXXX-XXXX<br/>Routing: XXXXXXXX</p>
      `),
    })
  } catch (error) { console.error("Failed to send invoice email:", error) }
}

export async function sendTaskAssignedEmail(email: string, userName: string, taskTitle: string, projectName: string, link: string) {
  try {
    await resend.emails.send({
      from: FROM_EMAIL, to: email,
      subject: `New task assigned: ${taskTitle}`,
      html: layout(`<h2>Task Assigned</h2><p style="color:#555;">Hi ${userName},</p><p style="color:#555;">You've been assigned a new task in <strong>${projectName}</strong>:</p><p style="background:#f5f5f5;padding:12px;border-radius:6px;margin:16px 0;"><strong>${taskTitle}</strong></p><a href="${link}" style="display:inline-block;padding:12px 24px;background:#000;color:#fff;text-decoration:none;border-radius:6px;">View Task</a>`),
    })
  } catch (error) { console.error("Failed to send task assigned email:", error) }
}

export async function sendMentionEmail(email: string, mentionedByName: string, commentContent: string, link: string) {
  try {
    await resend.emails.send({
      from: FROM_EMAIL, to: email,
      subject: `${mentionedByName} mentioned you in a comment`,
      html: layout(`<h2>You were mentioned</h2><p style="color:#555;">${mentionedByName} mentioned you in a comment:</p><p style="background:#f5f5f5;padding:12px;border-radius:6px;margin:16px 0;">${commentContent.slice(0, 200)}</p><a href="${link}" style="display:inline-block;padding:12px 24px;background:#000;color:#fff;text-decoration:none;border-radius:6px;">View Comment</a>`),
    })
  } catch (error) { console.error("Failed to send mention email:", error) }
}

export async function sendProjectStatusEmail(email: string, userName: string, projectName: string, newStatus: string, link: string) {
  try {
    await resend.emails.send({
      from: FROM_EMAIL, to: email,
      subject: `Project "${projectName}" status changed to ${newStatus.replace("_", " ")}`,
      html: layout(`<h2>Project Update</h2><p style="color:#555;">Hi ${userName},</p><p style="color:#555;">The project <strong>${projectName}</strong> has been updated to <strong>${newStatus.replace("_", " ")}</strong>.</p><a href="${link}" style="display:inline-block;padding:12px 24px;background:#000;color:#fff;text-decoration:none;border-radius:6px;">View Project</a>`),
    })
  } catch (error) { console.error("Failed to send status email:", error) }
}

export async function sendPortalLinkEmail(email: string, clientName: string, portalUrl: string, projectName: string) {
  try {
    await resend.emails.send({
      from: FROM_EMAIL, to: email,
      subject: `Access your project portal: ${projectName}`,
      html: layout(`<h2>Client Portal Access</h2><p style="color:#555;">Dear ${clientName},</p><p style="color:#555;">You now have access to the client portal for <strong>${projectName}</strong>.</p><p style="color:#555;">Click the link below to view your project status, tasks, invoices, and more:</p><a href="${portalUrl}" style="display:inline-block;padding:12px 24px;background:#000;color:#fff;text-decoration:none;border-radius:6px;margin:16px 0;">Access Portal</a><p style="color:#999;font-size:13px;">This link expires in 90 days.</p>`),
    })
  } catch (error) { console.error("Failed to send portal link email:", error) }
}

export async function sendPaymentReceivedEmail(email: string, invoiceNumber: string, amount: number) {
  try {
    await resend.emails.send({
      from: FROM_EMAIL, to: email,
      subject: `Payment received for ${invoiceNumber}`,
      html: layout(`<h2>Payment Received</h2><p style="color:#555;">We've received a payment of <strong>$${amount.toFixed(2)}</strong> for invoice <strong>${invoiceNumber}</strong>.</p><p style="color:#555;">Thank you for your payment!</p>`),
    })
  } catch (error) { console.error("Failed to send payment email:", error) }
}
