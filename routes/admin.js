const express = require('express');
const router = express.Router();
const BaiViet = require('../models/BaiViet');
const ChuDe = require('../models/ChuDe');

router.use((req, res, next) => {
    if (req.session?.user?.vaiTro === 'admin') {
        next();
    } else {
        res.redirect('/dang-nhap');
    }
});

// Trang quản lý chính
router.get('/', async (req, res) => {
    const ds = await BaiViet.find().sort({ ngayDang: -1 });
    res.render('admin', { dsBaiViet: ds });
});

// Đăng bài mới
router.get('/dang-tin', async (req, res) => {
    const ds = await ChuDe.find();
    res.render('dang-tin', { dsChuDe: ds });
});

router.post('/dang-tin', async (req, res) => {
    try {
        const baiMoi = new BaiViet(req.body);
        await baiMoi.save();
        res.redirect('/admin');
    } catch (err) {
        res.status(500).send("Lỗi khi đăng bài");
    }
});

// Sửa và Xóa (Giữ nguyên logic cũ của bạn)
router.get('/sua/:id', async (req, res) => {
    const baiViet = await BaiViet.findById(req.params.id);
    const ds = await ChuDe.find();
    res.render('sua-tin', { baiViet, dsChuDe: ds });
});

router.post('/sua/:id', async (req, res) => {
    await BaiViet.findByIdAndUpdate(req.params.id, req.body);
    res.redirect('/admin');
});

router.get('/xoa/:id', async (req, res) => {
    await BaiViet.findByIdAndDelete(req.params.id);
    res.redirect('/admin');
});

// 1. Route hiển thị danh sách người dùng
router.get('/users', async (req, res) => {
    try {
        const TaiKhoan = require('../models/TaiKhoan');
        // Lấy danh sách, sắp xếp admin lên đầu
        const dsUsers = await TaiKhoan.find().sort({ vaiTro: 1 });
        
        // Vì file quan-ly-user.ejs nằm trực tiếp trong folder views
        res.render('quan-ly-user', { users: dsUsers }); 
    } catch (err) {
        res.status(500).send("Lỗi server: " + err.message);
    }
});

// 2. Route xóa người dùng theo ID
router.get('/users/delete/:id', async (req, res) => {
    try {
        const TaiKhoan = require('../models/TaiKhoan');
        await TaiKhoan.findByIdAndDelete(req.params.id);
        res.redirect('/admin/users'); // Xóa xong quay về trang danh sách
    } catch (err) {
        res.status(500).send("Không thể xóa người dùng");
    }
});

module.exports = router;