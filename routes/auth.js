const express = require('express');
const router = express.Router();
const TaiKhoan = require('../models/TaiKhoan');
const bcrypt = require('bcrypt');
const passport = require('passport');


// ==========================================
// ĐĂNG NHẬP THỦ CÔNG (ADMIN)
// ==========================================

// 3. Hiển thị trang đăng nhập
router.get('/dang-nhap', (req, res) => {
    res.render('dang-nhap', { error: null });
});

// 4. Xử lý khi nhấn nút Đăng nhập
router.post('/dang-nhap', async (req, res) => {
    try {
        const { tenDangNhap, matKhau } = req.body;
        const user = await TaiKhoan.findOne({ tenDangNhap });

        // So sánh mật khẩu đã mã hóa bcrypt
        if (user && await bcrypt.compare(matKhau, user.matKhau)) {
            req.session.user = {
                id: user._id,
                tenDangNhap: user.tenDangNhap,
                vaiTro: user.vaiTro,
                hinhAnh: '/images/admin-icon.png' // Icon mặc định cho admin
            };
            
            // Nếu là Admin thì có thể đẩy thẳng vào trang quản lý
            if(user.vaiTro === 'admin') {
                return res.redirect('/admin');
            }
            res.redirect('/');
        } else {
            res.render('dang-nhap', { error: 'Tài khoản hoặc mật khẩu không chính xác!' });
        }
    } catch (err) {
        console.error("Lỗi đăng nhập:", err);
        res.status(500).send("Lỗi hệ thống khi xử lý đăng nhập");
    }
});
// Hiện trang đăng ký
router.get('/dang-ky', (req, res) => {
    res.render('dang-ky');
});

// Xử lý lưu tài khoản mới
router.post('/dang-ky', async (req, res) => {
    try {
        const { tenDangNhap, matKhau, xacNhanMatKhau } = req.body;
        const TaiKhoan = require('../models/TaiKhoan');

        // Kiểm tra mật khẩu khớp
        if (matKhau !== xacNhanMatKhau) {
            return res.send('Mật khẩu xác nhận không khớp!');
        }

        // Kiểm tra tên đăng nhập đã tồn tại chưa
        const checkUser = await TaiKhoan.findOne({ tenDangNhap });
        if (checkUser) {
            return res.send('Tên đăng nhập đã bị trùng!');
        }

        // Tạo tài khoản mới (Mặc định vai trò là 'user')
        await TaiKhoan.create({
            tenDangNhap,
            matKhau, // Nếu có bcrypt thì hãy hash mật khẩu ở đây
            vaiTro: 'user'
        });

        res.redirect('/dang-nhap'); // Đăng ký xong thì cho sang trang đăng nhập
    } catch (err) {
        res.status(500).send('Lỗi khi đăng ký: ' + err.message);
    }
});
// Route xử lý đăng xuất
router.get('/dang-xuat', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.redirect('/');
        }
        res.clearCookie('connect.sid'); // Xóa cookie phiên làm việc
        res.redirect('/'); // Quay về trang chủ sau khi thoát
    });
});
// 5. Thoát hệ thống
router.get('/dang-xuat', (req, res) => {
    req.session.destroy((err) => {
        if(err) console.log("Lỗi khi hủy session:", err);
        res.redirect('/');
    });
});

module.exports = router;