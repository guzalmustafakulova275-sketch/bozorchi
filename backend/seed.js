const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const roles = ['SUPER_ADMIN', 'SELLER', 'BUYER'];
  
  for (const roleName of roles) {
    let role = await prisma.role.findUnique({ where: { name: roleName } });
    if (!role) {
      await prisma.role.create({ data: { name: roleName } });
    }
  }

  const superAdminRole = await prisma.role.findUnique({ where: { name: 'SUPER_ADMIN' } });
  const sellerRole = await prisma.role.findUnique({ where: { name: 'SELLER' } });
  const buyerRole = await prisma.role.findUnique({ where: { name: 'BUYER' } });

  const salt = await bcrypt.genSalt(10);

  // Super Admin
  const adminExists = await prisma.user.findUnique({ where: { phone: '+998901234567' } });
  if (!adminExists) {
    const p1 = await bcrypt.hash('admin123', salt);
    await prisma.user.create({
      data: { phone: '+998901234567', password: p1, firstName: 'Super', lastName: 'Admin', roleId: superAdminRole.id }
    });
    console.log('Admin user created (+998901234567)');
  }

  // Seller
  const sellerExists = await prisma.user.findUnique({ where: { phone: '+998901111111' } });
  if (!sellerExists) {
    const p2 = await bcrypt.hash('seller123', salt);
    await prisma.user.create({
      data: { phone: '+998901111111', password: p2, firstName: 'Ali', lastName: 'Sotuvchi', roleId: sellerRole.id }
    });
    console.log('Seller user created (+998901111111)');
  }

  // Buyer
  const buyerExists = await prisma.user.findUnique({ where: { phone: '+998902222222' } });
  if (!buyerExists) {
    const p3 = await bcrypt.hash('buyer123', salt);
    await prisma.user.create({
      data: { phone: '+998902222222', password: p3, firstName: 'Vali', lastName: 'Xaridor', roleId: buyerRole.id }
    });
    console.log('Buyer user created (+998902222222)');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
