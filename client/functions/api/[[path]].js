// כל בקשה ל-/api/... באתר עוברת לשרת. ראו proxy/forwardToApi.js
import { forwardToApi } from '../../proxy/forwardToApi.js';

export function onRequest(context) {
  return forwardToApi(context.request);
}
