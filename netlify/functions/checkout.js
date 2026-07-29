const querystring = require('querystring');

exports.handler = async (event) => {
    if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };

    try {
        // Dữ liệu từ thẻ <form> HTML sẽ có dạng URL Encoded thay vì JSON
        const params = querystring.parse(event.body);

        const userWallet = 50;
        let totalToPay = 0;

        // Dev lười biếng móc thẳng giá từ form ẩn (hidden input) do Client gửi lên
        const price1 = parseInt(params.price_1 || 4000);
        const qty1 = parseInt(params.qty_1 || 0);
        
        const price2 = parseInt(params.price_2 || 300);
        const qty2 = parseInt(params.qty_2 || 0);

        totalToPay = (price1 * qty1) + (price2 * qty2);

        // Render sẵn giao diện HTML để trả về
        const htmlHeader = `<body style="background:#000; color:#0f0; font-family:monospace; padding:40px;">`;
        const backBtn = `<br><br><a href="/" style="color:#ffeb3b;">Quay lại cửa hàng</a></body>`;

        if (totalToPay === 0) {
            return { statusCode: 200, headers: {'Content-Type': 'text/html'}, body: `${htmlHeader}<h2>Lỗi: Giỏ hàng trống!</h2>${backBtn}` };
        }

        if (totalToPay > userWallet) {
            return { statusCode: 400, headers: {'Content-Type': 'text/html'}, body: `${htmlHeader}<h2 style="color:red;">Thất bại: Đơn hàng $${totalToPay} vượt quá số dư $${userWallet} của bạn!</h2>${backBtn}` };
        }

        // Thanh toán thành công -> Đóng gói "Vé" bằng Base64 (Lỗ hổng mã hóa yếu)
        const receiptData = JSON.stringify({ role: 'user', paid: totalToPay, items: qty1 + qty2 });
        const receiptToken = Buffer.from(receiptData).toString('base64');

        return { 
            statusCode: 200, 
            headers: {'Content-Type': 'text/html'},
            body: `${htmlHeader}
                   <h2>🎉 GIAO DỊCH THÀNH CÔNG!</h2>
                   <p>Bạn đã mua hàng với giá $${totalToPay}.</p>
                   <p>Mã hóa đơn của bạn (Hãy lưu lại):</p>
                   <h3 style="background:#222; padding:10px; border:1px solid #0f0;">${receiptToken}</h3>
                   ${backBtn}`
        };

    } catch (e) {
        return { statusCode: 500, body: 'Internal Server Error' };
    }
};