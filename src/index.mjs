// SPDX-License-Identifier: Apache-2.0
const fields = {
  "eventId": {
    "type": "string",
    "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]*(?![\\s\\S])",
    "maxLength": 96
  },
  "leftSource": {
    "type": "string",
    "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]*(?![\\s\\S])",
    "maxLength": 96
  },
  "rightSource": {
    "type": "string",
    "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]*(?![\\s\\S])",
    "maxLength": 96
  },
  "leftOrigin": {
    "type": "string",
    "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]*(?![\\s\\S])",
    "maxLength": 96
  },
  "rightOrigin": {
    "type": "string",
    "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]*(?![\\s\\S])",
    "maxLength": 96
  },
  "observation": {
    "type": "string",
    "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]*(?![\\s\\S])",
    "maxLength": 96
  }
};
function valid(x) {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return false;
  const keys = Reflect.ownKeys(x);
  if (keys.length !== Object.keys(fields).length) return false;
  return Object.entries(fields).every(([k, rule]) => {
    const d = Object.getOwnPropertyDescriptor(x, k);
    if (!d || !Object.hasOwn(d, 'value')) return false;
    const v = d.value;
    if (rule.enum) return rule.enum.includes(v);
    if (rule.type === 'integer') return Number.isInteger(v) && v >= rule.minimum && v <= rule.maximum;
    if (rule.type === 'boolean') return typeof v === 'boolean';
    return typeof v === 'string' && v.length <= rule.maxLength && new RegExp(rule.pattern).test(v);
  });
}
const deny = (reason) => ({ok:false,reason,mode:'preview'});
const ok = (result) => ({ok:true,result,mode:'preview'});
export function preview(x) {
  if (!valid(x)) return deny('invalid_input');
  if (x.leftSource === x.rightSource || x.leftOrigin === x.rightOrigin) return deny('shared_origin');
  if (x.observation !== 'direct') return deny('not_direct');
  return ok({eventId:x.eventId, decision:'declared_origins_differ_only'});
}
