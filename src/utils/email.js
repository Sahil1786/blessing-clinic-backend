const nodemailer = require("nodemailer");
const config = require("../config");
const prisma = require("../prisma");
const { getStoreSettings } = require("./storeSettings");

const isConfigured = Boolean(config.email.user && config.email.pass);
const transporter = isConfigured
  ? nodemailer.createTransport({
      host: config.email.host,
      port: config.email.port,
      secure: config.email.secure,
      auth: { user: config.email.user, pass: config.email.pass },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 20000,
    })
  : null;

function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function safeHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

function renderEmailHtml(subject, lines, settings = getStoreSettings()) {
  const safeLines = Array.isArray(lines) ? lines.map((line) => String(line ?? "")) : [];
  const preheader = escapeHtml(safeLines[1] || subject);
  const brandName = settings.brandName || "Blessing Clinic";
  const escapedBrandName = escapeHtml(brandName);
  const logo = settings.logoUrl
    ? `<img src="${escapeHtml(settings.logoUrl)}" alt="" width="34" height="34" style="display:inline-block;width:34px;height:34px;border-radius:11px;object-fit:contain;vertical-align:middle;">`
    : `<span style="display:inline-block;width:34px;height:34px;border-radius:11px;background:#486653;color:#dce8c3;text-align:center;line-height:34px;font-size:18px;">♥</span>`;
  const greeting = safeLines[0] || "";
  const details = [];
  const paragraphs = [];
  const detailLabels = new Set(["Order", "Status", "Total", "Delivering to", "Items", "Tracking", "Booking", "Schedule", "Fee", "Payment", "Access link", "Dashboard"]);

  for (const line of safeLines.slice(1)) {
    const separator = line.indexOf(":");
    const label = separator > 0 ? line.slice(0, separator) : "";
    if (detailLabels.has(label)) {
      details.push({ label, value: line.slice(separator + 1).trim() });
    } else if (line) {
      paragraphs.push(line);
    }
  }

  const paragraphRows = paragraphs.map((paragraph) => `
    <tr>
      <td style="padding:0 0 14px;color:#465448;font-size:15px;line-height:1.75;">
        ${escapeHtml(paragraph)}
      </td>
    </tr>`).join("");
  const detailRows = details.map(({ label, value }) => {
    const linkUrl = ["Dashboard", "Access link"].includes(label) ? safeHttpUrl(value) : null;
    const linkText = label === "Dashboard" ? "Open my sessions &amp; classes" : "Open your join link";
    const safeValue = linkUrl
      ? `<a href="${escapeHtml(linkUrl)}" style="color:#486653;text-decoration:underline;">${linkText}</a>`
      : escapeHtml(value);
    return `
    <tr>
      <td valign="top" style="padding:12px 14px;border-bottom:1px solid #e7ece3;color:#687568;font-size:12px;line-height:1.5;width:34%;">${escapeHtml(label)}</td>
      <td valign="top" style="padding:12px 14px;border-bottom:1px solid #e7ece3;color:#29392e;font-size:13px;font-weight:600;line-height:1.6;word-break:break-word;">${safeValue}</td>
    </tr>`;
  }).join("");
  const detailCard = details.length ? `
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:8px 0 24px;border:1px solid #e7ece3;border-radius:12px;background:#f8faf6;">
                  ${detailRows}
                </table>` : "";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background:#f4f6f1;font-family:Arial,Helvetica,sans-serif;color:#29392e;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${preheader}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f4f6f1;padding:36px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;">
            <tr>
              <td style="padding:0 0 16px 4px;">
                ${logo}
                <span style="padding-left:9px;color:#29392e;font-size:17px;font-weight:700;letter-spacing:.1px;vertical-align:middle;">${escapedBrandName}</span>
              </td>
            </tr>
            <tr>
              <td style="padding:0;background:#fff;border:1px solid #e4e9e0;border-radius:16px;box-shadow:0 8px 28px rgba(41,57,46,.06);">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr><td height="5" style="height:5px;border-radius:16px 16px 0 0;background:#78916e;font-size:0;line-height:0;">&nbsp;</td></tr>
                  <tr>
                    <td style="padding:34px 38px 14px;">
                      <p style="margin:0 0 10px;color:#66806a;font-size:10px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;">A NOTE FROM THE CLINIC</p>
                      <h1 style="margin:0;color:#29392e;font-size:26px;line-height:1.3;font-weight:700;">${escapeHtml(subject)}</h1>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:8px 38px 30px;">
                      <p style="margin:0 0 16px;color:#29392e;font-size:15px;font-weight:700;line-height:1.6;">${escapeHtml(greeting)}</p>
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                        ${paragraphRows}
                      </table>
                      ${detailCard}
                      <p style="margin:0;border-top:1px solid #e7ece3;padding-top:20px;color:#687568;font-size:13px;line-height:1.7;">
                        With care,<br><strong style="color:#486653;">${escapedBrandName}</strong>
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:18px 24px 0;color:#788378;font-size:11px;line-height:1.8;">
                You’re receiving this email because you have an account or order with ${escapedBrandName}.<br>
                For your security, never share your password or one-time sign-in code.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

async function sendCustomerEmail(to, subject, lines) {
  const settings = getStoreSettings();
  const brandName = settings.brandName || "Blessing Clinic";
  if (!to) {
    console.info(`[email] Skipping "${subject}": customer email address is not set`);
    return false;
  }
  if (!transporter) {
    console.warn(`[email] Skipping "${subject}": SMTP credentials are not configured`);
    return false;
  }
  const text = [brandName, "", ...lines, "", `With care,\n${brandName}`].join("\n");
  const html = renderEmailHtml(subject, lines, settings);
  try {
    await transporter.sendMail({
      from: { name: brandName, address: config.email.user },
      to,
      subject,
      text,
      html,
    });
    console.info(`[email] Sent "${subject}"`);
    return true;
  } catch (error) {
    console.error(
      `[email] Could not send "${subject}": ${error.code || error.name || "SMTP error"}`
    );
    return false;
  }
}

async function notifyAccountCreated(user) {
  if (!user) return false;
  const brandName = getStoreSettings().brandName || "Blessing Clinic";
  return sendCustomerEmail(user?.email, `Welcome to ${brandName}`, [
    `Hello ${user.name},`,
    "Your account is ready. Sign in to manage your session requests, class registrations, and product orders.",
    "Thank you for joining the Blessing Clinic community.",
  ]);
}

async function notifyEmailUpdated(user) {
  const brandName = getStoreSettings().brandName || "Blessing Clinic";
  return sendCustomerEmail(user?.email, `Email saved · ${brandName}`, [
    `Hello ${user.name},`,
    "This email address is now saved for your account and future order updates.",
    "If you did not make this change, please contact the clinic.",
  ]);
}

const orderMessages = {
  PAYMENT_PENDING: ["Payment started", "Your order is waiting for online payment confirmation."],
  PAYMENT_REVIEW: ["Payment needs attention", "We are reviewing a payment issue and will contact you with an update."],
  CONFIRMED: ["Order confirmed", "Your order is confirmed and being prepared."],
  PAID: ["Payment confirmed", "We received your payment and confirmed your order."],
  CANCELLED: ["Order cancelled", "Your order has been cancelled. Any eligible refund will be processed to the original payment method."],
  SHIPPED: ["Your order is on its way", "Your order has been marked as shipped."],
  DELIVERED: ["Your order was delivered", "Your order has been marked as delivered. We hope you love it."],
  REFUNDED: ["Refund update", "A refund has been initiated for your order."],
};

const clinicMessages = {
  APPROVED: ["Your session is ready for payment", "The clinic confirmed your session time and fee. Complete payment from your account dashboard to confirm your booking."],
  CONFIRMED: ["Your booking is confirmed", "Your free booking is confirmed. Use the join link below to access your session or class."],
  DECLINED: ["Session request update", "The clinic could not confirm this request. Please contact the clinic if you would like help choosing another time."],
  PAID: ["Your booking is confirmed", "Your payment was received. Use the join link below to access your session or class."],
};

function getClinicDashboardUrl() {
  const origins = [
    config.publicStoreUrl,
    ...config.allowedOrigins.filter((origin) => origin.startsWith("https://")),
    ...config.allowedOrigins.filter((origin) => origin.startsWith("http://")),
    "http://localhost:5173",
  ];
  for (const origin of origins) {
    const safeOrigin = safeHttpUrl(origin);
    if (!safeOrigin) continue;
    const url = new URL(safeOrigin);
    url.pathname = "/";
    url.search = "?clinicBookings=1";
    url.hash = "clinic";
    return url.href;
  }
  throw new Error("No valid storefront URL is configured for clinic booking emails");
}

async function notifyClinicBookingStatus(bookingId, eventType) {
  const message = clinicMessages[eventType];
  if (!message) return false;
  try {
    const booking = await prisma.clinicBooking.findUnique({
      where: { id: bookingId },
      include: {
        user: { select: { name: true, email: true } },
        clinicClass: { select: { title: true, startsAt: true, whatsappGroupUrl: true } },
      },
    });
    if (!booking) {
      console.warn(`[email] Skipping clinic update "${eventType}": booking was not found`);
      return false;
    }
    if (!booking.user?.email) {
      console.info(`[email] Skipping clinic update "${eventType}": customer email address is not set`);
      return false;
    }
    const isClass = booking.type === "CLASS";
    const accessUrl = eventType === "PAID" || eventType === "CONFIRMED"
      ? isClass
        ? booking.clinicClass?.whatsappGroupUrl
        : booking.accessUrl
      : null;
    const schedule = isClass
      ? booking.clinicClass?.startsAt
      : booking.scheduledAt || booking.preferredAt;
    const scheduledText = schedule
      ? new Date(schedule).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Kolkata",
      })
      : "";
    const paymentText = eventType === "APPROVED"
      ? "Pay securely from your account dashboard."
      : eventType === "CONFIRMED"
        ? "No payment required."
        : eventType === "PAID"
          ? "Payment received; booking confirmed."
          : "No payment was taken.";
    const brandName = getStoreSettings().brandName || "Blessing Clinic";
    return await sendCustomerEmail(
      booking.user.email,
      `${message[0]} · ${brandName}`,
      [
        `Hello ${booking.user.name},`,
        message[1],
        `Booking: ${isClass ? booking.clinicClass?.title || "Live class" : "One-to-one session"}`,
        ...(scheduledText ? [`Schedule: ${scheduledText}`] : []),
        ...(eventType !== "DECLINED"
          ? [`Fee: ₹${(booking.amountPaise / 100).toFixed(2)}${booking.amountPaise === 0 ? " (Free)" : ""}`]
          : []),
        `Status: ${booking.status}`,
        `Payment: ${paymentText}`,
        ...(accessUrl ? [`Access link: ${accessUrl}`] : []),
        `Dashboard: ${getClinicDashboardUrl()}`,
      ],
    );
  } catch (error) {
    console.error(
      `[email] Could not prepare clinic update ${bookingId}: ${error.code || error.name || "email error"}`
    );
    return false;
  }
}

