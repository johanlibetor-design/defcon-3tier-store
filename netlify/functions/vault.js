const querystring = require('querystring');

exports.handler = async (event) => {
    if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };

    try {
        const params = querystring.parse(event.body);
        const token = params.receipt_token;

        const htmlHeader = `<body style="background:#000; font-family:monospace; padding:40px; text-align:center;">`;
        const backBtn = `<br><br><a href="/" style="color:#0f0;">Quay lại</a></body>`;

        if (!token) {
            return { statusCode: 400, headers: {'Content-Type': 'text/html'}, body: `${htmlHeader}<h2 style="color:red;">Lỗi: Chưa nhập mã hóa đơn.</h2>${backBtn}` };
        }

        // Giải mã Base64
        const decoded = JSON.parse(Buffer.from(token, 'base64').toString('utf-8'));

        if (decoded.role === 'admin') {
            return { 
                statusCode: 200, 
                headers: {'Content-Type': 'text/html'},
                body: `${htmlHeader}
                       <h1 style="color:#0f0;">CẤP QUYỀN QUẢN TRỊ VIÊN THÀNH CÔNG</h1>
                       <h2 style="color:yellow;">FLAG CỦA BẠN:</h2>
                       <h1 style="background:red; color:white; padding:20px; border-radius:10px;">
                           ${process.env.DEFCON_FLAG || "CTF{H1DD3N_F13LD_M4N1PUL4T10N_M4ST3R}"}
                       </h1>
                       ${backBtn}`
            };
        } else {
            return { 
                statusCode: 403, 
                headers: {'Content-Type': 'text/html'},
                body: `${htmlHeader}<h2 style="color:red;">Truy cập bị từ chối! Hóa đơn này thuộc về [${decoded.role}]. Cút!</h2>${backBtn}` 
            };
        }

    } catch (e) {
        return { statusCode: 500, headers: {'Content-Type': 'text/html'}, body: `Lỗi: Token không hợp lệ định dạng Base64.` };
    }
};