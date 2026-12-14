import React from 'react';
import { Clock, Mail, MapPin, Phone, X } from 'lucide-react';
import { InfoPageContent, InfoPageId, StoreContactInfo } from '../types';

interface InfoModalProps {
  pageId: InfoPageId | null;
  infoPages?: Record<InfoPageId, InfoPageContent>;
  contact?: StoreContactInfo;
  onClose: () => void;
}

const INFO_CONTENT: Record<InfoPageId, InfoPageContent> = {
  about: {
    kicker: 'THE HOUSE OF AURA',
    title: 'قصة أورا وفلسفة الجمال الهادئ',
    intro:
      'ولدت «أورا» لتعيد تعريف العناية اليومية بوصفها لحظة هدوء وثقة، بعيداً عن التعقيد والمبالغة.',
    sections: [
      {
        heading: 'تركيبات مختارة بعناية وشفافية كاملة',
        body: 'نختار كل عطر ومستحضر عناية بالبشرة والشعر ومكياج يومي بناءً على نقاء المكونات ولطفها على البشرة الحساسة، مع توضيح كامل للمكونات الفعالة وطريقة الاستخدام وتاريخ الصلاحية.',
      },
      {
        heading: 'تجربة تسوق راقية تليق بكِ في العراق',
        body: 'من لحظة تصفح المنتجات وحتى استلام الطلب بتغليف أنيق عند باب منزلكِ، نحرص على تجربة واضحة وسريعة بالدينار العراقي والدفع عند الاستلام.',
      },
    ],
  },
  shipping: {
    kicker: 'DELIVERY & CARE',
    title: 'الشحن والتوصيل لجميع محافظات العراق',
    intro:
      'نصل إلى جميع المحافظات العراقية بتغليف محمي يحفظ العطور ومستحضرات العناية من الحرارة والصدمات.',
    sections: [
      {
        heading: 'مدة التوصيل المتوقعة',
        body: 'داخل بغداد خلال 24 إلى 48 ساعة عمل، وللمحافظات الأخرى خلال 2 إلى 4 أيام عمل، مع تأكيد فوري للطلب عبر واتساب.',
      },
      {
        heading: 'رسوم التوصيل والدفع عند الاستلام',
        body: 'تظهر كلفة التوصيل بوضوح عند اختيار محافظتكِ في حقيبة التسوق، مع إمكانية الدفع نقداً عند الاستلام بكل أمان وراحة بال.',
      },
    ],
  },
  returns: {
    kicker: 'PEACE OF MIND',
    title: 'سياسة الاستبدال والاسترجاع',
    intro: 'ثقتكِ في كل قطعة تطلبينها من أورا أولوية دائمة لدينا.',
    sections: [
      {
        heading: 'شروط الاستبدال السريع',
        body: 'يمكنكِ طلب استبدال أي منتج خلال 3 أيام من الاستلام في حال وجود أي تلف أثناء الشحن أو خطأ في الصنف أو الدرجة، بشرط بقاء المنتج مغلقاً وبحالته الأصلية.',
      },
      {
        heading: 'طريقة تقديم الطلب',
        body: 'تواصلي معنا مباشرة عبر واتساب مع ذكر رقم الطلب (#AU-...) وسيقوم فريق خدمة العميلات بمعالجة طلبكِ بأسرع وقت ممكن.',
      },
    ],
  },
  faq: {
    kicker: 'QUESTIONS & ANSWERS',
    title: 'الأسئلة الشائعة',
    intro: 'إجابات سريعة على أكثر الأسئلة التي تصلنا من عميلات أورا.',
    sections: [
      {
        heading: 'هل أحتاج لإنشاء حساب لإتمام الطلب؟',
        body: 'لا على الإطلاق. التسوق في أورا متاح مباشرة كضيفة دون الحاجة للتسجيل أو إنشاء حساب أو كلمة مرور — فقط أدخلي بيانات التوصيل عند إتمام الطلب.',
      },
      {
        heading: 'كيف أتابع حالة طلبي بعد إرساله؟',
        body: 'يمكنكِ متابعة حالة طلبكِ مباشرة من صفحة «تتبع الطلب» بإدخال رقم الطلب المرجعي ورقم الهاتف المستخدم عند الطلب، أو عبر زر المتابعة المباشرة على واتساب.',
      },
      {
        heading: 'هل المنتجات مناسبة للبشرة الحساسة؟',
        body: 'نوضح في صفحة كل منتج نوع البشرة أو الشعر المناسب له والمكونات الأساسية، كما يمكنكِ استخدام الفلاتر المتقدمة للبحث حسب نوع بشرتكِ واحتياجكِ بدقة.',
      },
    ],
  },
  privacy: {
    kicker: 'PRIVACY & TRUST',
    title: 'الخصوصية وأمان بياناتكِ',
    intro:
      'نحترم خصوصيتكِ ونستخدم بيانات التوصيل فقط لتجهيز طلبكِ والتواصل معكِ بخصوص الشحن دون إنشاء أي حسابات عملاء.',
    sections: [
      {
        heading: 'استخدام محدود لبيانات الطلب فقط',
        body: 'تُحفظ بيانات الاسم والهاتف والعنوان ضمن سجل الطلب لأغراض التوصيل وخدمة العميلات فقط، ولا يُنشأ أي حساب عميل ولا تتم مشاركتها مع أي أطراف خارجية.',
      },
      {
        heading: 'أمان المنصة والوصول الإداري',
        body: 'تطبق المنصة معايير حماية صارمة وتنقية للمدخلات وحماية حصرية للوحة الإدارة بتشفير حديث وقفل تلقائي لمنع أي وصول غير مصرح به.',
      },
    ],
  },
};

