// הלינק ללקוחה ב-SMS (/p/<מספר הזמנה>.<חתימה>) עובר לשרת. ראו proxy/forwardToApi.js
import { forwardToApi } from '../../proxy/forwardToApi.js';

export function onRequest(context) {
  return forwardToApi(context.request);
}
