/**
 * Migration functions cho từng version
 * 
 * Cách sử dụng:
 * 1. Tạo file mới: v2.js, v3.js, etc.
 * 2. Export function xử lý migration
 * 3. Import vào đây
 * 
 * Example:
 * export { default as v2 } from './v2';
 * export { default as v3 } from './v3';
 */

// Import các migration functions
export { default as v2 } from './v2';
// export { default as v3 } from './v3';

// export default {};