export const InfoModal: React.FC<InfoModalProps> = ({
  pageId,
  infoPages,
  contact,
  onClose,
}) => {
  if (!pageId) return null;
  const content = infoPages?.[pageId] ?? INFO_CONTENT[pageId];
  const hasContactDetails =
    (pageId === 'about' || pageId === 'shipping') &&
    contact &&
    Boolean(contact.phone || contact.email || contact.city || contact.workingHours);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A1219]/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={content.title}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#E9DFD6] bg-[#FFFDFB] shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#E9DFD6] bg-[#FAF6F2] px-6 py-5">
          <div>
            <p className="font-editorial text-xs font-semibold tracking-[0.22em] text-[#C6A472]">
              {content.kicker}
            </p>
            <h2 className="font-heading mt-1 text-xl font-extrabold text-[#26171C]">
              {content.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#6F5B61] transition-colors hover:bg-[#F6EAEB] hover:text-[#5B1B2E]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[70vh] space-y-5 overflow-y-auto px-6 py-6">
          <p className="text-sm font-medium leading-relaxed text-[#26171C]">
            {content.intro}
          </p>

          <div className="space-y-4">
            {content.sections.map((section, idx) => (
              <div
                key={`${section.heading}-${idx}`}
                className="rounded-xl border border-[#E9DFD6] bg-[#FAF6F2]/70 p-4"
              >
                <h3 className="font-heading text-sm font-extrabold text-[#5B1B2E]">
                  {section.heading}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#6F5B61]">
                  {section.body}
                </p>
              </div>
            ))}
          </div>

          {hasContactDetails && contact && (
            <div className="rounded-xl border border-[#C6A472]/35 bg-[#F5EEE6]/60 p-4 space-y-2 text-xs text-[#26171C]">
              <p className="font-heading text-xs font-extrabold text-[#5B1B2E]">
                بيانات التواصل
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {contact.phone && (
                  <p className="flex items-center gap-2 text-[#6F5B61]">
                    <Phone className="h-3.5 w-3.5 text-[#5B1B2E]" />
                    <span dir="ltr">{contact.phone}</span>
                  </p>
                )}
                {contact.email && (
                  <p className="flex items-center gap-2 text-[#6F5B61]">
                    <Mail className="h-3.5 w-3.5 text-[#5B1B2E]" />
                    <span dir="ltr">{contact.email}</span>
                  </p>
                )}
                {contact.city && (
                  <p className="flex items-center gap-2 text-[#6F5B61]">
                    <MapPin className="h-3.5 w-3.5 text-[#5B1B2E]" />
                    <span>{contact.city}</span>
                  </p>
                )}
                {contact.workingHours && (
                  <p className="flex items-center gap-2 text-[#6F5B61]">
                    <Clock className="h-3.5 w-3.5 text-[#5B1B2E]" />
                    <span>{contact.workingHours}</span>
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="pt-2">
            <button
              type="button"
              onClick={onClose}
              className="font-label w-full rounded-xl bg-[#5B1B2E] py-3 text-sm font-bold text-[#FAF6F2] transition-colors hover:bg-[#431220]"
            >
              إغلاق
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
