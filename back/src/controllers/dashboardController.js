import { createCriterion, getDashboardSnapshot, getScorecards, recalculateRankings } from '../services/dashboardService.js';
import { successResponse } from '../utils/response.js';

export const getDashboard = async (_req, res, next) => {
  try {
    const dashboard = await getDashboardSnapshot();
    res.json(successResponse(dashboard, 'اطلاعات داشبورد دریافت شد'));
  } catch (error) {
    next(error);
  }
};

export const listScorecards = async (_req, res, next) => {
  try {
    const scorecards = await getScorecards();
    res.json(successResponse(scorecards, 'گزارش امتیازدهی دریافت شد'));
  } catch (error) {
    next(error);
  }
};

export const storeCriterion = async (req, res, next) => {
  try {
    const criterion = await createCriterion(req.body);
    res.status(201).json(successResponse(criterion, 'معیار جدید ایجاد شد'));
  } catch (error) {
    next(error);
  }
};

export const rebuildRankings = async (_req, res, next) => {
  try {
    const result = await recalculateRankings();
    res.json(successResponse(result, 'رتبه‌بندی با موفقیت بازسازی شد'));
  } catch (error) {
    next(error);
  }
};
