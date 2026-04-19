const express = require('express');
const session = require('express-session');
const mongoose = require('mongoose');
const app = express();

// Import Models
const ChuDe = require('./models/ChuDe');

// Cấu hình EJS & Middleware
app.set('view engine', 'ejs');
app.set('views', './views');

app.use(express.urlencoded({ extended: true }));

// Kết nối MongoDB (Giữ nguyên link của bạn)
const dbURI = "mongodb://Thuan:123@ac-mxooimj-shard-00-00.vlahzyw.mongodb.net:27017,ac-mxooimj-shard-00-01.vlahzyw.mongodb.net:27017,ac-mxooimj-shard-00-02.vlahzyw.mongodb.net:27017/trangtinbongda?ssl=true&replicaSet=atlas-drf5bz-shard-0&authSource=admin&appName=Cluster0";

mongoose.connect(dbURI)
    .then(() => console.log(' Đã kết nối thành công tới MongoDB.'))
    .catch(err => console.log(' Lỗi kết nối DB:', err));

// Cấu hình Session để duy trì trạng thái đăng nhập
app.use(session({
    secret: 'bongda24h_bi_mat_123',
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

// Middleware: Luôn lấy danh sách chủ đề cho Menu và kiểm tra User
app.use(async (req, res, next) => {
    try {
        res.locals.dsChuDe = await ChuDe.find();
        res.locals.user = req.session.user || null; // Dùng để ẩn/hiện nút Đăng nhập
        next();
    } catch (err) {
        res.locals.dsChuDe = [];
        res.locals.user = null;
        next();
    }
});

// --- SỬ DỤNG ROUTERS ---
app.use('/', require('./routes/user'));    // Trang chủ, chi tiết tin, chủ đề
app.use('/admin', require('./routes/admin')); // Quản lý bài viết
app.use('/', require('./routes/auth')); // Đăng nhập/Đăng xuất thủ công

// Route khởi tạo Admin nhanh (Dùng khi quên pass hoặc chưa có user)
app.get('/khoi-tao-admin', async (req, res) => {
    try {
        const TaiKhoan = require('./models/TaiKhoan');
        const count = await TaiKhoan.countDocuments({ tenDangNhap: 'admin' });
        if (count === 0) {
            await TaiKhoan.create({
                tenDangNhap: 'admin',
                matKhau: '123456', // Bạn có thể đổi lại sau
                vaiTro: 'admin'
            });
            res.send(' Đã tạo tài khoản admin thành công! User: admin / Pass: 123456');
        } else {
            res.send(' Tài khoản admin đã tồn tại.');
        }
    } catch (err) {
        res.status(500).send("Lỗi: " + err.message);
    }
});

app.listen(3000, () => {
    console.log(' Server bóng đá đang chạy tại: http://localhost:3000');
});     