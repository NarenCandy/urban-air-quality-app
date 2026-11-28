import { Router } from 'express';
import { profileController } from '../controllers/profileController';

const router = Router();

router.get('/', (req, res, next) => {
  profileController.getProfiles(req, res, next);
});

router.post('/', (req, res, next) => {
  profileController.createProfile(req, res, next);
});

router.put('/:id', (req, res, next) => {
  profileController.updateProfile(req, res, next);
});

router.delete('/:id', (req, res, next) => {
  profileController.deleteProfile(req, res, next);
});

export default router;
