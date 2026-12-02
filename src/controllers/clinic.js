const crypto = require("crypto");
const express = require("express");
const multer = require("multer");
const { authenticate, requireAdmin } = require("../middleware/auth");
const { AppError } = require("../middleware/error");
const config = require("../config");
const prisma = require("../prisma");
const { notifyClinicBookingStatus } = require("../utils/email");
const { uploadToCloudinary } = require("../utils/cloudinary");
const { getRazorpay } = require("../../services/razorpay");

const publicRouter = express.Router();
const customerRouter = express.Router();
const adminRouter = express.Router();
const maxPaise = 2_147_483_647;
const posterUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(req, file, callback) {
    if (/^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)) {
      callback(null, true);
      return;
    }
    callback(new AppError("Class posters must be JPEG, PNG, WEBP, or GIF images", 400));
  },
});

function isObjectId(value) {
  return typeof value === "string" && /^[a-f\d]{24}$/i.test(value);
}

function parseFutureDate(value, fieldName) {
  const date = new Date(value);
  if (typeof value !== "string" || Number.isNaN(date.getTime()) || date <= new Date()) {
    throw new AppError(`${fieldName} must be a future date and time`, 400);
  }
  return date;
}

function validateHttpsUrl(value, fieldName, optional = true) {
  if (value === undefined || value === null || value === "") {
    if (optional) return null;
    throw new AppError(`${fieldName} is required`, 400);
  }
  if (typeof value !== "string" || value.length > 2048) {
    throw new AppError(`${fieldName} must be a valid HTTPS URL`, 400);
  }
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new AppError(`${fieldName} must be a valid HTTPS URL`, 400);
  }
  if (url.protocol !== "https:" || !url.hostname || url.username || url.password) {
    throw new AppError(`${fieldName} must be a valid HTTPS URL`, 400);
  }
  return url.href;
}

function validateClass(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError("Class details are required", 400);
  }
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  if (!title || title.length > 120) throw new AppError("Class title must be between 1 and 120 characters", 400);
  if (!description || description.length > 2000) throw new AppError("Class description must be between 1 and 2000 characters", 400);
  if (!Number.isSafeInteger(body.durationMinutes) || body.durationMinutes < 15 || body.durationMinutes > 20160) {
    throw new AppError("Class duration must be between 15 minutes and 14 days", 400);
  }
  if (!Number.isSafeInteger(body.pricePaise) || body.pricePaise < 0 || body.pricePaise > maxPaise) {
    throw new AppError("Class price must be a non-negative whole number of paise", 400);
  }
  if (typeof body.isPublished !== "boolean") throw new AppError("Class publication status is required", 400);
  return {
    title,
    description,
    posterUrl: validateHttpsUrl(body.posterUrl, "Poster URL"),
    startsAt: parseFutureDate(body.startsAt, "Class start"),
    durationMinutes: body.durationMinutes,
    pricePaise: body.pricePaise,
    whatsappGroupUrl: validateHttpsUrl(body.whatsappGroupUrl, "WhatsApp group URL", !body.isPublished),
    isPublished: body.isPublished,
  };
}

function safeBooking(booking) {
  if (!booking) return booking;
  const canJoin = booking.status === "CONFIRMED" || booking.status === "PAID";
  return {
    ...booking,
    accessUrl: canJoin ? booking.accessUrl : null,
    ...(booking.clinicClass
      ? {
        clinicClass: {
          ...booking.clinicClass,
          whatsappGroupUrl: canJoin ? booking.clinicClass.whatsappGroupUrl : null,
        },
      }
      : {}),
  };
}

function safeEqualHex(expected, actual) {
  if (!/^[a-f\d]{64}$/i.test(actual || "")) return false;
  const expectedBuffer = Buffer.from(expected, "hex");
  const actualBuffer = Buffer.from(actual, "hex");
  return expectedBuffer.length === actualBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, actualBuffer);
}

