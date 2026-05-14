import { Router } from 'express';
import { editUser, listUsers, removeUser, storeUser } from '../controllers/userController.js';

const router = Router();

router.get('/', listUsers);
router.post('/', storeUser);
router.put('/:id', editUser);
router.delete('/:id', removeUser);

export default router;
