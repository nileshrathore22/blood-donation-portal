const nodemailer = require('nodemailer');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  const user = process.env.SMTP_USER;
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
  if (!user || !pass) {
    return null;
  }

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 465,
    secure: process.env.SMTP_SECURE !== 'false',
    auth: { user, pass },
    connectionTimeout: 4000,
    greetingTimeout: 4000,
    socketTimeout: 5000,
  });

  return transporter;
}

function wrapEmailLayout({ title, badge, accentColor = '#e63946', bodyHtml }) {
  return `
    <div style="background:#09090f;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#f4f4f8;">
      <div style="max-width:600px;margin:0 auto;background:#12131c;border:1px solid #26283a;border-radius:16px;overflow:hidden;">
        <div style="background:linear-gradient(135deg,${accentColor},#8f1d2c);padding:24px 28px;">
          <div style="font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:rgba(255,255,255,0.85);margin-bottom:6px;">
            ${badge}
          </div>
          <h1 style="margin:0;font-size:22px;font-weight:800;color:#ffffff;">${title}</h1>
        </div>
        <div style="padding:28px;line-height:1.65;color:#d6d8e5;font-size:15px;">
          ${bodyHtml}
        </div>
        <div style="padding:18px 28px;background:#0d0e15;border-top:1px solid #222436;font-size:12px;color:#8386a0;display:flex;justify-content:space-between;">
          <span>BloodConnect Clinical Donor Network</span>
          <span>24/7 Emergency Helpline: 1800-11-2345</span>
        </div>
      </div>
    </div>
  `;
}

async function safeSendMail({ to, subject, html, replyTo }) {
  // 1. Google Apps Script Gmail Bridge (HTTPS port 443 — sends from your own Gmail on Render Free Tier)
  if (process.env.GMAIL_WEBHOOK_URL) {
    try {
      const resp = await fetch(process.env.GMAIL_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to, subject, html, replyTo }),
      });
      if (resp.ok) {
        const data = await resp.json().catch(() => ({}));
        if (data.ok !== false) {
          return { sent: true, messageId: data.messageId || 'gmail-webhook-ok' };
        }
      }
    } catch (err) {
      console.warn('Gmail Webhook fallback:', err.message);
    }
  }

  // 2. Brevo HTTP API (HTTPS port 443 — 300 free emails/day)
  if (process.env.BREVO_API_KEY) {
    try {
      const resp = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': process.env.BREVO_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sender: { name: 'BloodConnect Portal', email: process.env.SMTP_USER || process.env.ADMIN_EMAIL },
          to: [{ email: to }],
          replyTo: replyTo ? { email: replyTo } : undefined,
          subject,
          htmlContent: html,
        }),
      });
      if (resp.ok) {
        const data = await resp.json().catch(() => ({}));
        return { sent: true, messageId: data.messageId || 'brevo-ok' };
      }
    } catch (err) {
      console.warn('Brevo API fallback:', err.message);
    }
  }

  // 3. Resend HTTP API (HTTPS port 443)
  if (process.env.RESEND_API_KEY) {
    try {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM || 'BloodConnect <onboarding@resend.dev>',
          to: Array.isArray(to) ? to : [to],
          reply_to: replyTo,
          subject,
          html,
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        return { sent: true, messageId: data.id || 'resend-ok' };
      }
    } catch (err) {
      console.warn('Resend API fallback to SMTP:', err.message);
    }
  }

  const client = getTransporter();
  if (!client) {
    return { sent: false, error: 'SMTP credentials not configured' };
  }

  try {
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('SMTP connection timed out (cloud host may block outbound SMTP ports)')), 4500)
    );
    const info = await Promise.race([
      client.sendMail({
        from: `"BloodConnect Portal" <${process.env.SMTP_USER}>`,
        to,
        replyTo,
        subject,
        html,
      }),
      timeoutPromise,
    ]);
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.warn('⚠️ SMTP send skipped/failed:', err.message);
    return { sent: false, error: err.message };
  }
}

