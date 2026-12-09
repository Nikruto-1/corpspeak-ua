import { handle } from '../server/translate.mjs';
export default { fetch(request: Request) { return handle(request); } };
