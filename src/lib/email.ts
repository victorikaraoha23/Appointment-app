import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendBookingConfirmation({
  clientEmail,
  clientName,
  businessName,
  appointmentTime,
  duration,
  bookingId,
}: {
  clientEmail: string;
  clientName: string;
  businessName: string;
  appointmentTime: string;
  duration: number;
  bookingId: string;
}) {
  const formattedTime = new Date(appointmentTime).toLocaleDateString(
    "en-US",
    {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short",
    }
  );

  return resend.emails.send({
    from: "Appointly <bookings@your-domain.com>",
    to: [clientEmail],
    subject: `Appointment Confirmed — ${businessName}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Booking Confirmed</title>
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">🎯 Appointment Confirmed</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0; font-size: 16px;">Your appointment is booked</p>
        </div>
        <div style="background: white; padding: 30px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
          <h2 style="color: #1f2937; font-size: 20px; margin: 0 0 20px;">Hi ${clientName},</h2>
          <p style="color: #4b5563; font-size: 16px; margin: 0 0 25px;">
            Your appointment with <strong style="color: #6366f1">${businessName}</strong> has been confirmed. Here are the details:
          </p>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 25px;">
            <tr style="border-bottom: 1px solid #f3f4f6;">
              <td style="padding: 12px 0; color: #6b7280; font-size: 14px;">Business</td>
              <td style="padding: 12px 0; font-weight: 600; color: #1f2937;">${businessName}</td>
            </tr>
            <tr style="border-bottom: 1px solid #f3f4f6;">
              <td style="padding: 12px 0; color: #6b7280; font-size: 14px;">Date & Time</td>
              <td style="padding: 12px 0; font-weight: 600; color: #1f2937;">${formattedTime}</td>
            </tr>
            <tr style="border-bottom: 1px solid #f3f4f6;">
              <td style="padding: 12px 0; color: #6b7280; font-size: 14px;">Duration</td>
              <td style="padding: 12px 0; font-weight: 600; color: #1f2937;">${duration} minutes</td>
            </tr>
            <tr>
              <td style="padding: 12px 0; color: #6b7280; font-size: 14px;">Booking ID</td>
              <td style="padding: 12px 0; font-weight: 600; color: #1f2937; font-family: monospace;">${bookingId}</td>
            </tr>
          </table>
          <div style="text-align: center; margin-top: 30px;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}" style="display: inline-block; background: #6366f1; color: white; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 600;">View Dashboard</a>
          </div>
          <p style="color: #9ca3af; font-size: 14px; margin-top: 30px; text-align: center;">
            Need to cancel or reschedule? Contact ${businessName} directly.
          </p>
        </div>
      </body>
      </html>
    `,
  });
}
