
Object.defineProperty(exports, "__esModule", { value: true });

const {
  Decimal,
  objectEnumValues,
  makeStrictEnum,
  Public,
  getRuntime,
  skip
} = require('./runtime/index-browser.js')


const Prisma = {}

exports.Prisma = Prisma
exports.$Enums = {}

/**
 * Prisma Client JS version: 5.22.0
 * Query Engine version: 605197351a3c8bdd595af2d2a9bc3025bca48ea2
 */
Prisma.prismaVersion = {
  client: "5.22.0",
  engine: "605197351a3c8bdd595af2d2a9bc3025bca48ea2"
}

Prisma.PrismaClientKnownRequestError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientKnownRequestError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)};
Prisma.PrismaClientUnknownRequestError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientUnknownRequestError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.PrismaClientRustPanicError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientRustPanicError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.PrismaClientInitializationError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientInitializationError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.PrismaClientValidationError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientValidationError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.NotFoundError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`NotFoundError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.Decimal = Decimal

/**
 * Re-export of sql-template-tag
 */
Prisma.sql = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`sqltag is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.empty = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`empty is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.join = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`join is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.raw = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`raw is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.validator = Public.validator

/**
* Extensions
*/
Prisma.getExtensionContext = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`Extensions.getExtensionContext is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.defineExtension = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`Extensions.defineExtension is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}

/**
 * Shorthand utilities for JSON filtering
 */
Prisma.DbNull = objectEnumValues.instances.DbNull
Prisma.JsonNull = objectEnumValues.instances.JsonNull
Prisma.AnyNull = objectEnumValues.instances.AnyNull

Prisma.NullTypes = {
  DbNull: objectEnumValues.classes.DbNull,
  JsonNull: objectEnumValues.classes.JsonNull,
  AnyNull: objectEnumValues.classes.AnyNull
}



/**
 * Enums
 */

exports.Prisma.UserScalarFieldEnum = {
  id: 'id',
  name: 'name',
  mobile: 'mobile',
  email: 'email',
  passwordHash: 'passwordHash',
  role: 'role',
  createdAt: 'createdAt'
};

exports.Prisma.UserAddressScalarFieldEnum = {
  id: 'id',
  userId: 'userId',
  label: 'label',
  recipientName: 'recipientName',
  phone: 'phone',
  addressLine: 'addressLine',
  city: 'city',
  state: 'state',
  pincode: 'pincode',
  buyerGstin: 'buyerGstin',
  isDefault: 'isDefault',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.OtpVerificationScalarFieldEnum = {
  id: 'id',
  mobile: 'mobile',
  otpHash: 'otpHash',
  expiresAt: 'expiresAt',
  attemptCount: 'attemptCount',
  createdAt: 'createdAt'
};

exports.Prisma.ProductScalarFieldEnum = {
  id: 'id',
  name: 'name',
  description: 'description',
  price: 'price',
  quantity: 'quantity',
  category: 'category',
  categories: 'categories',
  externalUrl: 'externalUrl',
  pricePaise: 'pricePaise',
  gstRate: 'gstRate',
  hsnCode: 'hsnCode',
  imageUrl: 'imageUrl',
  imageUrls: 'imageUrls',
  mediaType: 'mediaType',
  stock: 'stock',
  isDeleted: 'isDeleted',
  createdAt: 'createdAt',
  weightGrams: 'weightGrams',
  lengthCm: 'lengthCm',
  breadthCm: 'breadthCm',
  heightCm: 'heightCm'
};

exports.Prisma.CartItemScalarFieldEnum = {
  id: 'id',
  userId: 'userId',
  productId: 'productId',
  quantity: 'quantity'
};

exports.Prisma.CouponScalarFieldEnum = {
  id: 'id',
  code: 'code',
  type: 'type',
  value: 'value',
  minOrderPaise: 'minOrderPaise',
  maxDiscountPaise: 'maxDiscountPaise',
  usageLimit: 'usageLimit',
  usedCount: 'usedCount',
  expiresAt: 'expiresAt',
  productId: 'productId',
  isActive: 'isActive',
  isVisible: 'isVisible',
  isOneTime: 'isOneTime',
  createdAt: 'createdAt'
};

exports.Prisma.CouponRedemptionScalarFieldEnum = {
  id: 'id',
  couponId: 'couponId',
  userId: 'userId',
  orderId: 'orderId',
  createdAt: 'createdAt'
};

exports.Prisma.StoreSettingsScalarFieldEnum = {
  id: 'id',
  shippingChargePaise: 'shippingChargePaise',
  codChargePaise: 'codChargePaise',
  brandName: 'brandName',
  logoUrl: 'logoUrl'
};

exports.Prisma.ClinicClassScalarFieldEnum = {
  id: 'id',
  title: 'title',
  description: 'description',
  posterUrl: 'posterUrl',
  startsAt: 'startsAt',
  durationMinutes: 'durationMinutes',
  pricePaise: 'pricePaise',
  whatsappGroupUrl: 'whatsappGroupUrl',
  isPublished: 'isPublished',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ClinicBookingScalarFieldEnum = {
  id: 'id',
  userId: 'userId',
  classId: 'classId',
  type: 'type',
  preferredAt: 'preferredAt',
  scheduledAt: 'scheduledAt',
  accessUrl: 'accessUrl',
  status: 'status',
  amountPaise: 'amountPaise',
  razorpayOrderId: 'razorpayOrderId',
  paymentId: 'paymentId',
  paidAt: 'paidAt',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.OrderScalarFieldEnum = {
  id: 'id',
  orderNumber: 'orderNumber',
  userId: 'userId',
  status: 'status',
  invoiceNumber: 'invoiceNumber',
  subtotalPaise: 'subtotalPaise',
  discountPaise: 'discountPaise',
  taxableAmountPaise: 'taxableAmountPaise',
  cgstPaise: 'cgstPaise',
  sgstPaise: 'sgstPaise',
  igstPaise: 'igstPaise',
  totalGstPaise: 'totalGstPaise',
  totalAmountPaise: 'totalAmountPaise',
  refundedAmountPaise: 'refundedAmountPaise',
  refundReason: 'refundReason',
  refundIds: 'refundIds',
  recipientName: 'recipientName',
  phone: 'phone',
  addressLine: 'addressLine',
  city: 'city',
  state: 'state',
  pincode: 'pincode',
  buyerGstin: 'buyerGstin',
  trackingId: 'trackingId',
  couponId: 'couponId',
  paymentId: 'paymentId',
  razorpayOrderId: 'razorpayOrderId',
  razorpaySignature: 'razorpaySignature',
  paymentMethod: 'paymentMethod',
  paymentInstrument: 'paymentInstrument',
  paymentReference: 'paymentReference',
  discountIncludesGst: 'discountIncludesGst',
  checkoutMode: 'checkoutMode',
  stockReserved: 'stockReserved',
  paidAt: 'paidAt',
  shippingChargePaise: 'shippingChargePaise',
  codChargePaise: 'codChargePaise',
  totalWeightKg: 'totalWeightKg',
  shiprocketOrderId: 'shiprocketOrderId',
  shipmentId: 'shipmentId',
  awbCode: 'awbCode',
  courierName: 'courierName',
  trackingUrl: 'trackingUrl',
  cancellationReason: 'cancellationReason',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ProductInventoryMovementScalarFieldEnum = {
  id: 'id',
  productId: 'productId',
  orderId: 'orderId',
  type: 'type',
  quantity: 'quantity',
  stockBefore: 'stockBefore',
  stockAfter: 'stockAfter',
  reference: 'reference',
  note: 'note',
  actor: 'actor',
  createdAt: 'createdAt'
};

exports.Prisma.OrderEventScalarFieldEnum = {
  id: 'id',
  orderId: 'orderId',
  type: 'type',
  status: 'status',
  message: 'message',
  actor: 'actor',
  amountPaise: 'amountPaise',
  paymentMethod: 'paymentMethod',
  paymentInstrument: 'paymentInstrument',
  createdAt: 'createdAt'
};

exports.Prisma.OrderSequenceScalarFieldEnum = {
  id: 'id',
  value: 'value'
};

exports.Prisma.OrderItemScalarFieldEnum = {
  id: 'id',
  orderId: 'orderId',
  productId: 'productId',
  productName: 'productName',
  hsnCode: 'hsnCode',
  quantity: 'quantity',
  unitPricePaise: 'unitPricePaise',
  gstRate: 'gstRate',
  discountPaise: 'discountPaise',
  taxableValuePaise: 'taxableValuePaise',
  cgstPaise: 'cgstPaise',
  sgstPaise: 'sgstPaise',
  igstPaise: 'igstPaise',
  totalPaise: 'totalPaise'
};

exports.Prisma.SortOrder = {
  asc: 'asc',
  desc: 'desc'
};

exports.Prisma.QueryMode = {
  default: 'default',
  insensitive: 'insensitive'
};


exports.Prisma.ModelName = {
  User: 'User',
  UserAddress: 'UserAddress',
  OtpVerification: 'OtpVerification',
  Product: 'Product',
  CartItem: 'CartItem',
  Coupon: 'Coupon',
  CouponRedemption: 'CouponRedemption',
  StoreSettings: 'StoreSettings',
  ClinicClass: 'ClinicClass',
  ClinicBooking: 'ClinicBooking',
  Order: 'Order',
  ProductInventoryMovement: 'ProductInventoryMovement',
  OrderEvent: 'OrderEvent',
  OrderSequence: 'OrderSequence',
  OrderItem: 'OrderItem'
};

/**
 * This is a stub Prisma Client that will error at runtime if called.
 */
class PrismaClient {
  constructor() {
    return new Proxy(this, {
      get(target, prop) {
        let message
        const runtime = getRuntime()
        if (runtime.isEdge) {
          message = `PrismaClient is not configured to run in ${runtime.prettyName}. In order to run Prisma Client on edge runtime, either:
- Use Prisma Accelerate: https://pris.ly/d/accelerate
- Use Driver Adapters: https://pris.ly/d/driver-adapters
`;
        } else {
          message = 'PrismaClient is unable to run in this browser environment, or has been bundled for the browser (running in `' + runtime.prettyName + '`).'
        }
        
        message += `
If this is unexpected, please open an issue: https://pris.ly/prisma-prisma-bug-report`

        throw new Error(message)
      }
    })
  }
}

exports.PrismaClient = PrismaClient

Object.assign(exports, Prisma)
