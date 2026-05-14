import { createUser, deleteUser, getUsers, updateUser } from '../services/userService.js';
import { successResponse } from '../utils/response.js';

export const listUsers = async (_req, res, next) => {
  try {
    const users = await getUsers();
    res.json(successResponse(users, 'فهرست کاربران دریافت شد'));
  } catch (error) {
    next(error);
  }
};

export const storeUser = async (req, res, next) => {
  try {
    const user = await createUser(req.body);
    res.status(201).json(successResponse(user, 'کاربر جدید ایجاد شد'));
  } catch (error) {
    next(error);
  }
};

export const editUser = async (req, res, next) => {
  try {
    const user = await updateUser(req.params.id, req.body);
    res.json(successResponse(user, 'اطلاعات کاربر به‌روزرسانی شد'));
  } catch (error) {
    next(error);
  }
};

export const removeUser = async (req, res, next) => {
  try {
    const result = await deleteUser(req.params.id);
    res.json(successResponse(result, 'کاربر حذف شد'));
  } catch (error) {
    next(error);
  }
};
