const API_URL = 'http://localhost:3000/api';

let products = [];
let editingProductId = null;

// โหลดสินค้าทั้งหมด
async function loadProducts() {
    try {
        console.log('กำลังโหลดสินค้าสำหรับ Admin...');
        
        showLoading(true);
        
        const response = await fetch(`${API_URL}/products`);
        products = await response.json();
        
        console.log('ได้ข้อมูลสินค้า:', products);
        
        displayProductsTable();
        
    } catch (error) {
        console.error('Error loading products:', error);
        alert('ไม่สามารถโหลดข้อมูลสินค้าได้');
    } finally {
        showLoading(false);
    }
}

// Upload รูปภาพ
async function uploadImage(file) {
    try {
        console.log('🔄 กำลังอัปโหลดรูปภาพ...');
        
        const formData = new FormData();
        formData.append('image', file);
        
        const response = await fetch(`${API_URL}/upload`, {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            console.log('✅ อัปโหลดสำเร็จ:', result.imageUrl);
            return result.imageUrl;
        } else {
            throw new Error(result.message);
        }
        
    } catch (error) {
        console.error('❌ อัปโหลดไม่สำเร็จ:', error);
        throw error;
    }
}

// แสดง preview รูปภาพ
function showImagePreview(file) {
    const reader = new FileReader();
    
    reader.onload = function(e) {
        const placeholder = document.getElementById('upload-placeholder');
        const preview = document.getElementById('image-preview');
        const previewImg = document.getElementById('preview-img');
        
        // ซ่อน placeholder แสดง preview
        placeholder.style.display = 'none';
        preview.style.display = 'block';
        previewImg.src = e.target.result;
    };
    
    reader.readAsDataURL(file);
}

// ลบ preview รูปภาพ
function removeImagePreview() {
    const placeholder = document.getElementById('upload-placeholder');
    const preview = document.getElementById('image-preview');
    const previewImg = document.getElementById('preview-img');
    const fileInput = document.getElementById('product-image-file');
    const imageUrl = document.getElementById('product-image-url');
    
    // รีเซ็ตทุกอย่าง
    placeholder.style.display = 'block';
    preview.style.display = 'none';
    previewImg.src = '';
    fileInput.value = '';
    imageUrl.value = '';
}

// แสดงตารางสินค้า
function displayProductsTable() {
    const tbody = document.getElementById('products-tbody');
    const table = document.getElementById('products-table');
    const noProducts = document.getElementById('no-products');
    
    if (products.length === 0) {
        table.classList.add('d-none');
        noProducts.classList.remove('d-none');
        return;
    }
    
    noProducts.classList.add('d-none');
    table.classList.remove('d-none');
    
    tbody.innerHTML = products.map(product => `
        <tr>
            <td>
                <img src="${getImageUrl(product.image)}" class="product-image rounded" alt="${product.name}">
            </td>
            <td>
                <strong>${product.name}</strong><br>
                <small class="text-muted">${truncateText(product.description, 50)}</small>
            </td>
            <td>
                <strong class="text-primary">${product.price.toLocaleString()} บาท</strong>
            </td>
            <td>
                <span class="badge bg-secondary">${getCategoryName(product.category)}</span>
            </td>
            <td>
                <span class="badge ${product.inStock ? 'bg-success' : 'bg-danger'}">
                    ${product.inStock ? 'มีสินค้า' : 'สินค้าหมด'}
                </span>
            </td>
            <td>
                <div class="btn-group" role="group">
                    <button class="btn btn-sm btn-outline-primary" onclick="editProduct(${product.id})" title="แก้ไข">
                        ✏️
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteProduct(${product.id}, '${product.name}')" title="ลบ">
                        🗑️
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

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

// เพิ่ม/แก้ไขสินค้า
async function saveProduct(event) {
    event.preventDefault();
    
    try {
        let imageUrl = document.getElementById('product-image-url').value;
        
        // ถ้ามีไฟล์ใหม่ ให้อัปโหลดก่อน
        const fileInput = document.getElementById('product-image-file');
        if (fileInput.files.length > 0) {
            imageUrl = await uploadImage(fileInput.files[0]);
        }
        
        const formData = {
            name: document.getElementById('product-name').value,
            price: parseInt(document.getElementById('product-price').value),
            category: document.getElementById('product-category').value,
            description: document.getElementById('product-description').value,
            image: imageUrl,
            inStock: document.getElementById('product-instock').checked
        };
        
        console.log('ข้อมูลสินค้า:', formData);
        
        let response;
        
        if (editingProductId) {
            // แก้ไขสินค้า
            response = await fetch(`${API_URL}/products/${editingProductId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
        } else {
            // เพิ่มสินค้าใหม่
            response = await fetch(`${API_URL}/products`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
        }
        
        if (!response.ok) {
            throw new Error('ไม่สามารถบันทึกสินค้าได้');
        }
        
        const result = await response.json();
        console.log('บันทึกสำเร็จ:', result);
        
        alert(editingProductId ? 'แก้ไขสินค้าเรียบร้อย!' : 'เพิ่มสินค้าเรียบร้อย!');
        
        // รีเซ็ตฟอร์มและโหลดข้อมูลใหม่
        resetForm();
        loadProducts();
        
    } catch (error) {
        console.error('Error saving product:', error);
        alert('เกิดข้อผิดพลาด: ' + error.message);
    }
}

// รีเซ็ตฟอร์ม
function resetForm() {
    document.getElementById('product-form').reset();
    editingProductId = null;
    
    document.getElementById('form-title').textContent = '➕ เพิ่มสินค้าใหม่';
    document.getElementById('submit-btn').textContent = '➕ เพิ่มสินค้า';
    document.getElementById('cancel-btn').classList.add('d-none');
    
    // รีเซ็ตรูปภาพ
    removeImagePreview();
}

// แสดง/ซ่อน Loading
function showLoading(show) {
    const loading = document.getElementById('loading');
    if (show) {
        loading.classList.remove('d-none');
    } else {
        loading.classList.add('d-none');
    }
}

// Helper functions
function getCategoryName(category) {
    const categories = {
        'smartphone': 'มือถือ',
        'laptop': 'โน้ตบุ๊ก',
        'tablet': 'แท็บเล็ต'
    };
    return categories[category] || category;
}

function truncateText(text, maxLength) {
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    console.log('Admin Panel พร้อมใช้งาน');
    
    // โหลดสินค้าเมื่อเริ่มต้น
    loadProducts();
    
    // ฟอร์มเพิ่ม/แก้ไขสินค้า
    document.getElementById('product-form').addEventListener('submit', saveProduct);
    
    // ปุ่มยกเลิก
    document.getElementById('cancel-btn').addEventListener('click', resetForm);
    
    // File Upload Events
    const uploadArea = document.getElementById('upload-area');
    const fileInput = document.getElementById('product-image-file');
    const removeBtn = document.getElementById('remove-image');
    
    // คลิกที่ upload area เพื่อเลือกไฟล์
    uploadArea.addEventListener('click', (e) => {
        if (e.target !== removeBtn) {
            fileInput.click();
        }
    });
    
    // เมื่อเลือกไฟล์
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            // ตรวจสอบประเภทไฟล์
            if (!file.type.startsWith('image/')) {
                alert('กรุณาเลือกไฟล์รูปภาพเท่านั้น');
                return;
            }
            
            // ตรวจสอบขนาดไฟล์ (5MB)
            if (file.size > 5 * 1024 * 1024) {
                alert('ไฟล์ใหญ่เกินไป (สูงสุด 5MB)');
                return;
            }
            
            showImagePreview(file);
        }
    });
    
    // ปุ่มลบรูป
    removeBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // ป้องกันไม่ให้เรียก file input
        removeImagePreview();
    });
    
    // Drag & Drop Support
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#007bff';
    });
    
    uploadArea.addEventListener('dragleave', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#ccc';
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#ccc';
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            
            // ตรวจสอบประเภทไฟล์
            if (!file.type.startsWith('image/')) {
                alert('กรุณาเลือกไฟล์รูปภาพเท่านั้น');
                return;
            }
            
            // ตรวจสอบขนาดไฟล์
            if (file.size > 5 * 1024 * 1024) {
                alert('ไฟล์ใหญ่เกินไป (สูงสุด 5MB)');
                return;
            }
            
            fileInput.files = files;
            showImagePreview(file);
        }
    });
});