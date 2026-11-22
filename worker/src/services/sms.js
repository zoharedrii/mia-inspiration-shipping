// שליחת SMS דרך Flashy - אותו ספק שמערכת האיסוף משתמשת בו.
// לפי התיעוד: https://flashy.app/docs/api#post-messages-sms
//
// משתני סביבה:
//   FLASHY_API_KEY  - סוד, מוגדר דרך `wrangler secret put FLASHY_API_KEY`
//   FLASHY_SMS_FROM - שם השולח שמופיע ללקוחה (חייב להיות מאושר בחשבון Flashy).
//                     ברירת מחדל: 'Mia'
//
// מחזיר { ok: true } או { ok: false, error: '...' } - לא זורק שגיאה,
// כדי שכשל ב-SMS לא יבטל את אישור הקבלה בסניף.

const FLASHY_SMS_URL = 'https://api.flashy.app/messages/sms';

/**
 * Flashy דורש מספר עם קידומת מדינה, בלי + ובלי מקפים.
 * דוגמאות: "052-123-4567" -> "972521234567", "+972521234567" -> "972521234567"
 * מחזיר null אם המספר לא נראה תקין.
 */
export function normalizeIsraeliPhone(phone) {
  let digits = String(phone || '').replace(/\D/g, '');
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  if (digits.startsWith('0')) {
    digits = '972' + digits.slice(1);
  }
  // מספר ישראלי מלא: 972 + 8 או 9 ספרות
  if (!digits.startsWith('972') || digits.length < 11 || digits.length > 12) {
    return null;
  }
  return digits;
}

export async function sendSms(env, to, message) {
  if (!env.FLASHY_API_KEY) {
    return { ok: false, error: 'no_api_key' };
  }
  const phone = normalizeIsraeliPhone(to);
  if (!phone) {
    return { ok: false, error: 'bad_phone: ' + to };
  }

  const body = {
    message: {
      from: env.FLASHY_SMS_FROM || 'Mia',
      to: phone,
      message: message,
      transactional: true, // הודעת שירות, לא שיווק
    },
  };

  let response;
  try {
    response = await fetch(FLASHY_SMS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': env.FLASHY_API_KEY,
      },
      body: JSON.stringify(body),
    });
  } catch (error) {
    return { ok: false, error: 'network: ' + error.message };
  }

  // Flashy תמיד מחזיר { success, data } - בודקים גם את הסטטוס וגם את success
  const text = await response.text().catch(() => '');
  let result = null;
  try {
    result = JSON.parse(text);
  } catch (error) {
    result = null;
  }

  if (!response.ok || !result || result.success !== true) {
    return { ok: false, error: `flashy ${response.status}: ${text.slice(0, 200)}` };
  }
  return { ok: true };
}
