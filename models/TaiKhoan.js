const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const taiKhoanSchema = new mongoose.Schema({
    tenDangNhap: { type: String, required: true, unique: true },
    matKhau: { type: String, required: true },
    vaiTro: { 
        type: String, 
        enum: ['admin', 'user'], 
        default: 'user' 
    }
}, { timestamps: true });

// SỬA TẠI ĐÂY: Bỏ biến next
taiKhoanSchema.pre('save', async function() {
    if (!this.isModified('matKhau')) return; // Bỏ next()
    this.matKhau = await bcrypt.hash(this.matKhau, 10);
});

module.exports = mongoose.model('TaiKhoan', taiKhoanSchema, 'taikhoans');