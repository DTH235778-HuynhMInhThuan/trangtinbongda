const mongoose = require('mongoose'); // Cực kỳ quan trọng, phải có dòng này

const chuDeSchema = new mongoose.Schema({
    ten: { type: String, required: true },
    slug: { type: String, required: true }
});

module.exports = mongoose.model('ChuDe', chuDeSchema, 'chudes');