const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const { registerSchema, loginSchema } = require('../validators/authValidator');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'your_super_secret_jwt_key', {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
};

const registerUser = async (req, res, next) => {
  try {
    const { error } = registerSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message });
    }

    const { phone, password, firstName, lastName, roleName, shopName, shopAddress } = req.body;

    const userExists = await prisma.user.findUnique({ where: { phone } });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this phone number' });
    }

    if (roleName === 'SHOP_OWNER' && !shopName) {
      return res.status(400).json({ success: false, message: 'Shop name is required for shop owners' });
    }

    const user = await prisma.$transaction(async (tx) => {
      let role = await tx.role.findUnique({ where: { name: roleName } });
      if (!role) {
        role = await tx.role.create({ data: { name: roleName } });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const newUser = await tx.user.create({
        data: {
          phone,
          password: hashedPassword,
          firstName,
          lastName,
          roleId: role.id
        },
        include: { role: true }
      });

      if (roleName === 'SHOP_OWNER') {
        const shop = await tx.shop.create({
          data: {
            name: shopName,
            address: shopAddress,
            phone: phone,
            ownerId: newUser.id
          }
        });

        const updatedUser = await tx.user.update({
          where: { id: newUser.id },
          data: { shopId: shop.id },
          include: { role: true }
        });
        return updatedUser;
      }

      return newUser;
    });

    // Fetch final user with shopId to include in response
    const finalUser = await prisma.user.findUnique({
      where: { id: user.id },
      include: { role: true }
    });

    res.status(201).json({
      success: true,
      data: {
        id: finalUser.id,
        phone: finalUser.phone,
        firstName: finalUser.firstName,
        lastName: finalUser.lastName,
        role: finalUser.role.name,
        shopId: finalUser.shopId,
        token: generateToken(finalUser.id),
      }
    });
  } catch (error) {
    next(error);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const { error } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message });
    }

    const { phone, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { phone },
      include: { role: true }
    });

    // If SHOP_OWNER has no shopId, auto-create a shop
    let finalUser = user;
    if (user && user.role.name === 'SHOP_OWNER' && !user.shopId) {
      const shop = await prisma.shop.create({
        data: { name: `${user.firstName} do'koni`, ownerId: user.id }
      });
      finalUser = await prisma.user.update({
        where: { id: user.id },
        data: { shopId: shop.id },
        include: { role: true }
      });
    }

    if (finalUser && (await bcrypt.compare(password, finalUser.password))) {
      res.json({
        success: true,
        data: {
          id: finalUser.id,
          phone: finalUser.phone,
          firstName: finalUser.firstName,
          lastName: finalUser.lastName,
          role: finalUser.role.name,
          shopId: finalUser.shopId,
          token: generateToken(finalUser.id),
        }
      });
    } else {
      res.status(401).json({ success: false, message: 'Invalid phone or password' });
    }
  } catch (error) {
    next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        phone: true,
        firstName: true,
        lastName: true,
        shopId: true,
        isActive: true,
        createdAt: true,
        role: {
          select: { name: true }
        }
      }
    });

    if (user) {
      res.json({ success: true, data: user });
    } else {
      res.status(404).json({ success: false, message: 'User not found' });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = { registerUser, loginUser, getProfile };
