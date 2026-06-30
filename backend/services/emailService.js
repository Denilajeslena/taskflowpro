const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }

  async sendInvitationEmail(to, inviterName, workspaceName, projectName, role, inviteLink, expiresAt) {
    const expiryDate = new Date(expiresAt).toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

    const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Invitation to join TaskFlow Pro</title>
      <style>
        body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 0; color: #0f172a; }
        .container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); }
        .header { background: #3b82f6; padding: 32px 40px; text-align: center; }
        .header h1 { color: #ffffff; margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.5px; }
        .content { padding: 40px; }
        .greeting { font-size: 20px; font-weight: 600; margin-top: 0; margin-bottom: 24px; color: #1e293b; }
        .message { font-size: 16px; line-height: 1.6; color: #475569; margin-bottom: 24px; }
        .details-box { background: #f1f5f9; border-radius: 8px; padding: 24px; margin-bottom: 32px; border: 1px solid #e2e8f0; }
        .detail-row { margin-bottom: 12px; font-size: 15px; }
        .detail-row:last-child { margin-bottom: 0; }
        .detail-label { font-weight: 600; color: #64748b; width: 100px; display: inline-block; }
        .detail-value { font-weight: 500; color: #0f172a; }
        .btn-container { text-align: center; margin: 40px 0; }
        .btn { display: inline-block; background: #3b82f6; color: #ffffff !important; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-size: 16px; font-weight: 600; box-shadow: 0 4px 6px -1px rgba(59, 130, 246, 0.3); transition: background-color 0.2s; }
        .btn:hover { background: #2563eb; }
        .backup-link-container { text-align: center; margin-top: 24px; }
        .backup-link-text { font-size: 13px; color: #64748b; margin-bottom: 8px; }
        .backup-link { font-size: 13px; color: #3b82f6; word-break: break-all; }
        .footer { background: #f8fafc; padding: 24px 40px; text-align: center; font-size: 14px; color: #94a3b8; border-top: 1px solid #e2e8f0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>TaskFlow Pro</h1>
        </div>
        <div class="content">
          <p class="greeting">You've been invited!</p>
          <p class="message"><strong>${inviterName}</strong> has invited you to collaborate on TaskFlow Pro. Join now to start organizing work, managing tasks, and collaborating with your team.</p>
          
          <div class="details-box">
            <div class="detail-row"><span class="detail-label">Workspace:</span> <span class="detail-value">${workspaceName}</span></div>
            <div class="detail-row"><span class="detail-label">Project:</span> <span class="detail-value">${projectName}</span></div>
            <div class="detail-row"><span class="detail-label">Role:</span> <span class="detail-value">${role}</span></div>
            <div class="detail-row"><span class="detail-label">Expires:</span> <span class="detail-value">${expiryDate}</span></div>
          </div>
          
          <div class="btn-container">
            <a href="${inviteLink}" class="btn">Join TaskFlow Pro</a>
          </div>

          <div class="backup-link-container">
            <p class="backup-link-text">Button not working? Copy and paste this link into your browser:</p>
            <a href="${inviteLink}" class="backup-link">${inviteLink}</a>
          </div>
        </div>
        <div class="footer">
          <p>TaskFlow Pro &copy; ${new Date().getFullYear()}. All rights reserved.</p>
          <p>If you did not expect this invitation, you can safely ignore this email.</p>
        </div>
      </div>
    </body>
    </html>
    `;

    const mailOptions = {
      from: `"TaskFlow Pro" <${process.env.EMAIL_USER}>`,
      to,
      subject: `Invitation to join ${workspaceName} on TaskFlow Pro`,
      html: htmlContent
    };

    try {
      if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.warn('EMAIL_USER or EMAIL_PASS is not set. Email not sent, but proceeding.');
        return true;
      }
      const info = await this.transporter.sendMail(mailOptions);
      console.log('Email sent successfully. Message ID:', info.messageId);
      return true;
    } catch (error) {
      console.error('Error sending invitation email:', error);
      throw new Error(`Email sending failed: ${error.message}`);
    }
  }
}

module.exports = new EmailService();