async function sendDonorRegistrationEmails(donor) {
  const adminEmail = process.env.ADMIN_EMAIL || process.env.SMTP_USER;

  const donorHtml = wrapEmailLayout({
    badge: 'DONOR REGISTRATION CONFIRMED',
    title: `Welcome to BloodConnect, ${donor.name}`,
    bodyHtml: `
      <p>Thank you for registering as a verified life-saving donor. Your profile is now live in our clinical donor directory.</p>
      <div style="background:#181a26;border:1px solid #2a2d42;border-radius:12px;padding:18px;margin:20px 0;">
        <p style="margin:6px 0;"><strong>Blood Group:</strong> <span style="color:#ff5a67;font-weight:800;">${donor.bloodGroup}</span></p>
        <p style="margin:6px 0;"><strong>City:</strong> ${donor.city}${donor.area ? ` (${donor.area})` : ''}</p>
        <p style="margin:6px 0;"><strong>Phone:</strong> ${donor.phone}</p>
        <p style="margin:6px 0;"><strong>Availability:</strong> ${donor.available ? 'Ready for Emergency Calls' : 'Paused'}</p>
      </div>
      <p style="color:#9ca0b8;font-size:13px;">You can update your availability anytime in the Blood Requests &amp; Profile portal.</p>
    `,
  });

  const adminHtml = wrapEmailLayout({
    badge: 'NEW DONOR REGISTRATION',
    title: `New ${donor.bloodGroup} Donor Registered in ${donor.city}`,
    bodyHtml: `
      <p>A new volunteer completed the donor registration form:</p>
      <ul style="padding-left:18px;">
        <li><strong>Name:</strong> ${donor.name}</li>
        <li><strong>Email:</strong> ${donor.email}</li>
        <li><strong>Phone:</strong> ${donor.phone}</li>
        <li><strong>Blood Group:</strong> ${donor.bloodGroup}</li>
        <li><strong>Age / Weight:</strong> ${donor.age} yrs / ${donor.weight} kg</li>
        <li><strong>Location:</strong> ${donor.city} ${donor.area || ''} ${donor.pincode || ''}</li>
      </ul>
    `,
  });

  const [donorRes, adminRes] = await Promise.all([
    donor.email ? safeSendMail({ to: donor.email, subject: `🩸 BloodConnect Donor Card — ${donor.bloodGroup} Registered`, html: donorHtml }) : Promise.resolve({ sent: false }),
    adminEmail ? safeSendMail({ to: adminEmail, subject: `[BloodConnect] New Donor: ${donor.name} (${donor.bloodGroup} - ${donor.city})`, html: adminHtml, replyTo: donor.email }) : Promise.resolve({ sent: false }),
  ]);

  return { donorEmail: donorRes, adminEmail: adminRes };
}

async function sendBloodRequestEmails(request, matchedDonors = []) {
  const adminEmail = process.env.ADMIN_EMAIL || process.env.SMTP_USER;

  const adminHtml = wrapEmailLayout({
    badge: `URGENT BLOOD REQUEST • ${request.urgency.toUpperCase()}`,
    title: `${request.units} Unit(s) of ${request.bloodGroup} Needed in ${request.city}`,
    bodyHtml: `
      <p>A new urgent blood request has been submitted through BloodConnect.</p>
      <div style="background:#181a26;border:1px solid #2a2d42;border-radius:12px;padding:18px;margin:18px 0;">
        <p style="margin:6px 0;"><strong>Patient:</strong> ${request.patientName}</p>
        <p style="margin:6px 0;"><strong>Blood Group:</strong> <strong style="color:#ff5a67;">${request.bloodGroup}</strong> (${request.units} units)</p>
        <p style="margin:6px 0;"><strong>Hospital:</strong> ${request.hospital}, ${request.city}</p>
        <p style="margin:6px 0;"><strong>Urgency:</strong> ${request.urgency}</p>
        <p style="margin:6px 0;"><strong>Required By:</strong> ${request.date}</p>
        <p style="margin:6px 0;"><strong>Contact:</strong> ${request.contact} ${request.email ? `(${request.email})` : ''}</p>
      </div>
      <p><strong>AI Smart Matcher found ${matchedDonors.length} compatible donor(s)</strong> in the database ready to notify.</p>
    `,
  });

  const adminRes = adminEmail
    ? await safeSendMail({
        to: adminEmail,
        subject: `🚨 [${request.urgency}] ${request.bloodGroup} Blood Needed at ${request.hospital}, ${request.city}`,
        html: adminHtml,
        replyTo: request.email || undefined,
      })
    : { sent: false };

  let requesterRes = { sent: false };
  if (request.email) {
    const reqHtml = wrapEmailLayout({
      badge: 'BLOOD REQUEST REGISTERED',
      title: `We Logged Your ${request.bloodGroup} Request`,
      bodyHtml: `
        <p>Your request for <strong>${request.units} unit(s) of ${request.bloodGroup}</strong> at <strong>${request.hospital}, ${request.city}</strong> is now live in the BloodConnect directory.</p>
        <p>Our AI Donor Matcher identified <strong>${matchedDonors.length} compatible donor(s)</strong>. Emergency coordinators have been alerted.</p>
      `,
    });
    requesterRes = await safeSendMail({
      to: request.email,
      subject: `BloodConnect Request Logged: ${request.bloodGroup} (${request.hospital})`,
      html: reqHtml,
    });
  }

  return { adminEmail: adminRes, requesterEmail: requesterRes };
}

