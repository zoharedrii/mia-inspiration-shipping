// מעביר בקשה מהאתר (pages.dev) לשרת (Worker) - שרת-לשרת.
//
// למה: בחלק מהטלפונים כתובות workers.dev חסומות (סינון של הסלולר / רשת / דפדפן),
// ואז ההתחברות נכשלת ב"שגיאה לא צפויה" והלינק ללקוחה לא נפתח.
// כשהכל עובר דרך הכתובת של האתר, הטלפון מדבר רק עם pages.dev.
//
// משמש את functions/api/[[path]].js ו-functions/p/[[path]].js

const API_ORIGIN = 'https://mia-shipping-api.edrizohar2.workers.dev';

export async function forwardToApi(request) {
  const url = new URL(request.url);
  const target = API_ORIGIN + url.pathname + url.search;

  // מעתיקים את הבקשה כמו שהיא (שיטה, כותרות כולל Authorization, גוף)
  const forwarded = new Request(target, request);
  return fetch(forwarded, { redirect: 'manual' });
}
