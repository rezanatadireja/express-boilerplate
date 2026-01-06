import { ENV } from '../../config/env'

export const getVerificationEmailTemplate = (username: string, verificationUrl: string) => `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Verifikasi Email</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            background: linear-gradient(135deg, #FF0056 0%, #FF4081 100%);
            padding: 20px;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 20px;
            box-shadow: 0 25px 50px rgba(255, 0, 86, 0.15), 0 10px 20px rgba(0, 0, 0, 0.1);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #FF0056 0%, #FF4081 100%);
            padding: 40px 30px;
            text-align: center;
            color: white;
            box-shadow: 0 4px 15px rgba(255, 0, 86, 0.3);
        }
        .header h1 {
            font-size: 28px;
            font-weight: 600;
            margin-bottom: 10px;
            text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        .header p {
            font-size: 16px;
            opacity: 0.9;
            text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
        }
        .content {
            padding: 40px 30px;
            box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1);
        }
        .greeting {
            font-size: 20px;
            font-weight: 600;
            color: #333;
            margin-bottom: 20px;
            text-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
        }
        .message {
            font-size: 16px;
            color: #666;
            margin-bottom: 30px;
            line-height: 1.8;
        }
        .button-container {
            text-align: center;
            margin: 30px 0;
        }
        .verify-button {
            display: inline-block;
            padding: 16px 40px;
            background: linear-gradient(135deg, #FF0056 0%, #FF4081 100%);
            color: white !important;
            text-decoration: none;
            border-radius: 50px;
            font-size: 16px;
            font-weight: 600;
            transition: all 0.3s ease;
            box-shadow: 0 8px 25px rgba(255, 0, 86, 0.4), 0 4px 10px rgba(0, 0, 0, 0.1);
            text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
        }
        .verify-button:hover {
            transform: translateY(-3px);
            box-shadow: 0 15px 35px rgba(255, 0, 86, 0.5), 0 8px 15px rgba(0, 0, 0, 0.15);
        }
        .alternative {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 10px;
            margin: 30px 0;
            border-left: 4px solid #FF0056;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8);
        }
        .alternative p {
            font-size: 14px;
            color: #666;
            margin-bottom: 10px;
        }
        .link {
            word-break: break-all;
            color: #FF0056;
            font-size: 14px;
            background: #e9ecef;
            padding: 8px 12px;
            border-radius: 6px;
            box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.05);
            font-family: 'Courier New', monospace;
        }
        .warning {
            background: #fff3cd;
            border: 1px solid #ffeaa7;
            border-radius: 8px;
            padding: 15px;
            margin: 20px 0;
            box-shadow: 0 3px 10px rgba(255, 193, 7, 0.15), 0 1px 3px rgba(0, 0, 0, 0.05);
        }
        .warning p {
            color: #856404;
            font-size: 14px;
            margin: 0;
        }
        .footer {
            background: #f8f9fa;
            padding: 30px;
            text-align: center;
            border-top: 1px solid #e9ecef;
            box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.03);
        }
        .footer p {
            font-size: 14px;
            color: #6c757d;
            margin-bottom: 8px;
        }
        .security-note {
            background: #e3f2fd;
            border-left: 4px solid #2196f3;
            padding: 15px;
            margin: 20px 0;
            border-radius: 0 8px 8px 0;
            box-shadow: 0 3px 10px rgba(33, 150, 243, 0.15), 0 1px 3px rgba(0, 0, 0, 0.05);
        }
        .security-note p {
            color: #1565c0;
            font-size: 14px;
            margin: 0;
        }
        @media (max-width: 600px) {
            .container {
                margin: 10px;
                border-radius: 15px;
                box-shadow: 0 20px 40px rgba(255, 0, 86, 0.12), 0 8px 16px rgba(0, 0, 0, 0.08);
            }
            .header, .content, .footer {
                padding: 25px 20px;
            }
            .header h1 {
                font-size: 24px;
            }
            .verify-button {
                padding: 14px 30px;
                font-size: 15px;
                box-shadow: 0 6px 20px rgba(255, 0, 86, 0.35), 0 3px 8px rgba(0, 0, 0, 0.08);
            }
            .verify-button:hover {
                box-shadow: 0 12px 30px rgba(255, 0, 86, 0.45), 0 6px 12px rgba(0, 0, 0, 0.12);
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔐 Verifikasi Email</h1>
            <p>Langkah terakhir untuk mengaktifkan akun Anda</p>
        </div>
        
        <div class="content">
            <div class="greeting">
                Halo ${username}! 👋
            </div>
            
            <div class="message">
                <p>Terima kasih telah mendaftar! Kami sangat senang Anda bergabung dengan kami.</p>
                <p>Untuk melengkapi proses pendaftaran dan mengamankan akun Anda, silakan verifikasi alamat email Anda dengan mengklik tombol di bawah ini:</p>
            </div>
            
            <div class="button-container">
                <a href="${verificationUrl}" class="verify-button">
                    Verifikasi Email Saya
                </a>
            </div>
            
            <div class="alternative">
                <p><strong>Tidak bisa mengklik tombol?</strong></p>
                <p>Salin dan tempel tautan berikut di browser Anda:</p>
                <div class="link">${verificationUrl}</div>
            </div>
            
            <div class="warning">
                <p>⏰ <strong>Penting:</strong> Tautan verifikasi ini akan kedaluwarsa dalam 24 jam untuk keamanan akun Anda.</p>
            </div>
            
            <div class="security-note">
                <p>🛡️ <strong>Tips Keamanan:</strong> Jika Anda tidak membuat akun ini, abaikan email ini. Akun tidak akan dibuat tanpa verifikasi email.</p>
            </div>
        </div>
        
        <div class="footer">
            <p>Email ini dikirim secara otomatis, mohon jangan membalas.</p>
            <p>Jika Anda memiliki pertanyaan, silakan hubungi tim dukungan kami.</p>
            <p>&copy; ${new Date().getFullYear()} ${ENV.APP_NAME}. Semua hak dilindungi.</p>
        </div>
    </div>
</body>
</html>
`