async function sendCampaignRegistrationEmail(reg) {
  const adminEmail = process.env.ADMIN_EMAIL || process.env.SMTP_USER;
  const html = wrapEmailLayout({
    badge: 'APPOINTMENT CONFIRMED',
    title: `Camp Pass: ${reg.campName}`,
    bodyHtml: `
      <p>Hi <strong>${reg.name}</strong>, your slot at <strong>${reg.campName}</strong> (${reg.city}) is confirmed.</p>
      <div style="background:#181a26;border:1px solid #2a2d42;border-radius:12px;padding:18px;margin:18px 0;">
        <p style="margin:6px 0;"><strong>Blood Group:</strong> ${reg.bloodGroup}</p>
        <p style="margin:6px 0;"><strong>Preferred Date:</strong> ${reg.date}</p>
        <p style="margin:6px 0;"><strong>Phone:</strong> ${reg.phone}</p>
        <p style="margin:6px 0;"><strong>Status:</strong> Confirmed</p>
      </div>
      <p style="font-size:13px;color:#9ca0b8;">Please bring a valid photo ID, eat a light meal, and stay hydrated prior to donation.</p>
    `,
  });

  const userRes = reg.email
    ? await safeSendMail({ to: reg.email, subject: `📅 Confirmed: ${reg.campName} Blood Donation Slot`, html })
    : { sent: false };

  const adminRes = adminEmail
    ? await safeSendMail({
        to: adminEmail,
        subject: `[Camp Registration] ${reg.name} (${reg.bloodGroup}) -> ${reg.campName}`,
        html,
        replyTo: reg.email || undefined,
      })
    : { sent: false };

  return { userEmail: userRes, adminEmail: adminRes };
}

async function sendContactEmails(inquiry) {
  const adminEmail = process.env.ADMIN_EMAIL || process.env.SMTP_USER;

  const adminHtml = wrapEmailLayout({
    badge: `CONTACT INQUIRY • ${inquiry.category.toUpperCase()}`,
    title: inquiry.subject,
    bodyHtml: `
      <p>A new inquiry was submitted via the BloodConnect Contact Desk:</p>
      <div style="background:#181a26;border:1px solid #2a2d42;border-radius:12px;padding:18px;margin:18px 0;">
        <p style="margin:6px 0;"><strong>From:</strong> ${inquiry.name} (${inquiry.email})</p>
        <p style="margin:6px 0;"><strong>Phone:</strong> ${inquiry.phone || 'Not provided'}</p>
        <p style="margin:6px 0;"><strong>City:</strong> ${inquiry.city || 'Not provided'}</p>
        <p style="margin:6px 0;"><strong>Category:</strong> ${inquiry.category}</p>
      </div>
      <p><strong>Message:</strong></p>
      <blockquote style="margin:8px 0;padding:14px 18px;background:#10111a;border-left:3px solid #e63946;border-radius:6px;color:#eceef5;">
        ${inquiry.message.replace(/\n/g, '<br/>')}
      </blockquote>
    `,
  });

  const userHtml = wrapEmailLayout({
    badge: 'INQUIRY RECEIVED',
    title: `Thank you for contacting BloodConnect`,
    bodyHtml: `
      <p>Hi <strong>${inquiry.name}</strong>,</p>
      <p>We have received your message regarding <strong>"${inquiry.subject}"</strong> and saved your reference in our support system.</p>
      <p>Our coordination team will reply to <strong>${inquiry.email}</strong> shortly. For immediate life-critical blood emergencies, call our 24/7 helpline at <strong>1800-11-2345</strong>.</p>
    `,
  });

  const [adminRes, userRes] = await Promise.all([
    adminEmail
      ? safeSendMail({
          to: adminEmail,
          subject: `[Contact Form] ${inquiry.category}: ${inquiry.subject}`,
          html: adminHtml,
          replyTo: inquiry.email,
        })
      : Promise.resolve({ sent: false }),
    safeSendMail({
      to: inquiry.email,
      subject: `BloodConnect Support Receipt: ${inquiry.subject}`,
      html: userHtml,
    }),
  ]);

  return { adminEmail: adminRes, userEmail: userRes };
}

module.exports = {
  getTransporter,
  sendDonorRegistrationEmails,
  sendBloodRequestEmails,
  sendCampaignRegistrationEmail,
  sendContactEmails,
};
