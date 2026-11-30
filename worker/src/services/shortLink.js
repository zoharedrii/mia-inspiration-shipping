// קיצור לינקים דרך TinyURL - כדי שבהודעה ללקוחה לא תופיע הכתובת של המערכת.
// משתמשים בכתובת הציבורית של TinyURL שלא דורשת חשבון או מפתח:
//   GET https://tinyurl.com/api-create.php?url=<לינק>  -> מחזיר טקסט: https://tinyurl.com/xxxx
//
// אם הקיצור נכשל (TinyURL לא זמין, תשובה לא צפויה) - מחזירים את הלינק המקורי.
// כך הלקוחה תמיד מקבלת לינק שעובד.

const TINYURL_CREATE_URL = 'https://tinyurl.com/api-create.php?url=';

export async function shortenLink(env, longUrl) {
  try {
    const response = await fetch(TINYURL_CREATE_URL + encodeURIComponent(longUrl));
    const text = (await response.text()).trim();

    // תשובה תקינה היא לינק של tinyurl בלבד
    if (!response.ok || !text.startsWith('https://tinyurl.com/')) {
      console.error('tinyurl shorten failed', response.status, text.slice(0, 200));
      return longUrl;
    }
    return text;
  } catch (error) {
    console.error('tinyurl shorten error', error.message);
    return longUrl;
  }
}
