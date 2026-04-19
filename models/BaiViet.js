const mongoose = require('mongoose');

const baiVietSchema = new mongoose.Schema({
    tieuDe: { type: String, required: true },
    slug: { type: String, required: true },
    tomTat: String,
    noiDung: String,
    hinhAnh: String,
    chude: { type: String, default: 'Tin tức' },
    ngayDang: { type: Date, default: Date.now },
    luotXem: { type: Number, default: 0 }
});

module.exports = mongoose.model('BaiViet', baiVietSchema, 'baiviets');