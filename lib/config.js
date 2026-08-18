// URL ของ backend API — ตั้งค่าผ่าน env NEXT_PUBLIC_API_URL ได้
// ตัวอย่าง .env.local: NEXT_PUBLIC_API_URL=http://localhost:4000
export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
