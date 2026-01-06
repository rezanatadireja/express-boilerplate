import { ENV } from '@/config/env'

export const getPasswordResetEmailTemplate = (username: string, resetUrl: string) => `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reset Kata Sandi</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #2c3e50;
            background: linear-gradient(135deg, #FF0056 0%, #FF4081 100%);
            min-height: 100vh;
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
            color: #2c3e50;
            margin-bottom: 20px;
            text-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
        }
        .message {
            font-size: 16px;
            color: #5a6c7d;
            margin-bottom: 30px;
            line-height: 1.7;
        }
        .button-container {
            text-align: center;
            margin: 30px 0;
        }
        .button {
            display: inline-block;
            padding: 16px 32px;
            background: linear-gradient(135deg, #FF0056 0%, #FF4081 100%);
            color: white !important;
            text-decoration: none;
            border-radius: 50px;
            font-weight: 600;
            font-size: 16px;
            transition: all 0.3s ease;
            box-shadow: 0 8px 25px rgba(255, 0, 86, 0.4), 0 4px 10px rgba(0, 0, 0, 0.1);
            text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
        }
        .button:hover {
            transform: translateY(-3px);
            box-shadow: 0 15px 35px rgba(255, 0, 86, 0.5), 0 8px 15px rgba(0, 0, 0, 0.15);
        }
        .link-section {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 12px;
            margin: 25px 0;
            border-left: 4px solid #FF0056;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8);
        }
        .link-section p {
            font-size: 14px;
            color: #6c757d;
            margin-bottom: 10px;
        }
        .link-url {
            word-break: break-all;
            color: #FF0056;
            font-family: 'Courier New', monospace;
            font-size: 13px;
            background: #e9ecef;
            padding: 8px 12px;
            border-radius: 6px;
            box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.05);
        }
        .warning {
            background: #fff3cd;
            border: 1px solid #ffeaa7;
            border-radius: 8px;
            padding: 15px;
            margin: 20px 0;
            box-shadow: 0 3px 10px rgba(255, 193, 7, 0.15), 0 1px 3px rgba(0, 0, 0, 0.05);
        }
        .warning-icon {
            color: #856404;
            font-size: 18px;
            margin-right: 8px;
            text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
        }
        .warning-text {
            color: #856404;
            font-size: 14px;
            font-weight: 500;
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
        .footer .company {
            font-weight: 600;
            color: #495057;
            margin-top: 15px;
            text-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
        }
        .divider {
            height: 1px;
            background: linear-gradient(90deg, transparent, #e9ecef, transparent);
            margin: 25px 0;
            box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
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
            .button {
                padding: 14px 28px;
                font-size: 15px;
                box-shadow: 0 6px 20px rgba(255, 0, 86, 0.35), 0 3px 8px rgba(0, 0, 0, 0.08);
            }
            .button:hover {
                box-shadow: 0 12px 30px rgba(255, 0, 86, 0.45), 0 6px 12px rgba(0, 0, 0, 0.12);
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔐 Reset Kata Sandi</h1>
            <p>Permintaan reset kata sandi untuk akun Anda</p>
        </div>
        
        <div class="content">
            <div class="greeting">Halo ${username}! 👋</div>
            
            <div class="message">
                Kami menerima permintaan untuk mereset kata sandi akun Anda. Jika Anda yang melakukan permintaan ini, silakan klik tombol di bawah untuk membuat kata sandi baru.
            </div>
            
            <div class="button-container">
                <a href="${resetUrl}" class="button">Reset Kata Sandi Sekarang</a>
            </div>
            
            <div class="divider"></div>
            
            <div class="link-section">
                <p><strong>Atau salin dan tempel tautan berikut di browser Anda:</strong></p>
                <div class="link-url">${resetUrl}</div>
            </div>
            
            <div class="warning">
                <span class="warning-icon">⚠️</span>
                <span class="warning-text">Tautan ini akan kedaluwarsa dalam 1 jam untuk keamanan akun Anda.</span>
            </div>
        </div>
        
        <div class="footer">
            <p>Jika Anda tidak meminta reset kata sandi, abaikan email ini.</p>
            <p>Kata sandi Anda akan tetap aman dan tidak berubah.</p>
            <div class="divider"></div>
            <p class="company">Tim Keamanan - ${ENV.APP_NAME}</p>
            <p style="font-size: 12px; margin-top: 10px;">Email ini dikirim secara otomatis, mohon jangan membalas.</p>
        </div>
    </div>
</body>
</html>
`
