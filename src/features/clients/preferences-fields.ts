import { countryOptions } from '@/shared/config/lookups'
import type { SelectOption } from '@/shared/ui/form'

/**
 * Declarative description of the "البيانات و التفضيلات" forms. The UI renders whatever is listed
 * here, so adding a field is a one-line change. Option lists are placeholders until the backend
 * lookup endpoints exist.
 */
export type PreferenceField =
  | { name: string; label: string; kind: 'number'; min?: number; max?: number; unit?: string }
  | { name: string; label: string; kind: 'select'; options: readonly SelectOption[] }

const opts = (...labels: string[]): SelectOption[] =>
  labels.map((label, index) => ({ value: String(index + 1), label }))

const marital = opts('عزباء / أعزب', 'مطلقة / مطلق', 'أرملة / أرمل')
const education = opts('ثانوي', 'دبلوم', 'بكالوريوس', 'ماجستير', 'دكتوراه')
const jobLevel = opts('طالب', 'موظف', 'مدير', 'صاحب عمل', 'لا يعمل')
const health = opts('سليم', 'مرض مزمن', 'إعاقة')
const religiosity = opts('ملتزم جداً', 'ملتزم', 'متوسط الالتزام')
const yesNo = opts('نعم', 'لا', 'أحياناً')
const skin = opts('فاتح', 'حنطي', 'أسمر', 'داكن')
const readiness = opts('فوراً', 'خلال 6 أشهر', 'خلال سنة', 'غير محدد')
const relocation = opts('مستعد للانتقال', 'غير مستعد', 'حسب الظروف')
const traits = opts('هادئ', 'اجتماعي', 'طموح', 'مرح')
const interests = opts('القراءة', 'السفر', 'الرياضة', 'الفنون')
const housing = opts('ملك', 'إيجار', 'مع العائلة')
const income = opts('أقل من 1000$', '1000$ - 3000$', '3000$ - 6000$', 'أكثر من 6000$')
const dowry = opts('رمزي', 'متوسط', 'حسب الاتفاق')
const gold = opts('لا يشترط', 'شبكة رمزية', 'حسب الاتفاق')
const stability = opts('مستقر', 'غير مستقر', 'عمل حر')
const marriageType = opts('زواج تقليدي', 'زواج مع الإقامة', 'زواج عن بعد')
const familyPlans = opts('يرغب في الأطفال', 'لا يرغب', 'لاحقاً')

/** Describes the VIP account holder. */
export const accountFields: readonly PreferenceField[] = [
  { name: 'age', label: 'العمر', kind: 'number', min: 18, max: 80 },
  { name: 'maritalStatus', label: 'الحالة الاجتماعية', kind: 'select', options: marital },
  { name: 'education', label: 'المستوى التعليمي', kind: 'select', options: education },
  { name: 'jobLevel', label: 'الدرجة الوظيفية', kind: 'select', options: jobLevel },
  { name: 'height', label: 'الطول', kind: 'number', min: 120, max: 220, unit: 'سم' },
  { name: 'weight', label: 'الوزن', kind: 'number', min: 35, max: 200, unit: 'كجم' },
  { name: 'health', label: 'الحالة الصحية', kind: 'select', options: health },
  { name: 'religiosity', label: 'الحالة الدينية', kind: 'select', options: religiosity },
  { name: 'smoking', label: 'التدخين', kind: 'select', options: yesNo },
  { name: 'alcohol', label: 'الكحول', kind: 'select', options: yesNo },
  { name: 'skinColor', label: 'لون البشرة', kind: 'select', options: skin },
  { name: 'marriageReadiness', label: 'الاستعداد للزواج', kind: 'select', options: readiness },
  { name: 'relocation', label: 'خطط الانتقال للإقامة في مكان آخر', kind: 'select', options: relocation },
  { name: 'traits', label: 'السمات الشخصية', kind: 'select', options: traits },
  { name: 'interests', label: 'الاهتمامات الشخصية', kind: 'select', options: interests },
  { name: 'housing', label: 'حالة السكن', kind: 'select', options: housing },
  { name: 'income', label: 'الدخل الشهري', kind: 'select', options: income },
  { name: 'dowry', label: 'المهر', kind: 'select', options: dowry },
  { name: 'gold', label: 'الذهب', kind: 'select', options: gold },
  { name: 'jobStability', label: 'الاستقرار الوظيفي', kind: 'select', options: stability },
]

/** What the account holder is looking for — empty fields skip that filter. */
export const partnerFields: readonly PreferenceField[] = [
  { name: 'maxAge', label: 'الحد الأقصى للعمر', kind: 'number', min: 18, max: 80 },
  { name: 'minAge', label: 'الحد الأدنى للعمر', kind: 'number', min: 18, max: 80 },
  { name: 'countries', label: 'الدول', kind: 'select', options: countryOptions },
  { name: 'nationalities', label: 'الجنسيات', kind: 'select', options: countryOptions },
  { name: 'excludedNationalities', label: 'الجنسيات المستبعدة', kind: 'select', options: countryOptions },
  { name: 'religiosity', label: 'الحالة الدينية', kind: 'select', options: religiosity },
  { name: 'maritalStatus', label: 'الحالة الاجتماعية', kind: 'select', options: marital },
  { name: 'education', label: 'المستوى التعليمي', kind: 'select', options: education },
  { name: 'jobLevel', label: 'الدرجة الوظيفية', kind: 'select', options: jobLevel },
  { name: 'marriageType', label: 'نوع الزواج', kind: 'select', options: marriageType },
  { name: 'familyPlans', label: 'خطط تكوين الأسرة', kind: 'select', options: familyPlans },
  { name: 'smoking', label: 'التدخين', kind: 'select', options: yesNo },
  { name: 'alcohol', label: 'تناول الكحول', kind: 'select', options: yesNo },
  { name: 'interests', label: 'الاهتمامات الشخصية', kind: 'select', options: interests },
  { name: 'traits', label: 'السمات الشخصية', kind: 'select', options: traits },
  { name: 'skinColor', label: 'لون البشرة', kind: 'select', options: skin },
  { name: 'marriageReadiness', label: 'الاستعداد للزواج', kind: 'select', options: readiness },
  { name: 'relocation', label: 'خطط الانتقال والإقامة', kind: 'select', options: relocation },
  { name: 'minHeight', label: 'الحد الأدنى للطول', kind: 'number', min: 120, max: 220, unit: 'سم' },
  { name: 'maxHeight', label: 'الحد الأقصى للطول', kind: 'number', min: 120, max: 220, unit: 'سم' },
]

export type PreferenceValues = Record<string, string | number | null>

export interface ClientPreferences {
  account: PreferenceValues
  partner: PreferenceValues
}
