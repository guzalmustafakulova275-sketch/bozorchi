const jwt = require('jsonwebtoken');
const prisma = require('../config/db');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized to access this route' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    let user = await prisma.user.findUnique({ where: { id: decoded.id }, include: { role: true } });
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }

    if (user.role.name === 'SHOP_OWNER' && !user.shopId) {
      const shop = await prisma.shop.create({
        data: {
          name: `${user.firstName} do'koni`,
          ownerId: user.id
        }
      });
      user = await prisma.user.update({
        where: { id: user.id },
        data: { shopId: shop.id },
        include: { role: true }
      });
    }
    
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Token failed' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role.name)) {
      return res.status(403).json({ success: false, message: `User role ${req.user?.role?.name || 'UNKNOWN'} is not authorized` });
    }
    next();
  };
};

module.exports = { protect, authorize };
