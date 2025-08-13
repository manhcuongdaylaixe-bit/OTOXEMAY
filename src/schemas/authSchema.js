import { z } from 'zod';

// Schema cho đăng nhập
export const loginSchema = z.object({
  username: z
    .string()
    .min(1, 'Vui lòng nhập tên đăng nhập')
    .min(3, 'Tên đăng nhập phải có ít nhất 3 ký tự'),
  password: z
    .string()
    .min(1, 'Vui lòng nhập mật khẩu')
    .min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
});

// Schema cho xác thực OTP
export const otpSchema = z.object({
  otp: z
    .string()
    .min(6, 'OTP phải có 6 chữ số')
    .max(6, 'OTP phải có 6 chữ số')
    .regex(/^\d{6}$/, 'OTP chỉ được chứa chữ số'),
});

// Schema cho đăng ký
export const registerSchema = z
  .object({
    fullName: z
      .string()
      .min(1, 'Vui lòng nhập họ và tên')
      .min(2, 'Họ và tên phải có ít nhất 2 ký tự'),
    birthDate: z
      .string()
      .min(1, 'Vui lòng chọn ngày sinh')
      .regex(/^\d{2}\/\d{2}\/\d{4}$/, 'Ngày sinh không đúng định dạng DD/MM/YYYY'),
    phoneNumber: z
      .string()
      .min(1, 'Vui lòng nhập số điện thoại')
      .regex(/^[0-9]{10,11}$/, 'Số điện thoại phải có 10-11 chữ số'),
    username: z
      .string()
      .min(1, 'Vui lòng nhập tên đăng nhập')
      .min(3, 'Tên đăng nhập phải có ít nhất 3 ký tự')
      .regex(/^[a-zA-Z0-9_]+$/, 'Tên đăng nhập chỉ được chứa chữ, số và dấu gạch dưới'),
    password: z
      .string()
      .min(1, 'Vui lòng nhập mật khẩu')
      .min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
    confirmPassword: z
      .string()
      .min(1, 'Vui lòng xác nhận mật khẩu'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword'],
  });
