exports.handler = async (event) => {
    if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };

    try {
        const body = JSON.parse(event.body);
        const { token, target_id } = body;

        if (!token) return { statusCode: 401, body: JSON.stringify({ error: 'Chưa cung cấp Token định danh.' }) };

        // Giải mã token từ Client gửi lên
        const decoded = JSON.parse(Buffer.from(token, 'base64').toString('utf-8'));

        // Tầng 3 kiểm tra: Lấy thông tin user dựa vào target_id (hoặc ID trong token)
        const db = global.usersDb || [];
        
        // Lỗ hổng IDOR (Insecure Direct Object Reference) kinh điển: 
        // Server tin tưởng hoàn toàn vào 'target_id' do người dùng truyền vào mà không soi kỹ xem Token có quyền xem ID đó không!
        const lookupId = target_id || decoded.id;
        const targetUser = db.find(u => u.id == lookupId);

        if (!targetUser) return { statusCode: 404, body: JSON.stringify({ error: 'Không tìm thấy tài khoản.' }) };

        // Nếu truy cập vào tài khoản Admin (ID = 1), nhả Cờ ra!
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