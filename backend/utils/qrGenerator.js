const crypto = require('crypto');
const QRCode = require('qrcode');

class QRGenerator {
  constructor(secret) {
    this.secret = secret;
  }

  generateToken(sessionId, courseId, expiresAt) {
    const payload = {
      sessionId,
      courseId,
      exp: Math.floor(expiresAt.getTime() / 1000),
      iat: Math.floor(Date.now() / 1000)
    };

    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const payloadBase64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const signature = crypto
      .createHmac('sha256', this.secret)
      .update(`${header}.${payloadBase64}`)
      .digest('base64url');

    return `${header}.${payloadBase64}.${signature}`;
  }

  async generateQRCode(sessionId, courseId, durationSeconds = 60) {
    const expiresAt = new Date(Date.now() + durationSeconds * 1000);
    const token = this.generateToken(sessionId, courseId, expiresAt);

    const qrDataURL = await QRCode.toDataURL(token, {
      errorCorrectionLevel: 'H',
      margin: 2,
      width: 300,
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    });

    return { token, qrDataURL, expiresAt };
  }

  validateToken(token) {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        return { valid: false, error: 'Invalid token format' };
      }

      const [header, payload, signature] = parts;

      const expectedSignature = crypto
        .createHmac('sha256', this.secret)
        .update(`${header}.${payload}`)
        .digest('base64url');

      if (signature !== expectedSignature) {
        return { valid: false, error: 'Invalid signature' };
      }

      const payloadJson = JSON.parse(Buffer.from(payload, 'base64url').toString());

      if (payloadJson.exp < Math.floor(Date.now() / 1000)) {
        return { valid: false, error: 'Token expired' };
      }

      return { valid: true, payload: payloadJson };
    } catch (error) {
      return { valid: false, error: 'Invalid token' };
    }
  }
}

module.exports = QRGenerator;
