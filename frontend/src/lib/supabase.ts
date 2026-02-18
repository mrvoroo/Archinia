/**
 * نسخة بدون Supabase — لا يوجد عميل ولا اتصال بقاعدة بيانات.
 * التطبيق يعمل في الوضع المحلي فقط (تسجيل دخول أدمن محلي، بدون حفظ بيانات حقيقي).
 */

export const supabase = null as unknown as { auth: unknown; from: unknown };
export const isSupabaseEnabled = false;
