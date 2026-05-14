export const successResponse = (data, message = 'درخواست با موفقیت انجام شد') => ({
  success: true,
  message,
  data
});
