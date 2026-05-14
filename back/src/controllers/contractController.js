import {
  createContract,
  createDebt,
  createNotification,
  getContracts,
  getContractExpiryAlerts,
  getDebts,
  getPayments,
  reviewPayment
} from '../services/contractService.js';
import { successResponse } from '../utils/response.js';

export const listContracts = async (_req, res, next) => {
  try {
    const contracts = await getContracts();
    res.json(successResponse(contracts, 'فهرست قراردادها دریافت شد'));
  } catch (error) {
    next(error);
  }
};

export const listContractExpiryAlerts = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const alerts = await getContractExpiryAlerts(userId);
    res.json(successResponse(alerts, 'هشدارهای انقضای قرارداد دریافت شد'));
  } catch (error) {
    next(error);
  }
};

export const storeContract = async (req, res, next) => {
  try {
    const contract = await createContract(req.body);
    res.status(201).json(successResponse(contract, 'قرارداد جدید ثبت شد'));
  } catch (error) {
    next(error);
  }
};

export const listDebts = async (_req, res, next) => {
  try {
    const debts = await getDebts();
    res.json(successResponse(debts, 'فهرست بدهی‌ها دریافت شد'));
  } catch (error) {
    next(error);
  }
};

export const storeDebt = async (req, res, next) => {
  try {
    const debt = await createDebt(req.body);
    res.status(201).json(successResponse(debt, 'بدهی جدید ثبت شد'));
  } catch (error) {
    next(error);
  }
};

export const listPayments = async (_req, res, next) => {
  try {
    const payments = await getPayments();
    res.json(successResponse(payments, 'فهرست پرداخت‌ها دریافت شد'));
  } catch (error) {
    next(error);
  }
};

export const reviewPaymentStatus = async (req, res, next) => {
  try {
    const payment = await reviewPayment(req.params.id, req.body);
    res.json(successResponse(payment, 'وضعیت پرداخت به‌روزرسانی شد'));
  } catch (error) {
    next(error);
  }
};

export const sendNotification = async (req, res, next) => {
  try {
    const result = await createNotification(req.body);
    res.status(201).json(successResponse(result, 'اعلان با موفقیت ارسال شد'));
  } catch (error) {
    next(error);
  }
};
