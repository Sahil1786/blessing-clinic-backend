const config = require('../src/config');
const { PrismaClient } = require('../generated/prisma');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const password = process.env.MAIN_ADMIN_PASSWORD;
  if (password && password.length < 12) {
    throw new Error('MAIN_ADMIN_PASSWORD must be at least 12 characters long when set');
  }
  if (!/^[6-9]\d{9}$/.test(config.mainAdmin.mobile)) {
    throw new Error('Set MAIN_ADMIN_MOBILE to a valid 10-digit Indian number; administrator login requires OTP');
  }
  const email = config.mainAdmin.email;
  const mobile = config.mainAdmin.mobile;
  const passwordHash = password ? await bcrypt.hash(password, 12) : null;

  await prisma.user.upsert({
    where: email ? { email } : { mobile },
    update: {
      name: config.mainAdmin.name,
      mobile: mobile || undefined,
      role: 'ADMIN',
      ...(passwordHash ? { passwordHash } : {}),
    },
    create: {
      name: config.mainAdmin.name,
      email: email || null,
      mobile: mobile || null,
      passwordHash,
      role: 'ADMIN',
    },
  });

  const defaultCoupons = [
    { code: 'NEW10', type: 'FLAT', value: 1000 },
    { code: 'NEW20', type: 'PERCENT', value: 20 },
  ];
  for (const coupon of defaultCoupons) {
    await prisma.coupon.upsert({
      where: { code: coupon.code },
      update: {
        type: coupon.type,
        value: coupon.value,
        minOrderPaise: 0,
        maxDiscountPaise: null,
        usageLimit: null,
        expiresAt: null,
        productId: null,
        isActive: true,
      },
      create: {
        ...coupon,
        minOrderPaise: 0,
        maxDiscountPaise: null,
        usageLimit: null,
        expiresAt: null,
      },
    });
  }

  console.log('Main admin seeded successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());