async function notifyOrderStatus(orderId, eventType) {
  const message = orderMessages[eventType];
  if (!message) return;
  try {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        user: { select: { name: true, email: true } },
        items: { select: { productName: true, quantity: true } },
      },
    });
    if (!order) {
      console.warn(`[email] Skipping order update "${eventType}": order was not found`);
      return false;
    }
    if (!order.user?.email) {
      console.info(`[email] Skipping order update "${eventType}": customer email address is not set`);
      return false;
    }
    await sendCustomerEmail(order.user.email, `${message[0]} · ${order.orderNumber || order.id}`, [
      `Hello ${order.user.name},`,
      message[1],
      `Order: ${order.orderNumber || order.id}`,
      `Status: ${order.status}`,
      `Total: ₹${(order.totalAmountPaise / 100).toFixed(2)}`,
      ...(order.paymentInstrument ? [`Payment method: ${order.paymentInstrument.toUpperCase()}`] : []),
      ...(order.paymentId ? [`Payment ID: ${order.paymentId}`] : []),
      ...(order.paymentReference ? [`Payment reference: ${order.paymentReference}`] : []),
      `Delivering to: ${order.recipientName}, ${order.addressLine}, ${order.city}, ${order.state} ${order.pincode}`,
      ...(order.items?.length
        ? [`Items: ${order.items.map((item) => `${item.productName} × ${item.quantity}`).join(", ")}`]
        : []),
      ...(order.trackingId ? [`Tracking: ${order.trackingId}`] : []),
    ]);
  } catch (error) {
    console.error(
      `[email] Could not prepare order update ${orderId}: ${error.code || error.name || "email error"}`
    );
  }
}

module.exports = {
  isConfigured,
  renderEmailHtml,
  sendCustomerEmail,
  notifyAccountCreated,
  notifyEmailUpdated,
  notifyOrderStatus,
  notifyClinicBookingStatus,
};
