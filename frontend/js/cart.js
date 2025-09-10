// ระบบตะกร้าสินค้า
class ShoppingCart {
    constructor() {
        this.items = this.loadCart();
        this.updateCartCount();
    }

    // เพิ่มสินค้าในตะกร้า
    addToCart(productId, productName, productPrice) {
        console.log('เพิ่มสินค้าในตะกร้า:', productId);
        
        const existingItem = this.items.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.items.push({
                id: productId,
                name: productName,
                price: productPrice,
                quantity: 1
            });
        }
        
        this.saveCart();
        this.updateCartCount();
        this.showAddedMessage(productName);
    }

    // อัปเดตจำนวนในตะกร้า
    updateCartCount() {
        const totalItems = this.items.reduce((total, item) => total + item.quantity, 0);
        
        // ใช้ ID ที่เฉพาะเจาะจง
        const cartDisplay = document.getElementById('cart-count-display');
        if (cartDisplay) {
            cartDisplay.textContent = `ตะกร้า (${totalItems})`;
        }
        
        // สำรองถ้ามี element อื่นที่ใช้ class เดิม
        const cartCountElements = document.querySelectorAll('.nav-link');
        cartCountElements.forEach(element => {
            if (element.textContent.includes('ตะกร้า')) {
                element.textContent = `ตะกร้า (${totalItems})`;
            }
        });
    }

    // แสดงข้อความเพิ่มสินค้าแล้ว
    showAddedMessage(productName) {
        alert(`เพิ่ม "${productName}" ลงในตะกร้าแล้ว!`);
    }

    // บันทึกตะกร้าใน localStorage
    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.items));
    }

    // โหลดตะกร้าจาก localStorage
    loadCart() {
        const saved = localStorage.getItem('cart');
        return saved ? JSON.parse(saved) : [];
    }
    
    // เคลียร์ตะกร้า (สำหรับทดสอบ)
    clearCart() {
        this.items = [];
        this.saveCart();
        this.updateCartCount();
        console.log('ตะกร้าถูกเคลียร์แล้ว');
    }
}

// สร้าง instance ของตะกร้า
const cart = new ShoppingCart();

// ฟังก์ชันทดสอบ (สามารถเรียกใน console)
function testCart() {
    console.log('ข้อมูลในตะกร้า:', cart.items);
    console.log('จำนวนสินค้าทั้งหมด:', cart.items.reduce((total, item) => total + item.quantity, 0));
}

// ฟังก์ชันเคลียร์ตะกร้า (สามารถเรียกใน console)
function clearTestCart() {
    cart.clearCart();
    alert('ตะกร้าถูกเคลียร์แล้ว!');
}