import nodemailer from 'nodemailer';
import { Resend } from 'resend';
import { debugLog, debugError } from './logger.js';
// this is mailing options
export const sendMail = async (toAddress, sub, msg = '', imageUrl = '', htmlTemplate = '') => {
  const sendService = process.env.SEND_MAIL || 'nodemailer'; // Default to nodemailer

  // NODE MAILER implementation
  if (sendService === 'nodemailer') {
    debugLog('Preparing to send email using Nodemailer...');
    
    const transporter = nodemailer.createTransporter({
      service: 'gmail', // Gmail service
      auth: {
        user: process.env.EMAIL_USER, // Environment variable for email
        pass: process.env.EMAIL_PASS, // Environment variable for app password
      },
    });

    transporter.verify((error, success) => {
      if (error) {
        debugError('Transporter verification failed:', error);
      } else {
        debugLog('Transporter verified successfully:', success);
      }
    });

    const mailOptions = {
      from: '"Event Manager" <event6803@gmail.com>', // Sender's email
      to: toAddress, // Recipient's email
      subject: sub, // Subject line
      text: msg, // Plain text message
      ...(htmlTemplate && { html: htmlTemplate }), // Optional HTML template
      attachments: imageUrl
        ? [
            {
              filename: 'yourID.jpg', // Attachment filename
              path: imageUrl, // File path or URL
            },
          ]
        : [], // No attachments if imageUrl is empty
    };

    try {
      debugLog('Sending email with options:', mailOptions);
      const info = await transporter.sendMail(mailOptions);
      debugLog('Email sent successfully:', info.response);
      return info; // Optional: Return info for further use
    } catch (error) {
      debugError('Error sending email:', error.message);
      throw error; // Throw error to handle it in calling code
    }
  } else if (sendService === 'resend') {
    // RESEND implementation
    debugLog('Preparing to send email using Resend...');
    
    const resend = new Resend(process.env.RS_API_KEY);
    
    const emailOptions = {
      from: process.env.RS_FROM || 'onboarding@resend.dev',
      to: toAddress,
      subject: sub,
      html: htmlTemplate || `<p>${msg}</p>`, // Use htmlTemplate if provided, else wrap msg in p
      // Note: Attachments not implemented for Resend in this version
    };

    try {
      debugLog('Sending email with options:', emailOptions);
      const email = await resend.emails.send(emailOptions);
      debugLog('Email sent successfully:', email);
      return email;
    } catch (error) {
      debugError('Error sending email:', error.message);
      throw error;
    }
  } else if (sendService === 'brevo') {
    debugLog("Preparing to send email via Brevo...");

    const payload = {
      sender: {
        name: process.env.BR_SENDER_NAME || "Event Manager",
        email: process.env.BR_SENDER, // must be verified in Brevo
      },
      to: [{ email: toAddress }],
      subject: sub,
      textContent: msg || undefined,
      htmlContent: htmlTemplate || undefined,
    };

    // Optional: attach an image from a URL (must be reachable publicly)
    if (imageUrl) {
      try {
        debugLog("Fetching attachment from URL:", imageUrl);
        const r = await fetch(imageUrl);
        if (!r.ok) throw new Error(`Attachment fetch failed: ${r.status}`);
        const buf = Buffer.from(await r.arrayBuffer());

        payload.attachment = [
          {
            name: "yourID.jpg",
            content: buf.toString("base64"),
          },
        ];
      } catch (e) {
        debugError("Failed to prepare attachment:", e?.message || e);
        throw e;
      }
    }

    try {
      debugLog("Sending email with Brevo payload:", {
        ...payload,
        // Don't log base64 attachment content
        attachment: payload.attachment ? [{ name: payload.attachment[0].name }] : undefined,
      });

      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": process.env.BREVO_API_KEY,
          "Content-Type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errText = await res.text();
        debugError("Brevo send failed:", res.status, errText);
        throw new Error(`Brevo send failed: ${res.status} ${errText}`);
      }

      const data = await res.json();
      debugLog("Email sent successfully via Brevo:", data);
      return data;
    } catch (error) {
      debugError("Error sending email via Brevo:", error?.message || error);
      throw error;
    }
  }
  else {
    throw new Error(`Unsupported SEND_MAIL service: ${sendService}`);
  }
};



// Brevo Transactional Email API (HTTPS) — works on Render Free.
export const testMail = async (res) => {

  debugLog("Preparing to send email via Brevo...");

  const payload = {
    sender: {
      name: process.env.BR_SENDER_NAME || "Event Manager",
      email: process.env.BR_SENDER, // must be verified in Brevo
    },
    to: [{ email: 'jainethinm@gmail.com' }],
    subject: "testing",
    textContent: " msg going " || undefined,
    htmlContent: `<p>We're excited to have you!</p>
                    <p>Please Present your QR code to enter</p>
                    <span>Registration Number QR Code:</span>
                    <br/>`,
  };

  // // Optional: attach an image from a URL (must be reachable publicly)
  // if (imageUrl) {
  //   try {
  //     debugLog("Fetching attachment from URL:", imageUrl);
  //     const r = await fetch(imageUrl);
  //     if (!r.ok) throw new Error(`Attachment fetch failed: ${r.status}`);
  //     const buf = Buffer.from(await r.arrayBuffer());

  //     payload.attachment = [
  //       {
  //         name: "yourID.jpg",
  //         content: buf.toString("base64"),
  //       },
  //     ];
  //   } catch (e) {
  //     debugError("Failed to prepare attachment:", e?.message || e);
  //     throw e;
  //   }
  // }

  try {
    debugLog("Sending email with Brevo payload:", {
      ...payload,
      // Don't log base64 attachment content
      attachment: payload.attachment ? [{ name: payload.attachment[0].name }] : undefined,
    });

    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": process.env.BREVO_API_KEY,
        "Content-Type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text();
      debugError("Brevo send failed:", res.status, errText);
      throw new Error(`Brevo send failed: ${res.status} ${errText}`);
    }

    const data = await res.json();
    debugLog("Email sent successfully via Brevo:", data);
    return data;
  } catch (error) {
    debugError("Error sending email via Brevo:", error?.message || error);
    throw error;
  }
};