publicRouter.get("/clinic/classes", async (req, res, next) => {
  try {
    const classes = await prisma.clinicClass.findMany({
      where: { isPublished: true, startsAt: { gt: new Date() } },
      orderBy: { startsAt: "asc" },
      select: {
        id: true,
        title: true,
        description: true,
        posterUrl: true,
        startsAt: true,
        durationMinutes: true,
        pricePaise: true,
      },
    });
    res.json({ success: true, classes });
  } catch (error) {
    next(error);
  }
});

customerRouter.get("/clinic/bookings/my", async (req, res, next) => {
  try {
    const bookings = await prisma.clinicBooking.findMany({
      where: { userId: req.user.id },
      include: { clinicClass: true },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, bookings: bookings.map(safeBooking) });
  } catch (error) {
    next(error);
  }
});

customerRouter.post("/clinic/bookings", async (req, res, next) => {
  try {
    const type = String(req.body?.type || "").toUpperCase();
    if (type === "CONSULTATION") {
      const preferredAt = parseFutureDate(req.body?.preferredAt, "Preferred session time");
      const booking = await prisma.clinicBooking.create({
        data: { userId: req.user.id, type, preferredAt, status: "REQUESTED" },
      });
      return res.status(201).json({ success: true, booking });
    }

    if (type !== "CLASS" || !isObjectId(req.body?.classId)) {
      throw new AppError("Choose a valid class to register", 400);
    }
    const clinicClass = await prisma.clinicClass.findFirst({
      where: { id: req.body.classId, isPublished: true, startsAt: { gt: new Date() } },
    });
    if (!clinicClass) throw new AppError("This class is no longer available", 404);
    if (clinicClass.pricePaise > 0 && !config.razorpay.configured) {
      throw new AppError("Online payments are not available for paid classes right now", 503);
    }
    const existing = await prisma.clinicBooking.findFirst({
      where: {
        userId: req.user.id,
        classId: clinicClass.id,
        status: { in: ["PAYMENT_PENDING", "APPROVED", "CONFIRMED", "PAID"] },
      },
    });
    if (existing) throw new AppError("You already registered for this class", 409);

    const booking = await prisma.clinicBooking.create({
      data: {
        userId: req.user.id,
        classId: clinicClass.id,
        type,
        scheduledAt: clinicClass.startsAt,
        status: clinicClass.pricePaise > 0 ? "PAYMENT_PENDING" : "CONFIRMED",
        amountPaise: clinicClass.pricePaise,
      },
      include: { clinicClass: true },
    });
    const emailSent = booking.status === "CONFIRMED"
      ? await notifyClinicBookingStatus(booking.id, "CONFIRMED")
      : false;
    res.status(201).json({ success: true, booking: safeBooking(booking), emailSent });
  } catch (error) {
    next(error);
  }
});

customerRouter.post("/clinic/bookings/:id/payment/create-order", async (req, res, next) => {
  try {
    if (!config.razorpay.configured) throw new AppError("Online payments are not available right now", 503);
    if (!isObjectId(req.params.id)) throw new AppError("Invalid booking", 400);
    const booking = await prisma.clinicBooking.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: { clinicClass: true },
    });
    if (!booking) throw new AppError("Booking not found", 404);
    if (!["APPROVED", "PAYMENT_PENDING"].includes(booking.status) || booking.amountPaise <= 0) {
      throw new AppError("This booking is not ready for payment", 409);
    }
    if (booking.razorpayOrderId) {
      return res.json({
        success: true,
        razorpayKeyId: config.razorpay.keyId,
        razorpayOrderId: booking.razorpayOrderId,
        amountPaise: booking.amountPaise,
        currency: "INR",
      });
    }
    const order = await getRazorpay().orders.create({
      amount: booking.amountPaise,
      currency: "INR",
      receipt: booking.id,
      notes: { bookingId: booking.id, userId: req.user.id, type: booking.type },
    });
    await prisma.clinicBooking.update({
      where: { id: booking.id },
      data: { razorpayOrderId: order.id, status: "PAYMENT_PENDING" },
    });
    res.status(201).json({
      success: true,
      razorpayKeyId: config.razorpay.keyId,
      razorpayOrderId: order.id,
      amountPaise: booking.amountPaise,
      currency: "INR",
    });
  } catch (error) {
    next(error);
  }
});

