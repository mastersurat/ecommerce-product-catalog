const API_URL = 'http://localhost:3000/api';

// ระบบตะกร้าสินค้า
let cartItems = JSON.parse(localStorage.getItem('cart')) || [];

// แปลง image path ให้ถูกต้อง
function getImageUrl(imagePath) {
    if (imagePath.startsWith('http')) {
        return imagePath; // URL เต็ม
    } else if (imagePath.startsWith('/uploads')) {
        return `http://localhost:3000${imagePath}`; // Path จาก server
    } else {
        return imagePath; // fallback
    }
}

// อัปเดตจำนวนในตะกร้า
function updateCartDisplay() {
    const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0);
    const cartDisplay = document.getElementById('cart-display');
    if (cartDisplay) {
        cartDisplay.textContent = `ตะกร้า (${totalItems})`;
    }
}

// เพิ่มสินค้าในตะกร้า
function addToCart(productId, productName, productPrice) {
    console.log('เพิ่มสินค้าในตะกร้า:', productId, productName, productPrice);
    
    const existingItem = cartItems.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cartItems.push({
            id: productId,
            name: productName,
            price: productPrice,
            quantity: 1
        });
    }
    
    // บันทึกลง localStorage
    localStorage.setItem('cart', JSON.stringify(cartItems));
    
    // อัปเดตตะกร้า
    updateCartDisplay();
    
    // แสดงข้อความ
    alert(`เพิ่ม "${productName}" ลงในตะกร้าแล้ว!`);
}

// ฟังก์ชันโหลดสินค้า
async function loadProducts() {
    try {
        console.log('กำลังโหลดสินค้า...');
        
        // เรียก API
        const response = await fetch(`${API_URL}/products`);
        const products = await response.json();
        
        console.log('ได้ข้อมูลสินค้า:', products);
        
        // แสดงสินค้า
        displayProducts(products);
        
    } catch (error) {
        console.error('Error loading products:', error);
        alert('ไม่สามารถโหลดข้อมูลสินค้าได้');
    }
}

// ฟังก์ชันแสดงสินค้า (แก้ไขใช้ getImageUrl)
function displayProducts(products) {
    const container = document.getElementById('products-grid');
    const loading = document.getElementById('loading');
    
    // ซ่อน loading
    loading.classList.add('d-none');
    
    // แสดง products grid
    container.classList.remove('d-none');
    
    // สร้าง HTML สำหรับสินค้า
    container.innerHTML = products.map(product => `
        <div class="col-md-4 mb-4">
            <div class="card h-100">
                <img src="${getImageUrl(product.image)}" class="card-img-top" alt="${product.name}" 
                     style="height: 200px; object-fit: cover;"
                     onerror="this.src='https://via.placeholder.com/300x200?text=ไม่พบรูปภาพ'">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title">${product.name}</h5>
                    <p class="card-text text-muted">${product.description}</p>
                    <div class="mt-auto">
                        <div class="d-flex justify-content-between align-items-center">
                            <span class="h5 text-primary">${product.price.toLocaleString()} บาท</span>
                            <span class="badge ${product.inStock ? 'bg-success' : 'bg-danger'}">
                                ${product.inStock ? 'มีสินค้า' : 'สินค้าหมด'}
                            </span>
                        </div>
                        <button class="btn btn-primary w-100 mt-2 ${!product.inStock ? 'disabled' : ''}" 
                                onclick="addToCart(${product.id}, '${product.name}', ${product.price})"
                                ${!product.inStock ? 'disabled' : ''}>
                            ${product.inStock ? 'เพิ่มในตะกร้า' : 'สินค้าหมด'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// ฟังก์ชันค้นหาสินค้า
async function searchProducts() {
    try {
        const search = document.getElementById('search-input').value;
        const category = document.getElementById('category-filter').value;
        
        console.log('ค้นหา:', search, 'หมวดหมู่:', category);
        
        // สร้าง query parameters
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (category !== 'all') params.append('category', category);
        
        // เรียก API พร้อม parameters
        const response = await fetch(`${API_URL}/products?${params}`);
        const products = await response.json();
        
        console.log('ผลการค้นหา:', products);
        
        // แสดงผลลัพธ์
        displayProducts(products);
        
    } catch (error) {
        console.error('Error searching products:', error);
        alert('ไม่สามารถค้นหาได้');
    }
}

// เริ่มต้นเมื่อโหลดหน้าเสร็จ
document.addEventListener('DOMContentLoaded', () => {
    console.log('หน้าเว็บโหลดเสร็จแล้ว');
    
    // อัปเดตตะกร้าเมื่อเริ่มต้น
    updateCartDisplay();
    
    // โหลดสินค้า
    loadProducts();
    
    // เพิ่ม Event Listeners
    document.getElementById('search-btn').addEventListener('click', searchProducts);
    
    // ค้นหาเมื่อกด Enter
    document.getElementById('search-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchProducts();
        }
    });
    
    // ค้นหาเมื่อเปลี่ยน category
    document.getElementById('category-filter').addEventListener('change', searchProducts);
});

// ฟังก์ชันทดสอบ (สำหรับ debug)
function showCartItems() {
    console.log('สินค้าในตะกร้า:', cartItems);
    alert(`สินค้าในตะกร้า: ${cartItems.length} รายการ`);
}

function clearCart() {
    cartItems = [];
    localStorage.removeItem('cart');
    updateCartDisplay();
    alert('ตะกร้าถูกเคลียร์แล้ว!');
}