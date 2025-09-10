const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// เสิร์ฟไฟล์ static จากโฟลเดอร์ uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// สร้างโฟลเดอร์ uploads ถ้ายังไม่มี
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
    console.log('📁 สร้างโฟลเดอร์ uploads');
}

// Mock Database
let products = [
    {
        id: 1,
        name: "iPhone 14 Pro",
        price: 39900,
        category: "smartphone",
        description: "ล่าสุดจาก Apple พร้อม Dynamic Island",
        image: "https://via.placeholder.com/300x200?text=iPhone+14+Pro",
        inStock: true
    },
    {
        id: 2,
        name: "Samsung Galaxy S23",
        price: 29900,
        category: "smartphone",
        description: "Android flagship ประสิทธิภาพสูง",
        image: "https://via.placeholder.com/300x200?text=Galaxy+S23",
        inStock: true
    },
    {
        id: 3,
        name: "MacBook Air M2",
        price: 42900,
        category: "laptop",
        description: "โน้ตบุ๊กเบาและประหยัดพลังงาน",
        image: "https://via.placeholder.com/300x200?text=MacBook+Air",
        inStock: false
    }
];

// Setup Multer สำหรับ upload รูปภาพ
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // เก็บไฟล์ในโฟลเดอร์ uploads
    },
    filename: (req, file, cb) => {
        // สร้างชื่อไฟล์ใหม่: timestamp + นามสกุลเดิม
        const ext = path.extname(file.originalname);
        const filename = Date.now() + '-' + Math.round(Math.random() * 1E9) + ext;
        cb(null, filename);
    }
});

const upload = multer({ 
    storage: storage,
    fileFilter: (req, file, cb) => {
        // อนุญาตเฉพาะไฟล์รูปภาพ
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('อนุญาตเฉพาะไฟล์รูปภาพ (jpg, png, gif, webp)'));
        }
    },
    limits: { 
        fileSize: 5 * 1024 * 1024 // จำกัดขนาด 5MB
    }
});

// API Routes

// GET - ดึงสินค้าทั้งหมด (พร้อม search และ filter)
app.get('/api/products', (req, res) => {
    const { search, category } = req.query;
    
    let filteredProducts = products;
    
    // ค้นหาตามชื่อ
    if (search) {
        filteredProducts = filteredProducts.filter(product =>
            product.name.toLowerCase().includes(search.toLowerCase()) ||
            product.description.toLowerCase().includes(search.toLowerCase())
        );
    }
    
    // กรองตาม category
    if (category && category !== 'all') {
        filteredProducts = filteredProducts.filter(product =>
            product.category === category
        );
    }
    
    res.json(filteredProducts);
});

// GET - ดึงสินค้าตาม ID
app.get('/api/products/:id', (req, res) => {
    const product = products.find(p => p.id === parseInt(req.params.id));
    
    if (!product) {
        return res.status(404).json({ message: 'ไม่พบสินค้า' });
    }
    
    res.json(product);
});

// POST - Upload รูปภาพ
app.post('/api/upload', upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ 
                success: false, 
                message: 'ไม่มีไฟล์ถูกอัปโหลด' 
            });
        }
        
        // สร้าง URL สำหรับเข้าถึงรูปภาพ
        const imageUrl = `/uploads/${req.file.filename}`;
        
        console.log('📸 อัปโหลดรูปภาพสำเร็จ:', req.file.filename);
        
        res.json({
            success: true,
            message: 'อัปโหลดรูปภาพสำเร็จ',
            imageUrl: imageUrl,
            filename: req.file.filename
        });
        
    } catch (error) {
        console.error('Error uploading file:', error);
        res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการอัปโหลด'
        });
    }
});

// POST - เพิ่มสินค้าใหม่ (สำหรับ Admin)
app.post('/api/products', (req, res) => {
    const { name, price, category, description, image, inStock } = req.body;
    
    // สร้าง ID ใหม่
    const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
    
    const newProduct = {
        id: newId,
        name,
        price: parseInt(price),
        category,
        description,
        image: image || "https://via.placeholder.com/300x200?text=New+Product",
        inStock: inStock !== undefined ? inStock : true
    };
    
    products.push(newProduct);
    
    console.log('➕ เพิ่มสินค้าใหม่:', newProduct);
    
    res.status(201).json(newProduct);
});

// PUT - แก้ไขสินค้า (สำหรับ Admin)
app.put('/api/products/:id', (req, res) => {
    const productId = parseInt(req.params.id);
    const productIndex = products.findIndex(p => p.id === productId);
    
    if (productIndex === -1) {
        return res.status(404).json({ message: 'ไม่พบสินค้า' });
    }
    
    // อัปเดตข้อมูล
    const updatedProduct = { ...products[productIndex], ...req.body };
    updatedProduct.price = parseInt(updatedProduct.price); // แปลงราคาเป็นตัวเลข
    
    products[productIndex] = updatedProduct;
    
    console.log('✏️ แก้ไขสินค้า:', updatedProduct);
    
    res.json(updatedProduct);
});

// DELETE - ลบสินค้า (สำหรับ Admin)
app.delete('/api/products/:id', (req, res) => {
    const productId = parseInt(req.params.id);
    const productIndex = products.findIndex(p => p.id === productId);
    
    if (productIndex === -1) {
        return res.status(404).json({ message: 'ไม่พบสินค้า' });
    }
    
    const deletedProduct = products[productIndex];
    products.splice(productIndex, 1);
    
    console.log('🗑️ ลบสินค้า:', deletedProduct.name);
    
    res.json({ message: 'ลบสินค้าเรียบร้อย', product: deletedProduct });
});

// Test route
app.get('/', (req, res) => {
    res.json({ 
        message: 'E-commerce API is running!',
        endpoints: [
            'GET /api/products - ดึงสินค้าทั้งหมด',
            'GET /api/products/:id - ดึงสินค้าตาม ID',
            'POST /api/products - เพิ่มสินค้าใหม่',
            'PUT /api/products/:id - แก้ไขสินค้า',
            'DELETE /api/products/:id - ลบสินค้า',
            'POST /api/upload - อัปโหลดรูปภาพ'
        ]
    });
});

// Error handling สำหรับ multer
app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                message: 'ไฟล์ใหญ่เกินไป (สูงสุด 5MB)'
            });
        }
    }
    res.status(500).json({
        success: false,
        message: error.message
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📁 Static files served from /uploads`);
});