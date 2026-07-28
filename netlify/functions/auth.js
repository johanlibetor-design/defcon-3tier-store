const nodemailer = require('nodemailer');
const crypto = require('crypto');

// Database giả lập trong bộ nhớ Serverless (Lưu tạm thời)
global.usersDb = global.usersDb || [
    { id: 1, username: 'admin', email: 'admin@defcon.internal', role: 'admin', otp: '999999' }
];

// Cấu hình hòm thư gửi Gmail thật (Lấy từ Biến môi trường Netlify)
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS // Dùng App Password của Google
    }
});

exports.handler = async (event) => {
    if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };

    try {
        const body = JSON.parse(event.body);

        // HÀNH ĐỘNG: ĐĂNG KÝ TÀI KHOẢN MỚI
        if (body.action === 'register') {
            const { username, email, password } = body;
            
            if (!email || !username) return { statusCode: 400, body: JSON.stringify({ error: 'Thiếu thông tin.' }) };

            // Lỗ hổng tiềm ẩn: Cho phép người dùng truyền trực tiếp object hoặc thiếu kiểm soát trường dữ liệu (Mass Assignment)
            const newUser = {
                id: global.usersDb.length + 1,
                username,
                email,
                role: body.role || 'user', // Lỗ hổng sơ hở ở đây nếu Client tự gửi role lên!
                otp: Math.floor(100000 + Math.random() * 900000).toString()
            };

            global.usersDb.push(newUser);

            // Gửi OTP qua Gmail Thật
            await transporter.sendMail({
                from: '"DEFCON Security" <no-reply@defcon.internal>',
                to: email,
                subject: 'Mã xác thực đăng nhập 3-Tier Vault',
                text: `Mã OTP của bạn là: ${newUser.otp}`
            });

            return { statusCode: 200, body: JSON.stringify({ message: `Đã gửi mã OTP thực tế đến Gmail: ${email}` }) };
        }

        // HÀNH ĐỘNG: XÁC THỰC OTP ĐỂ LẤY SESSION TOKEN
        if (body.action === 'verify') {
            const { email, otp } = body;
            const user = global.usersDb.find(u => u.email === email && u.otp === otp);

            if (!user) return { statusCode: 401, body: JSON.stringify({ error: 'Mã OTP không chính xác.' }) };

            // Tạo Token định danh đơn giản chứa ID và Role
            const tokenPayload = Buffer.from(JSON.stringify({ id: user.id, role: user.role })).toString('base64');

            return { statusCode: 200, body: JSON.stringify({ message: 'Xác thực thành công!', token: tokenPayload }) };
        }

    } catch (e) {
        return { statusCode: 500, body: JSON.stringify({ error: e.message }) };
    }
};