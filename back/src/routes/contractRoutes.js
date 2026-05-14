import { Router } from 'express';
import {
  listContractExpiryAlerts,
  listContracts,
  listDebts,
  listPayments,
  reviewPaymentStatus,
  sendNotification,
  storeContract,
  storeDebt
} from '../controllers/contractController.js';

const router = Router();

router.get('/', listContracts);
router.get('/expiry-alerts/:userId', listContractExpiryAlerts);
router.post('/', storeContract);
router.get('/debts', listDebts);
router.post('/debts', storeDebt);
router.get('/payments', listPayments);
router.patch('/payments/:id/review', reviewPaymentStatus);
router.post('/notifications', sendNotification);

export default router;
