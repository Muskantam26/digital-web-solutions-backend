import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

// Create nodemailer transporter
const getTransporter = () => {
  const isConfigured = 
    process.env.EMAIL_USER && 
    process.env.EMAIL_PASS && 
    process.env.EMAIL_PASS !== "your_gmail_app_password";

  if (!isConfigured) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_PORT === "465", // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

/**
 * Send an email notification for a new lead
 * @param {Object} lead - The lead details
 */
export const sendNewLeadNotification = async (lead) => {
  const transporter = getTransporter();
  const emailTo = process.env.EMAIL_TO || "digitalwebsolutions77@gmail.com";

  const mailOptions = {
    from: `"DigitalWebSolutions Notification" <${process.env.EMAIL_USER || "noreply@digitalwebsolutions.com"}>`,
    to: emailTo,
    subject: `🔥 New Lead Inquiry: ${lead.name} - ${lead.service}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
        <div style="background: linear-gradient(135deg, #06b6d4, #3b82f6); color: white; padding: 24px; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">New Inquiry Received!</h1>
          <p style="margin: 8px 0 0 0; opacity: 0.9;">DigitalWebSolutions Platform Notification</p>
        </div>
        <div style="padding: 24px; background-color: #ffffff;">
          <h2 style="color: #1e293b; font-size: 18px; margin-top: 0; border-bottom: 2px solid #f1f5f9; padding-bottom: 8px;">Lead Details</h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-weight: bold; width: 140px;">Name:</td>
              <td style="padding: 8px 0; color: #1e293b;">${lead.name}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-weight: bold;">Email:</td>
              <td style="padding: 8px 0; color: #1e293b;"><a href="mailto:${lead.email}" style="color: #3b82f6; text-decoration: none;">${lead.email}</a></td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-weight: bold;">Phone:</td>
              <td style="padding: 8px 0; color: #1e293b;"><a href="tel:${lead.phone || ""}" style="color: #3b82f6; text-decoration: none;">${lead.phone || "N/A"}</a></td>
            </tr>
            ${lead.businessName ? `
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-weight: bold;">Business:</td>
              <td style="padding: 8px 0; color: #1e293b;">${lead.businessName}</td>
            </tr>` : ""}
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-weight: bold;">Service Needed:</td>
              <td style="padding: 8px 0; color: #1e293b;">
                <span style="background-color: #ecfeff; color: #0891b2; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold;">
                  ${lead.service}
                </span>
              </td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-weight: bold;">Inquiry Type:</td>
              <td style="padding: 8px 0; color: #1e293b; text-transform: capitalize;">${lead.type}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-weight: bold;">Date:</td>
              <td style="padding: 8px 0; color: #1e293b;">${new Date().toLocaleString()}</td>
            </tr>
          </table>
          
          <div style="background-color: #f8fafc; border-left: 4px solid #06b6d4; padding: 16px; border-radius: 4px; margin-top: 20px;">
            <h4 style="margin: 0 0 8px 0; color: #0f172a;">Message:</h4>
            <p style="margin: 0; color: #334155; line-height: 1.5; white-space: pre-wrap;">${lead.message}</p>
          </div>
        </div>
        <div style="background-color: #f1f5f9; padding: 16px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0;">
          This inquiry was submitted via DigitalWebSolutions website contact forms.
        </div>
      </div>
    `,
  };

  if (!transporter) {
    console.log(`
========================================================================
✉️  EMAIL NOTIFICATION LOG (SMTP NOT CONFIGURRED)
========================================================================
To:         ${mailOptions.to}
Subject:    ${mailOptions.subject}
Lead Name:  ${lead.name}
Email:      ${lead.email}
Phone:      ${lead.phone || "N/A"}
Business:   ${lead.businessName || "N/A"}
Service:    ${lead.service}
Type:       ${lead.type}
Message:    ${lead.message}
========================================================================
💡 Tip: Set real SMTP credentials in .env to send real emails!
========================================================================
    `);
    return { success: true, message: "Logged to console (SMTP not configured)" };
  }

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`Email notification sent: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error(`Error sending email notification: ${error.message}`);
    // Return success: true anyway so API doesn't fail if SMTP fails
    return { success: false, error: error.message };
  }
};
