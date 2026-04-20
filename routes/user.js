const express = require('express');
const router = express.Router();
const BaiViet = require('../models/BaiViet');
const ChuDe = require('../models/ChuDe');

// Route Trang chủ (Chia khối)
router.get('/', async (req, res) => {
    try {
        // 1. Tin tiêu điểm (To nhất bên trái)
        const tinTieuDiem = await BaiViet.findOne().sort({ luotXem: -1 });

        // 2. Tin mới nhất (Để hiện ở cột bên phải)
        // Lưu ý: Bỏ .skip(1) để tin mới nhất hiện ở đây, không bị trôi đi đâu cả
        const tinMoiKhac = await BaiViet.find().sort({ _id: -1 }).limit(5);

        // 3. Các tin theo chủ đề (Để hiện ở phần dưới)
        const tinNgoaiHang = await BaiViet.find({ chude: 'Ngoại Hạng Anh' }).sort({ _id: -1 }).limit(4);
        const tinLaliga = await BaiViet.find({ chude: 'Laliga' }).sort({ _id: -1 }).limit(4);
        const tinChampionsLeague = await BaiViet.find({ chude: 'Champions League' }).sort({ _id: -1 }).limit(4);
        const tinSeria = await BaiViet.find({ chude: 'Seria' }).sort({ _id: -1 }).limit(4);
        const dsChuDe = await ChuDe.find() || [];
        res.render('index', { 
            tinTieuDiem, 
            tinMoiKhac, // Biến này dùng cho cột phải "MỚI CẬP NHẬT"
            tinNgoaiHang, 
            tinLaliga,
            tinSeria, 
            tinChampionsLeague, 
            dsChuDe,
            tieudeTrang: null 
        });
    } catch (err) {
        res.status(500).send("Lỗi server");
    }
});

// Route Lọc theo giải đấu
router.get('/chu-de/:tenChuDe', async (req, res) => {
    try {
        const chuDe = req.params.tenChuDe;
        const ds = await BaiViet.find({ chude: chuDe }).sort({ ngayDang: -1 });
        res.render('index', { 
            dsBaiViet: ds, 
            tieudeTrang: `Tin tức giải: ${chuDe}` 
        });
    } catch (err) {
        res.status(500).send("Lỗi khi lọc tin");
    }
});
// Route xem chi tiết bài viết
router.get('/tin-tuc/:slug', async (req, res) => {
    try {
        const BaiViet = require('../models/BaiViet');


        // nhấp vào là có lượt xem 
       const post = await BaiViet.findOneAndUpdate(
            { slug: req.params.slug },
            { $inc: { luotXem: 1 } }, 
            { new: true } 
        );
        
        if (!post) {
            return res.status(404).send('Không tìm thấy bài viết');
        }

        // Tìm thêm các bài viết liên quan (cùng chủ đề) để không bị lỗi biến "lienQuan"
        const related = await BaiViet.find({ 
            chude: post.chude, 
            _id: { $ne: post._id } 
        }).limit(3);

       
        res.render('chitiet', { 
            baiViet: post, 
            lienQuan: related 
        });

    } catch (err) {
        console.error(err);
        res.status(500).send('Lỗi hệ thống');
    }
});
// Route xử lý tìm kiếm bài viết
router.get('/tim-kiem', async (req, res) => {
    try {
        const keyword = req.query.keyword; // Lấy từ khóa từ ô input
        const BaiViet = require('../models/BaiViet');
        
        // Tìm kiếm các bài viết có tiêu đề chứa từ khóa (không phân biệt hoa thường)
        const dsBaiViet = await BaiViet.find({
            tieuDe: { $regex: keyword, $options: 'i' }
        });

        // Trả về giao diện index.ejs nhưng với tiêu đề trang là kết quả tìm kiếm
        res.render('index', { 
            dsBaiViet: dsBaiViet, 
            tieudeTrang: `Kết quả tìm kiếm cho: "${keyword}"` 
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Lỗi hệ thống khi tìm kiếm');
    }
});

module.exports = router;