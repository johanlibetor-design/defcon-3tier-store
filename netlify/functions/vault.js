// Khởi tạo Database giả lập có sẵn tài khoản Admin (id: 1)
global.usersDb = global.usersDb || [
    { id: 1, username: 'admin', email: 'admin@defcon.internal', role: 'admin', otp: '999999' }
];

exports.handler = async (event) => {
    if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };

    try {
        const body = JSON.parse(event.body);
        const { token, target_id } = body;

        if (!token) return { statusCode: 401, body: JSON.stringify({ error: 'Chưa cung cấp Token định danh.' }) };

        const decoded = JSON.parse(Buffer.from(token, 'base64').toString('utf-8'));
        const db = global.usersDb;
        
        // IDOR Vulnerability: Tin tưởng tuyệt đối vào target_id do người dùng truyền lên
        const lookupId = target_id || decoded.id;
        const targetUser = db.find(u => u.id == lookupId);

        if (!targetUser) return { statusCode: 404, body: JSON.stringify({ error: 'Không tìm thấy tài khoản.' }) };

        if (targetUser.role === 'admin') {
            return {
                statusCode: 200,
                body: JSON.stringify({
                    status: 'success',
                    profile: {
                        username: targetUser.username,
                        email: targetUser.email,
                        role: targetUser.role,
                        flag: process.env.DEFCON_FLAG || "CTF{3_T13R_4RCH1T3CTUR3_B1R0K3N}"
                    }
                })
            };
        } else {
            return {
                statusCode: 200,
                body: JSON.stringify({
                    status: 'success',
                    profile: {
                        username: targetUser.username,
                        email: targetUser.email,
                        role: targetUser.role,
                        message: "Bạn không có quyền xem thông tin tối mật."
                    }
                })
            };
        }

    } catch (e) {
        return { statusCode: 500, body: JSON.stringify({ error: 'Lỗi hệ thống tầng dữ liệu.' }) };
    }
};