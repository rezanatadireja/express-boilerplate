import multer from 'multer';

// Menggunakan memory storage agar file tersedia di req.file sebagai buffer
const storage = multer.memoryStorage();

const upload = multer({ storage });

export default upload; 