customerRouter.post("/clinic/bookings/:id/payment/verify", async (req, res, next) => {
  try {
    if (!config.razorpay.configured) throw new AppError("Online payments are not available right now", 503);
    if (!isObjectId(req.params.id)) throw new AppError("Invalid booking", 400);
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    if (
      typeof razorpay_order_id !== "string" ||
      typeof razorpay_payment_id !== "string" ||
      typeof razorpay_signature !== "string"
    ) {
      throw new AppError("Missing Razorpay payment verification details", 400);
    }
    const signature = crypto
      .createHmac("sha256", config.razorpay.keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");
    if (!safeEqualHex(signature, razorpay_signature)) throw new AppError("Invalid payment signature", 400);

    const booking = await prisma.clinicBooking.findFirst({
      where: { id: req.params.id, userId: req.user.id, razorpayOrderId: razorpay_order_id },
    });
    if (!booking) throw new AppError("Booking payment not found", 404);
    if (booking.status === "PAID" && booking.paymentId === razorpay_payment_id) {
      return res.json({ success: true, booking });
    }
    const payment = await getRazorpay().payments.fetch(razorpay_payment_id);
    if (
      payment.order_id !== razorpay_order_id ||
      payment.amount !== booking.amountPaise ||
      payment.currency !== "INR" ||
      payment.status !== "captured"
    ) {
      throw new AppError("Razorpay payment is not captured for the expected amount", 409);
    }
    const updated = await prisma.clinicBooking.updateMany({
      where: { id: booking.id, status: "PAYMENT_PENDING", paymentId: null },
      data: { status: "PAID", paymentId: razorpay_payment_id, paidAt: new Date() },
    });
    const saved = await prisma.clinicBooking.findUnique({
      where: { id: booking.id },
      include: { clinicClass: true },
    });
    if (!updated.count && saved.status !== "PAID") {
      throw new AppError("Booking changed while payment was being verified", 409);
    }
    if (updated.count) {
      notifyClinicBookingStatus(saved.id, "PAID").catch((error) => {
        console.error(`[email] Could not queue clinic payment update: ${error.code || error.name || "email error"}`);
      });
    }
    res.json({ success: true, booking: safeBooking(saved) });
  } catch (error) {
    next(error);
  }
});

adminRouter.get("/clinic/classes", authenticate, requireAdmin, async (req, res, next) => {
  try {
    const classes = await prisma.clinicClass.findMany({ orderBy: { startsAt: "desc" } });
    res.json({ success: true, classes });
  } catch (error) {
    next(error);
  }
});

adminRouter.post("/clinic/classes/poster", authenticate, requireAdmin, posterUpload.single("poster"), async (req, res, next) => {
  try {
    if (!req.file) throw new AppError("Choose a class poster image to upload", 400);
    const upload = await uploadToCloudinary(req.file.buffer, "blessing_clinic_classes");
    if (!upload?.secure_url) throw new AppError("Cloudinary did not return a secure poster URL", 502);
    let posterUrl;
    try {
      posterUrl = validateHttpsUrl(upload.secure_url, "Poster URL", false);
    } catch {
      throw new AppError("Cloudinary returned an invalid poster URL", 502);
    }
    res.status(201).json({ success: true, posterUrl });
  } catch (error) {
    next(error);
  }
});

adminRouter.post("/clinic/classes", authenticate, requireAdmin, async (req, res, next) => {
  try {
    const clinicClass = await prisma.clinicClass.create({ data: validateClass(req.body) });
    res.status(201).json({ success: true, clinicClass });
  } catch (error) {
    next(error);
  }
});

adminRouter.put("/clinic/classes/:id", authenticate, requireAdmin, async (req, res, next) => {
  try {
    if (!isObjectId(req.params.id)) throw new AppError("Invalid class", 400);
    const clinicClass = await prisma.clinicClass.update({
      where: { id: req.params.id },
      data: validateClass(req.body),
    });
    res.json({ success: true, clinicClass });
  } catch (error) {
    next(error);
  }
});

adminRouter.delete("/clinic/classes/:id", authenticate, requireAdmin, async (req, res, next) => {
  try {
    if (!isObjectId(req.params.id)) throw new AppError("Invalid class", 400);
    const clinicClass = await prisma.clinicClass.update({
      where: { id: req.params.id },
      data: { isPublished: false },
    });
    res.json({ success: true, clinicClass });
  } catch (error) {
    next(error);
  }
});

adminRouter.get("/clinic/bookings", authenticate, requireAdmin, async (req, res, next) => {
  try {
    const bookings = await prisma.clinicBooking.findMany({
      include: { user: { select: { id: true, name: true, mobile: true, email: true } }, clinicClass: true },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    res.json({ success: true, bookings });
  } catch (error) {
    next(error);
  }
});

adminRouter.patch("/clinic/bookings/:id", authenticate, requireAdmin, async (req, res, next) => {
  try {
    if (!isObjectId(req.params.id)) throw new AppError("Invalid booking", 400);
    const booking = await prisma.clinicBooking.findUnique({ where: { id: req.params.id } });
    if (!booking) throw new AppError("Booking not found", 404);
    const status = String(req.body?.status || "").toUpperCase();
    if (booking.type !== "CONSULTATION" || booking.status !== "REQUESTED") {
      throw new AppError("Only pending one-to-one session requests can be updated", 409);
    }
    if (status === "DECLINED") {
      const result = await prisma.clinicBooking.updateMany({
        where: { id: booking.id, type: "CONSULTATION", status: "REQUESTED" },
        data: { status: "DECLINED" },
      });
      if (!result.count) throw new AppError("The session request has already changed", 409);
      const updated = await prisma.clinicBooking.findUnique({
        where: { id: booking.id },
        include: { user: { select: { id: true, name: true, mobile: true, email: true } }, clinicClass: true },
      });
      const emailSent = await notifyClinicBookingStatus(updated.id, updated.status);
      return res.json({ success: true, booking: updated, emailSent });
    }
    if (status !== "APPROVED") {
      throw new AppError("Choose APPROVED or DECLINED for a pending session request", 400);
    }
    if (!Number.isSafeInteger(req.body.amountPaise) || req.body.amountPaise < 0 || req.body.amountPaise > maxPaise) {
      throw new AppError("Session fee must be a non-negative whole number of paise", 400);
    }
    const scheduledAt = parseFutureDate(req.body.scheduledAt, "Confirmed session time");
    const accessUrl = validateHttpsUrl(req.body.accessUrl, "Session access link", false);
    const result = await prisma.clinicBooking.updateMany({
      where: { id: booking.id, type: "CONSULTATION", status: "REQUESTED" },
      data: {
        scheduledAt,
        accessUrl,
        amountPaise: req.body.amountPaise,
        status: req.body.amountPaise > 0 ? "APPROVED" : "CONFIRMED",
      },
    });
    if (!result.count) throw new AppError("The session request has already changed", 409);
    const updated = await prisma.clinicBooking.findUnique({
      where: { id: booking.id },
      include: { user: { select: { id: true, name: true, mobile: true, email: true } }, clinicClass: true },
    });
    const emailSent = await notifyClinicBookingStatus(updated.id, updated.status);
    res.json({ success: true, booking: updated, emailSent });
  } catch (error) {
    next(error);
  }
});

module.exports = { publicRouter, customerRouter, adminRouter, validateClass, safeBooking };
