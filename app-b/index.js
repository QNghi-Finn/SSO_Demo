const express = require('express');
const session = require('express-session');
const { Issuer, generators } = require('openid-client');

const app = express();
const PORT = 3001;
const APP_NAME = 'App B — Quản lý Môn Học';
const APP_COLOR = '#28a745';
const OTHER_APP_URL = 'http://localhost:3000';

app.use(session({
  secret: 'super-secret-app-b',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 60 * 60 * 1000 }
}));

let oidcClient;

async function setupOIDC() {
  const issuer = await Issuer.discover('http://localhost:8080/realms/demo-sso');
  oidcClient = new issuer.Client({
    client_id: 'app-b',
    client_secret: 'TON2d2VYBocGG5Un668FOBNXbFlTf174',
    redirect_uris: [`http://localhost:${PORT}/callback`],
    post_logout_redirect_uris: [`http://localhost:${PORT}/logout-callback`],
    response_types: ['code'],
  });
  console.log('✅ OIDC discovery thành công');
}

function renderPage(user) {
  if (!user) {
    return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${APP_NAME}</title>
  <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;600;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Be Vietnam Pro', sans-serif;
      min-height: 100vh;
      background: #f0fff4;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .card {
      background: white;
      border-radius: 20px;
      padding: 48px 40px;
      width: 420px;
      box-shadow: 0 8px 40px rgba(40,167,69,0.12);
      text-align: center;
    }
    .app-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: #e6f4ea;
      color: ${APP_COLOR};
      padding: 6px 16px;
      border-radius: 100px;
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 24px;
    }
    .dot { width: 8px; height: 8px; background: ${APP_COLOR}; border-radius: 50%; }
    h1 { font-size: 26px; font-weight: 700; color: #1a1a2e; margin-bottom: 8px; }
    p { color: #666; font-size: 15px; margin-bottom: 32px; line-height: 1.6; }
    .lock-icon { font-size: 48px; margin-bottom: 24px; display: block; }
    .btn-login {
      display: block;
      width: 100%;
      padding: 14px;
      background: ${APP_COLOR};
      color: white;
      border: none;
      border-radius: 12px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
      transition: all 0.2s;
      font-family: inherit;
    }
    .btn-login:hover {
      background: #218838;
      transform: translateY(-1px);
      box-shadow: 0 4px 20px rgba(40,167,69,0.3);
    }
    .sso-note { margin-top: 20px; font-size: 13px; color: #999; }
    .sso-note span { color: ${APP_COLOR}; font-weight: 600; }
  </style>
</head>
<body>
  <div class="card">
    <span class="lock-icon">🔒</span>
    <div class="app-badge"><div class="dot"></div> App B</div>
    <h1>${APP_NAME}</h1>
    <p>Bạn chưa đăng nhập. Vui lòng đăng nhập bằng tài khoản SSO để tiếp tục.</p>
    <a href="/login" class="btn-login">🔑 Đăng nhập bằng SSO</a>
    <p class="sso-note">Powered by <span>Keycloak SSO</span></p>
  </div>
</body>
</html>`;
  }

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${APP_NAME}</title>
  <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;600;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Be Vietnam Pro', sans-serif; min-height: 100vh; background: #f0fff4; }
    header {
      background: ${APP_COLOR};
      color: white;
      padding: 0 32px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      box-shadow: 0 2px 12px rgba(40,167,69,0.3);
    }
    .header-left { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 16px; }
    .header-right { display: flex; align-items: center; gap: 16px; }
    .user-chip {
      background: rgba(255,255,255,0.2);
      padding: 6px 14px;
      border-radius: 100px;
      font-size: 13px;
      font-weight: 600;
    }
    .btn-logout {
      background: rgba(255,255,255,0.15);
      border: 1px solid rgba(255,255,255,0.4);
      color: white;
      padding: 6px 14px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;
      font-family: inherit;
      transition: background 0.2s;
    }
    .btn-logout:hover { background: rgba(255,255,255,0.25); }
    .container { max-width: 900px; margin: 40px auto; padding: 0 24px; }
    .sso-success {
      background: #e6f4ea;
      border: 1px solid #a8d5b0;
      border-radius: 12px;
      padding: 14px 20px;
      margin-bottom: 24px;
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 14px;
      color: #2d7a3a;
      font-weight: 500;
    }
    .welcome-banner {
      background: white;
      border-radius: 16px;
      padding: 28px 32px;
      margin-bottom: 24px;
      border-left: 5px solid ${APP_COLOR};
      box-shadow: 0 2px 16px rgba(0,0,0,0.06);
    }
    .welcome-banner h2 { font-size: 22px; color: #1a1a2e; margin-bottom: 6px; }
    .welcome-banner p { color: #666; font-size: 14px; }
    .table-demo {
      background: white;
      border-radius: 16px;
      padding: 24px 32px;
      margin-bottom: 24px;
      box-shadow: 0 2px 16px rgba(0,0,0,0.06);
    }
    .table-demo h3 { font-size: 15px; color: #888; margin-bottom: 16px; font-weight: 600; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    th { background: #f0fff4; color: #555; font-weight: 600; padding: 10px 14px; text-align: left; }
    td { padding: 10px 14px; border-bottom: 1px solid #f0f0f0; color: #333; }
    tr:last-child td { border-bottom: none; }
    .badge { padding: 3px 10px; border-radius: 100px; font-size: 12px; font-weight: 600; }
    .badge-green { background: #e6f4ea; color: #2d7a3a; }
    .badge-yellow { background: #fff8e1; color: #b7791f; }
    .nav-app {
      background: white;
      border-radius: 16px;
      padding: 24px 32px;
      box-shadow: 0 2px 16px rgba(0,0,0,0.06);
    }
    .nav-app h3 { font-size: 15px; color: #888; margin-bottom: 16px; font-weight: 600; }
    .app-link {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 20px;
      background: #f8faff;
      border: 1px solid #e0eaff;
      border-radius: 12px;
      text-decoration: none;
      color: #1a1a2e;
      transition: all 0.2s;
    }
    .app-link:hover { background: #e8f0fe; border-color: #1a73e8; transform: translateX(4px); }
    .app-link-left { display: flex; align-items: center; gap: 12px; }
    .app-icon {
      width: 40px; height: 40px;
      background: #1a73e8;
      border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
      font-size: 18px;
    }
    .app-info strong { display: block; font-weight: 600; font-size: 15px; }
    .app-info span { font-size: 13px; color: #666; }
    .arrow { color: #1a73e8; font-size: 20px; font-weight: bold; }
  </style>
</head>
<body>
  <header>
    <div class="header-left">📚 ${APP_NAME}</div>
    <div class="header-right">
      <span class="user-chip">👤 ${user.preferred_username}</span>
      <a href="/logout" class="btn-logout">Đăng xuất</a>
    </div>
  </header>
  <div class="container">
    <div class="sso-success">
      ✅ SSO tự động xác thực — Không cần đăng nhập lại! Tài khoản: <strong>${user.preferred_username}</strong>
    </div>
    <div class="welcome-banner">
      <h2>Xin chào, ${user.preferred_username}! 👋</h2>
      <p>Bạn đã được xác thực tự động bởi <strong>Keycloak SSO</strong> — không cần nhập lại mật khẩu.</p>
    </div>
    <div class="table-demo">
      <h3>📋 DANH SÁCH MÔN HỌC (DỮ LIỆU MẪU)</h3>
      <table>
        <tr><th>Mã môn</th><th>Tên môn học</th><th>Tín chỉ</th><th>Trạng thái</th></tr>
        <tr><td>INT3306</td><td>An toàn thông tin</td><td>3</td><td><span class="badge badge-green">Đang mở</span></td></tr>
        <tr><td>INT3305</td><td>Mạng máy tính</td><td>3</td><td><span class="badge badge-green">Đang mở</span></td></tr>
        <tr><td>INT3401</td><td>Hệ quản trị CSDL</td><td>3</td><td><span class="badge badge-green">Đang mở</span></td></tr>
        <tr><td>INT3502</td><td>Phát triển ứng dụng Web</td><td>3</td><td><span class="badge badge-yellow">Sắp mở</span></td></tr>
        <tr><td>INT3601</td><td>Kiến trúc hệ thống phân tán</td><td>3</td><td><span class="badge badge-yellow">Sắp mở</span></td></tr>
      </table>
    </div>
    <div class="nav-app">
      <h3>🔗 CHUYỂN SANG ỨNG DỤNG KHÁC</h3>
      <a href="${OTHER_APP_URL}" class="app-link">
        <div class="app-link-left">
          <div class="app-icon">🎓</div>
          <div class="app-info">
            <strong>App A — Quản lý Sinh Viên</strong>
            <span>Nhấn để quay lại App A</span>
          </div>
        </div>
        <span class="arrow">→</span>
      </a>
    </div>
  </div>
</body>
</html>`;
}

app.get('/', (req, res) => {
  res.send(renderPage(req.session.user || null));
});

app.get('/login', (req, res) => {
  const nonce = generators.nonce();
  const state = generators.state();
  req.session.nonce = nonce;
  req.session.state = state;
  const url = oidcClient.authorizationUrl({
    scope: 'openid profile email',
    nonce,
    state,
    prompt: 'none',  // Không hiện login form nếu đã có session Keycloak
  });
  res.redirect(url);
});

app.get('/login-forced', (req, res) => {
  const nonce = generators.nonce();
  const state = generators.state();
  req.session.nonce = nonce;
  req.session.state = state;
  const url = oidcClient.authorizationUrl({
    scope: 'openid profile email',
    nonce,
    state,
  });
  res.redirect(url);
});

app.get('/callback', async (req, res) => {
  try {
    const params = oidcClient.callbackParams(req);
    const tokens = await oidcClient.callback(
      `http://localhost:${PORT}/callback`,
      params,
      { nonce: req.session.nonce, state: req.session.state }
    );
    const userinfo = await oidcClient.userinfo(tokens.access_token);
    req.session.user = userinfo;
    req.session.id_token = tokens.id_token;
    res.redirect('/');
  } catch (err) {
    // Nếu prompt=none fail (chưa login Keycloak), redirect sang login bình thường
    if (err.error === 'login_required') {
      return res.redirect('/login-forced');
    }
    console.error('Callback error:', err.message);
    res.send(`<h2>Lỗi: ${err.message}</h2><a href="/">Quay lại</a>`);
  }
});

app.get('/logout', (req, res) => {
  const idToken = req.session.id_token;
  req.session.destroy();
  const logoutUrl = oidcClient.endSessionUrl({
    id_token_hint: idToken,
    post_logout_redirect_uri: `http://localhost:${PORT}/logout-callback`,
  });
  res.redirect(logoutUrl);
});

app.get('/logout-callback', (req, res) => {
  res.redirect('/');
});

setupOIDC()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 App B đang chạy tại http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ Lỗi kết nối Keycloak:', err.message);
    process.exit(1);
  });
