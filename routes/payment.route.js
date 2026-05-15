// FILE: payment.route.js
import { Router } from 'express';
import { PaymentController } from '../controllers/payment.controller.js';
import authMiddleware from "../middlewares/auth.middleware.js";

const router = Router();

// ⚠️ /candidate/:candidateId MUST come before /:id
// otherwise Express matches "candidate" as the payment id

router.get('/candidate/:candidateId', authMiddleware, PaymentController.listByCandidate);

router.get('/',    authMiddleware, PaymentController.list);
router.get('/:id', authMiddleware, PaymentController.getById);

router.post('/',    authMiddleware, PaymentController.create);
router.put('/:id',  authMiddleware, PaymentController.update);
router.delete('/:id', authMiddleware, PaymentController.remove);

export default router;