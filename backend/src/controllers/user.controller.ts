import { Request, Response, NextFunction } from 'express';
import { User } from '../models/user.model.js';
import { Role } from '../models/role.model.js';
import { hashPassword } from '../utils/hash.js';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { Op } from 'sequelize';

/**
 * Get all users with their roles (requires manage_users permission).
 */
export async function getAllUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const users = await User.findAll({
      attributes: ['id', 'name', 'email', 'createdAt'],
      include: [
        {
          model: Role,
          as: 'role',
          attributes: ['id', 'name', 'description'],
        },
      ],
      order: [['id', 'ASC']],
    });
    res.status(200).json({ users });
  } catch (error) {
    next(error);
  }
}

/**
 * Get all roles (requires manage_users permission).
 */
export async function getAllRoles(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const roles = await Role.findAll({ order: [['id', 'ASC']] });
    res.status(200).json({ roles });
  } catch (error) {
    next(error);
  }
}

/**
 * Create a new user with an assigned role (requires manage_users permission).
 */
export async function createUserWithRole(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, email, password, roleId } = req.body;

    if (!name || !email || !password || !roleId) {
      res.status(400).json({ error: 'Name, email, password, and roleId are required' });
      return;
    }

    // Email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address' });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters long' });
      return;
    }

    // Verify role exists
    const role = await Role.findByPk(roleId);
    if (!role) {
      res.status(400).json({ error: 'Selected role does not exist' });
      return;
    }

    // Verify unique email
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      res.status(409).json({ error: 'Email is already registered' });
      return;
    }

    const hashedPassword = await hashPassword(password);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      roleId,
    });

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        roleId: user.roleId,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get contacts list for the logged-in user (excludes current user).
 * Accessible to any authenticated user.
 */
export async function getChatContacts(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const contacts = await User.findAll({
      where: {
        id: {
          [Op.ne]: req.user.userId,
        },
      },
      attributes: ['id', 'name', 'email'],
      include: [
        {
          model: Role,
          as: 'role',
          attributes: ['name'],
        },
      ],
      order: [['name', 'ASC']],
    });

    res.status(200).json({ contacts });
  } catch (error) {
    next(error);
  }
}
