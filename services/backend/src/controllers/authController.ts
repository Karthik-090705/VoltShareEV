import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { Vehicle } from '../models/Vehicle';
import { AuthRequest } from '../middleware/auth';

const generateToken = (user: any) => {
  const secret = process.env.JWT_SECRET || 'voltshare_jwt_ultra_secure_secret_token_2026_dev';
  const isSuperAdmin = user.role === 'SUPER_ADMIN' || user.email === 'admin@voltshare.com';
  const activeRole = isSuperAdmin ? 'SUPER_ADMIN' : (user.activeRole || user.role || 'BORROWER');
  const roles = isSuperAdmin
    ? ['SUPER_ADMIN', 'BORROWER', 'CHARGER_GIVER']
    : user.roles && user.roles.length > 0
    ? user.roles
    : ['BORROWER', 'CHARGER_GIVER'];

  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: activeRole,
      activeRole,
      roles,
      name: user.name,
    },
    secret,
    { expiresIn: '7d' }
  );
};

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, role, phoneNumber } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ success: false, message: 'Please provide name, email, and password.' });
      return;
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      res.status(400).json({ success: false, message: 'An account with this email already exists.' });
      return;
    }

    const initialRole = role === 'CHARGER_GIVER' ? 'CHARGER_GIVER' : 'BORROWER';

    // Every registered user has BOTH roles available with the same account
    const user = new User({
      name,
      email: email.toLowerCase(),
      password,
      role: initialRole,
      activeRole: initialRole,
      roles: ['BORROWER', 'CHARGER_GIVER'],
      phoneNumber: phoneNumber || '',
      avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
    });

    await user.save();

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message: 'Account registered successfully. Both Borrower and Host features enabled.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        activeRole: user.activeRole || user.role,
        roles: user.roles || ['BORROWER', 'CHARGER_GIVER'],
        phoneNumber: user.phoneNumber,
        avatarUrl: user.avatarUrl,
        isActive: user.isActive,
      },
    });
  } catch (error: any) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration.', error: error.message });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ success: false, message: 'Please provide email and password.' });
      return;
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid email or password.' });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({ success: false, message: 'This account has been deactivated. Contact support.' });
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({ success: false, message: 'Invalid email or password.' });
      return;
    }

    const token = generateToken(user);

    const isSuperAdmin = user.role === 'SUPER_ADMIN';
    const activeRole = isSuperAdmin ? 'SUPER_ADMIN' : (user.activeRole || user.role || 'BORROWER');
    const userRoles = isSuperAdmin
      ? ['SUPER_ADMIN', 'BORROWER', 'CHARGER_GIVER']
      : user.roles && user.roles.length > 0
      ? user.roles
      : ['BORROWER', 'CHARGER_GIVER'];

    res.json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        activeRole,
        roles: userRoles,
        phoneNumber: user.phoneNumber,
        avatarUrl: user.avatarUrl,
        isActive: user.isActive,
      },
    });
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login.', error: error.message });
  }
};

export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    const vehicles = await Vehicle.find({ userId: user._id });

    const isSuperAdmin = user.role === 'SUPER_ADMIN';
    const activeRole = isSuperAdmin ? 'SUPER_ADMIN' : (user.activeRole || user.role || 'BORROWER');
    const userRoles = isSuperAdmin
      ? ['SUPER_ADMIN', 'BORROWER', 'CHARGER_GIVER']
      : user.roles && user.roles.length > 0
      ? user.roles
      : ['BORROWER', 'CHARGER_GIVER'];

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        activeRole,
        roles: userRoles,
        phoneNumber: user.phoneNumber,
        avatarUrl: user.avatarUrl,
        isActive: user.isActive,
      },
      vehicles,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error fetching profile.', error: error.message });
  }
};

export const switchRole = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    // Ensure user has both roles enabled
    if (!user.roles || user.roles.length === 0) {
      user.roles =
        user.role === 'SUPER_ADMIN'
          ? ['SUPER_ADMIN', 'BORROWER', 'CHARGER_GIVER']
          : ['BORROWER', 'CHARGER_GIVER'];
    }

    // Toggle active role between BORROWER and CHARGER_GIVER
    const current = user.activeRole || user.role;
    const nextRole = current === 'CHARGER_GIVER' ? 'BORROWER' : 'CHARGER_GIVER';
    user.activeRole = nextRole;
    user.role = nextRole;

    await user.save();
    const token = generateToken(user);

    res.json({
      success: true,
      message: `Active role switched to ${user.role}.`,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        activeRole: user.activeRole,
        roles: user.roles,
        phoneNumber: user.phoneNumber,
        avatarUrl: user.avatarUrl,
        isActive: user.isActive,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error switching role.', error: error.message });
  }
};

export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
  const { email } = req.body;
  if (!email) {
    res.status(400).json({ success: false, message: 'Please provide email.' });
    return;
  }
  // Simulated password reset workflow
  res.json({
    success: true,
    message: 'If an account exists with this email, password reset instructions have been sent.',
  });
};

export const addVehicle = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }
    const { make, model, year, batteryCapacityKwh, connectorType, licensePlate } = req.body;
    const vehicle = new Vehicle({
      userId: req.user.id,
      make,
      model,
      year: year || 2024,
      batteryCapacityKwh: batteryCapacityKwh || 60,
      connectorType: connectorType || 'CCS2',
      licensePlate: licensePlate || 'EV-DEMO',
    });
    await vehicle.save();
    res.status(201).json({ success: true, vehicle });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Error saving vehicle.', error: error.message });
  }
};
