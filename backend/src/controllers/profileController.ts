import type { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import type { Profile, CommuterProfile } from '../types/profile';
import {
  profileCreateInputSchema,
  profileUpdateInputSchema,
} from '../types/profile';

// In-memory profiles store for backend session/fallback
const inMemoryProfiles = new Map<string, Profile>();

/** Handle profile CRUD operations and in-memory fallback storage. */
export class ProfileController {
  /**
   * GET /api/profiles
   */
  async getProfiles(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const profiles = Array.from(inMemoryProfiles.values());
      res.json({
        success: true,
        data: profiles,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/profiles
   */
  async createProfile(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const validation = profileCreateInputSchema.safeParse(req.body);
      if (!validation.success) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: validation.error.errors.map((e) => e.message).join(', '),
            statusCode: 400,
          },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      const input = validation.data;
      const now = new Date().toISOString();
      const id = uuidv4();

      let newProfile: Profile;
      if (input.subProfileType === 'commuter') {
        newProfile = {
          id,
          name: input.name,
          subProfileType: 'commuter',
          hasRespiratoryCondition: input.hasRespiratoryCondition,
          commuteMode: input.commuteMode || 'public_transport',
          commuteHours: input.commuteHours || {
            morningStart: '08:00',
            morningEnd: '09:00',
            eveningStart: '17:00',
            eveningEnd: '18:00',
          },
          createdAt: now,
          updatedAt: now,
        } as CommuterProfile;
      } else {
        newProfile = {
          id,
          name: input.name,
          subProfileType: input.subProfileType,
          hasRespiratoryCondition: input.hasRespiratoryCondition,
          createdAt: now,
          updatedAt: now,
        };
      }

      inMemoryProfiles.set(id, newProfile);

      res.status(201).json({
        success: true,
        data: newProfile,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/profiles/:id
   */
  async updateProfile(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { id } = req.params;
      const existing = inMemoryProfiles.get(id);

      const validation = profileUpdateInputSchema.safeParse(req.body);
      if (!validation.success) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: validation.error.errors.map((e) => e.message).join(', '),
            statusCode: 400,
          },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      const updates = validation.data;
      const now = new Date().toISOString();

      const updated = {
        ...(existing || {
          id,
          name: updates.name || 'User',
          subProfileType: updates.commuteMode ? 'commuter' : 'general',
          hasRespiratoryCondition: updates.hasRespiratoryCondition || false,
          createdAt: now,
        }),
        ...updates,
        updatedAt: now,
      } as Profile;

      inMemoryProfiles.set(id, updated);

      res.json({
        success: true,
        data: updated,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/profiles/:id
   */
  async deleteProfile(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { id } = req.params;
      inMemoryProfiles.delete(id);

      res.json({
        success: true,
        data: { id, deleted: true },
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      next(error);
    }
  }

  getProfileById(id: string): Profile | undefined {
    return inMemoryProfiles.get(id);
  }
}

/** Shared profile controller used by the profile routes. */
export const profileController = new ProfileController();
