// Input restrictions shared by every public form (Contact, Apply, chat message box, mailing list):
// characters that do not belong in the field are removed as the visitor types, and every field has a length limit.
const NAME_FIELD = /(^|[^a-z])(name|surname|firstname|lastname|fullname)([^a-z]|$)/i;
const NOT_A_PERSON = /company|organi[sz]ation|file|college|university|institution|designation|firm/i;

/** { max, clean(value), inputMode } for a form field ({ type, id, label }). */
export function rule(f = {}) {
  const t = f.type || 'text';
  const key = `${f.id || ''} ${f.label || ''}`;
  const base = (v) => String(v ?? '').replace(/[<>]/g, '');
  if (t === 'email') return { max: 100, inputMode: 'email', clean: (v) => base(v).replace(/\s/g, '') };
  if (t === 'tel') return { max: 20, inputMode: 'tel', clean: (v) => base(v).replace(/[^\d+\s()-]/g, '') };
  if (t === 'textarea') return { max: 2000, clean: base };
  if (t === 'number') return { max: 12, clean: base };
  if (t === 'text' && NAME_FIELD.test(key) && !NOT_A_PERSON.test(key)) return { max: 60, clean: (v) => base(v).replace(/[^\p{L}\p{M} .'’-]/gu, '').replace(/\s{2,}/g, ' ') };
  return { max: 150, clean: base };
}
