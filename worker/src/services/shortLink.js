// קיצור לינקים דרך Bitly - כדי שבהודעה ללקוחה לא תופיע הכתובת של המערכת.
// לפי התיעוד: https://dev.bitly.com/api-reference/#createBitlink
//
// משתנה סביבה:
//   BITLY_TOKEN - סוד, מוגדר דרך `wrangler secret put BITLY_TOKEN`
//
// אם אין מפתח או שהקיצור נכשל - מחזירים את הלינק המקורי.
// כך הלקוחה תמיד מקבלת לינק שעובד, גם אם Bitly לא זמין.

const BITLY_SHORTEN_URL = 'https://api-ssl.bitly.com/v4/shorten';

export async function shortenLink(env, longUrl) {
  if (!env.BITLY_TOKEN) {
    return longUrl;
  }

  try {
    const response = await fetch(BITLY_SHORTEN_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.BITLY_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ long_url: longUrl }),
    });

    // Bitly מחזיר 200 (לינק שכבר קוצר בעבר) או 201 (לינק חדש)
    if (!response.ok) {
      const text = await response.text().catch(() => '');
      console.error('bitly shorten failed', response.status, text.slice(0, 200));
      return longUrl;
    }

    const data = await response.json();
    return data.link || longUrl;
  } catch (error) {
    console.error('bitly shorten error', error.message);
    return longUrl;
  }
}
