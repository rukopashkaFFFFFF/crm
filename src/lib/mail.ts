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
