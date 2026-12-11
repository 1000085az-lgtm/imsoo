import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BadgeCheck,
  BookOpen,
  CalendarCheck,
  CalendarClock,
  Camera,
  Check,
  ChevronRight,
  Clock,
  GraduationCap,
  Heart,
  Home,
  IdCard,
  Lamp,
  Laptop,
  LayoutGrid,
  Link2,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Plus,
  RefreshCw,
  Search,
  Send,
  Share2,
  ShieldCheck,
  Shirt,
  Star,
  User,
  X,
  Zap,
} from 'lucide-react';

const SUPABASE_URL = 'https://mwkliujldyiendsiybmg.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_KKDDgzFk_7HF5tWLQs_smA_DKEzlI3e';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const CURRENT_USER = '김민수';

// ============================================================================
// Types & Exact Database Schema Constants
// ============================================================================

type Category =
  | '전공서적'
  | '실습 기자재·노트북'
  | '자취용품'
  | '학과 잠바·굿즈'
  | '기타';

type CampusZone =
  | '도서관 앞'
  | '학생회관 로비'
  | '7호관 앞'
  | '종합관 앞'
  | '정문·후문';

type UrgencyBadge =
  | '오늘 거래 가능'
  | '방금 올라왔어요'
  | '지금 3명이 보는 중'
  | null;

interface Listing {
  id: string;
  title: string;
  price_krw: number;
  category: Category;
  seller_name: string;
  campus_zone: CampusZone;
  urgency_badge: UrgencyBadge;
  image_url: string | null;
  created_at: string;
}

type ScreenName =
  | 'onboarding'
  | 'home'
  | 'category'
  | 'detail'
  | 'enroll'
  | 'chat'
  | 'myinha';

interface EnrollDraft {
  title: string;
  category: Category | null;
  price_digits: string;
  is_free: boolean;
  campus_zone: CampusZone | null;
  preferred_times: string[];
  image_url_input: string;
  preview_urls: string[];
}

interface ChatContext {
  id: string;
  title: string;
  price_krw: number;
  seller_name: string;
  campus_zone: CampusZone;
  image_url: string | null;
  initial_time?: string;
}

interface ChatMessage {
  id: string;
  sender: 'seller' | 'me' | 'system';
  text: string;
  time: string;
  meta?: {
    day: string;
    slot: string;
    zone: string;
  };
}

interface ToastState {
  id: number;
  message: string;
  tone: 'default' | 'success' | 'error';
}

const ONBOARDING_HERO_IMAGE =
  '/src/assets/images/onboarding_campus_hero_1796980589808.jpg';
const CAMPUS_MAP_IMAGE =
  '/src/assets/images/campus_safe_map_1796980589781.jpg';

const CATEGORIES: Category[] = [
  '전공서적',
  '실습 기자재·노트북',
  '자취용품',
  '학과 잠바·굿즈',
  '기타',
];

const HOME_FILTER_CATEGORIES: Category[] = [
  '전공서적',
  '실습 기자재·노트북',
  '자취용품',
  '학과 잠바·굿즈',
];

const CATEGORY_META: Record<
  Category,
  {
    subtitle: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }
> = {
  전공서적: { subtitle: '열역학 · CAD · 토익 · 자격증 교재', icon: BookOpen },
  '실습 기자재·노트북': {
    subtitle: '공학용 계산기 · 노트북 · 태블릿',
    icon: Laptop,
  },
  자취용품: { subtitle: '스탠드 · 소형가전 · 생활수납', icon: Lamp },
  '학과 잠바·굿즈': { subtitle: '과잠 · 실습복 · 학과 기념품', icon: Shirt },
  기타: { subtitle: '기프티콘 · 문구 · 취미용품', icon: Package },
};

const CAMPUS_ZONES: {
  name: CampusZone;
  description: string;
  walkTime: string;
  pinLeft: string;
  pinTop: string;
}[] = [
  {
    name: '도서관 앞',
    description: '1층 출입구 벤치 · CCTV 상시 작동',
    walkTime: '도보 2분',
    pinLeft: '50%',
    pinTop: '29%',
  },
  {
    name: '학생회관 로비',
    description: '중앙 광장 앞 로비 · 비 오는 날 추천',
    walkTime: '도보 3분',
    pinLeft: '50%',
    pinTop: '49%',
  },
  {
    name: '7호관 앞',
    description: '기계·실습동 입구 쉼터',
    walkTime: '도보 4분',
    pinLeft: '26%',
    pinTop: '50%',
  },
  {
    name: '종합관 앞',
    description: '1층 안내데스크 앞 밝은 공간',
    walkTime: '도보 3분',
    pinLeft: '49%',
    pinTop: '72%',
  },
  {
    name: '정문·후문',
    description: '등하교 버스정류장 인근 만남 구역',
    walkTime: '도보 5분',
    pinLeft: '76%',
    pinTop: '77%',
  },
];

const DETAIL_FREE_SLOTS = ['11:00', '12:00', '14:00'];
const ENROLL_FREE_SLOTS = ['10:00', '11:00', '12:00', '14:00', '15:00', '16:00+'];
const CHAT_DAYS = ['월', '화', '수', '목', '금'];
const CHAT_TIME_SLOTS: { time: string; popularLabel?: string }[] = [
  { time: '11:00' },
  { time: '12:00', popularLabel: '점심 공강 곧 마감' },
  { time: '14:00' },
  { time: '15:00' },
];
const CHAT_ZONES: CampusZone[] = ['도서관 앞', '학생회관 로비', '종합관 앞'];

const QUICK_REPLIES = [
  '안녕하세요! 지금 거래 가능할까요?',
  '공강 시간에 직거래하고 싶어요',
  '도서관 앞에서 뵐 수 있을까요?',
  '네, 그 시간에 맞춰 나갈게요!',
];

const DEFAULT_CHAT_CONTEXT: ChatContext = {
  id: 'default-chat-item',
  title: '카시오 공학용 계산기 fx-570EX',
  price_krw: 18000,
  seller_name: '이서연',
  campus_zone: '도서관 앞',
  image_url: null,
  initial_time: '12:00',
};

const SELLER_BADGE_EXAMPLES: Record<
  string,
  { dept: string; gpa: string; trust: number }
> = {
  김민수: { dept: '기계과 · 23학번', gpa: '4.3', trust: 92 },
  이서연: { dept: '컴퓨터시스템과 · 23학번', gpa: '4.4', trust: 95 },
  박지훈: { dept: '전자공학과 · 24학번', gpa: '4.2', trust: 89 },
  최수빈: { dept: '항공경영학과 · 22학번', gpa: '4.5', trust: 97 },
};

const MY_BADGES = [
  {
    title: '시간 약속 마스터',
    desc: '약속 시간 100% 준수',
    icon: Clock,
  },
  {
    title: '빠른 응답왕',
    desc: '평균 5분 내 답장',
    icon: Zap,
  },
  {
    title: '캠퍼스 인증러',
    desc: '웹메일 · 학생증 완료',
    icon: ShieldCheck,
  },
];

const MY_REVIEWS = [
  {
    id: 'rev-1',
    reviewer: '박지훈',
    dept: '전자과 · 24학번',
    date: '2일 전',
    rating: '4.5',
    content:
      '도서관 앞 공강 시간에 딱 맞춰 나와 주셨어요. 책 상태도 새것처럼 깨끗해서 만족해요!',
  },
  {
    id: 'rev-2',
    reviewer: '최수빈',
    dept: '항공경영과 · 23학번',
    date: '1주 전',
    rating: '4.5',
    content:
      '답장이 정말 빠르고 친절하게 설명해 주셔서 편하게 직거래했어요. 감사합니다!',
  },
  {
    id: 'rev-3',
    reviewer: '정현우',
    dept: '기계설계과 · 22학번',
    date: '2주 전',
    rating: '4.0',
    content:
      '실습 기자재 작동 여부까지 현장에서 꼼꼼히 확인시켜 주셨어요. 믿고 거래해도 돼요.',
  },
];

const EMPTY_DRAFT: EnrollDraft = {
  title: '',
  category: null,
  price_digits: '',
  is_free: false,
  campus_zone: null,
  preferred_times: ['12:00'],
  image_url_input: '',
  preview_urls: [],
};

// ============================================================================
// Pure Formatting & Utility Helpers
// ============================================================================

function formatPrice(price_krw: number): string {
  if (!Number.isFinite(price_krw) || price_krw <= 0) {
    return '무료나눔';
  }
  return `${Math.floor(price_krw).toLocaleString('ko-KR')}원`;
}

function formatRelativeTime(created_at: string): string {
  const createdMs = new Date(created_at).getTime();
  if (Number.isNaN(createdMs)) return '방금 전';
  const diffSec = Math.max(0, Math.floor((Date.now() - createdMs) / 1000));
  if (diffSec < 60) return '방금 전';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}시간 전`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay}일 전`;
  return new Date(createdMs).toLocaleDateString('ko-KR', {
    month: 'numeric',
    day: 'numeric',
  });
}

function getCurrentClockLabel(): string {
  return new Date().toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function getBaseLikes(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) % 17;
  }
  return hash + 2;
}

function getSellerProfile(seller_name: string) {
  return (
    SELLER_BADGE_EXAMPLES[seller_name] ?? {
      dept: '기계과 · 23학번',
      gpa: '4.3',
      trust: 92,
    }
  );
}

function getFriendlySupabaseError(rawMessage?: string): string {
  if (!rawMessage) {
    return '캠퍼스 서버와 통신하지 못했어요. 잠시 후 다시 시도해 주세요.';
  }
  const lower = rawMessage.toLowerCase();
  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return '인터넷 연결을 확인한 뒤 다시 시도해 주세요.';
  }
  if (lower.includes('row-level security') || lower.includes('permission')) {
    return `권한 설정으로 요청이 제한됐어요. (${rawMessage})`;
  }
  if (lower.includes('relation') && lower.includes('does not exist')) {
    return `listings 테이블을 찾을 수 없어요. (${rawMessage})`;
  }
  return `요청을 처리하지 못했어요. (${rawMessage})`;
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function prependUniqueListing(list: Listing[], incoming: Listing): Listing[] {
  if (list.some((item) => item.id === incoming.id)) {
    return list;
  }
  return [incoming, ...list];
}

function buildInitialMessages(ctx: ChatContext): ChatMessage[] {
  return [
    {
      id: `${ctx.id}-m1`,
      sender: 'seller',
      text: `안녕하세요! '${ctx.title}' 보고 연락 주셨나요? 상태 깨끗하게 잘 보관해 두었어요.`,
      time: '오전 10:42',
    },
    {
      id: `${ctx.id}-m2`,
      sender: 'seller',
      text: `저는 오늘 ${ctx.campus_zone}에서 공강 시간에 바로 직거래 가능해요. 편한 시간 골라 주세요!`,
      time: '오전 10:43',
    },
  ];
}

// ============================================================================
// Shared UI Components
// ============================================================================

interface ListingImageProps {
  src: string | null;
  alt: string;
  category?: Category;
  className?: string;
  iconClassName?: string;
  compact?: boolean;
}

function ListingImage({
  src,
  alt,
  category = '기타',
  className = '',
  iconClassName = 'w-7 h-7',
  compact = false,
}: ListingImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const IconComponent = CATEGORY_META[category]?.icon ?? Package;

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EEF0F6] text-[#9CA3AF] select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <IconComponent className={iconClassName} />
        {!compact && (
          <span className="mt-1.5 text-[11px] font-medium text-[#8B93A1]">
            {category}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`object-cover bg-[#EEF0F6] ${className}`}
    />
  );
}

interface BottomTabBarProps {
  activeScreen: ScreenName;
  onNavigate: (screen: ScreenName) => void;
  hasUnreadChat: boolean;
}

function BottomTabBar({
  activeScreen,
  onNavigate,
  hasUnreadChat,
}: BottomTabBarProps) {
  const tabClass = (active: boolean) =>
    `flex flex-col items-center justify-center min-h-[48px] text-[11px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] rounded-xl ${
      active ? 'text-[#4F46E5] font-semibold' : 'text-[#6B7280] hover:text-[#1F2937]'
    }`;

  return (
    <nav
      aria-label="하단 내비게이션"
      className="shrink-0 z-30 h-[66px] bg-white/95 backdrop-blur-md border-t border-slate-200/80 grid grid-cols-5 items-center px-1.5 pb-[env(safe-area-inset-bottom)]"
    >
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className={tabClass(activeScreen === 'home')}
        aria-current={activeScreen === 'home' ? 'page' : undefined}
      >
        <Home
          className="w-[21px] h-[21px] mb-1"
          strokeWidth={activeScreen === 'home' ? 2.4 : 1.9}
        />
        <span className="whitespace-nowrap">홈</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigate('category')}
        className={tabClass(activeScreen === 'category')}
        aria-current={activeScreen === 'category' ? 'page' : undefined}
      >
        <LayoutGrid
          className="w-[21px] h-[21px] mb-1"
          strokeWidth={activeScreen === 'category' ? 2.4 : 1.9}
        />
        <span className="whitespace-nowrap">카테고리</span>
      </button>

      <div className="flex flex-col items-center justify-center">
        <button
          type="button"
          onClick={() => onNavigate('enroll')}
          aria-label="중고 물품 등록하기"
          className="w-[46px] h-[46px] -mt-3.5 rounded-full bg-[#4F46E5] hover:bg-[#4338CA] active:scale-95 text-white flex items-center justify-center shadow-[0_6px_16px_rgba(79,70,229,0.38)] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#4F46E5]"
        >
          <Plus className="w-6 h-6" strokeWidth={2.5} />
        </button>
        <span className="text-[10.5px] font-medium text-[#4F46E5] mt-0.5 whitespace-nowrap">
          등록
        </span>
      </div>

      <button
        type="button"
        onClick={() => onNavigate('chat')}
        className={`${tabClass(activeScreen === 'chat')} relative`}
        aria-current={activeScreen === 'chat' ? 'page' : undefined}
      >
        <span className="relative">
          <MessageCircle
            className="w-[21px] h-[21px] mb-1"
            strokeWidth={activeScreen === 'chat' ? 2.4 : 1.9}
          />
          {hasUnreadChat && activeScreen !== 'chat' && (
            <span
              className="absolute -top-0.5 -right-1 min-w-[14px] h-[14px] px-1 rounded-full bg-[#FF5A36] text-white text-[9px] font-bold flex items-center justify-center tabular-nums"
              aria-label="새 메시지 1건"
            >
              1
            </span>
          )}
        </span>
        <span className="whitespace-nowrap">채팅</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigate('myinha')}
        className={tabClass(activeScreen === 'myinha')}
        aria-current={activeScreen === 'myinha' ? 'page' : undefined}
      >
        <User
          className="w-[21px] h-[21px] mb-1"
          strokeWidth={activeScreen === 'myinha' ? 2.4 : 1.9}
        />
        <span className="whitespace-nowrap">내 정보</span>
      </button>
    </nav>
  );
}

function ToastBanner({ toast }: { toast: ToastState | null }) {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.97 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          role="status"
          aria-live="polite"
          className={`absolute left-4 right-4 bottom-[86px] z-50 px-4 py-3 rounded-2xl text-[13.5px] font-medium shadow-[0_12px_28px_rgba(15,23,42,0.22)] flex items-center gap-2.5 ${
            toast.tone === 'error'
              ? 'bg-[#DC2626] text-white'
              : 'bg-[#1F2937] text-white'
          }`}
        >
          {toast.tone === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <Check className="w-4 h-4 shrink-0 text-[#818CF8]" strokeWidth={2.6} />
          )}
          <span className="leading-snug">{toast.message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ============================================================================
// 1. OnboardingScreen
// ============================================================================

interface OnboardingScreenProps {
  onComplete: (method: 'mail' | 'idcard' | 'quick') => void;
}

function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [authTab, setAuthTab] = useState<'mail' | 'idcard'>('mail');
  const [mailId, setMailId] = useState('');
  const [idCardFileName, setIdCardFileName] = useState<string | null>(null);
  const [idCardPreview, setIdCardPreview] = useState<string | null>(null);
  const [heroError, setHeroError] = useState(false);

  const handleIdCardChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIdCardFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setIdCardPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col h-full bg-[#F8F9FC]">
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-6 pb-6">
        {/* Brand Row */}
        <header className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(79,70,229,0.28)]">
              <GraduationCap className="w-5 h-5" strokeWidth={2.2} />
            </div>
            <div className="leading-tight">
              <p className="text-[16px] font-bold tracking-tight text-[#1F2937]">
                인하공전 마켓
              </p>
              <p className="text-[11px] font-medium text-[#6B7280]">
                InhaTC Market
              </p>
            </div>
          </div>
          <span className="text-[12px] font-medium text-[#4F46E5]">
            재학생 전용
          </span>
        </header>

        {/* Hero Image */}
        <div className="relative rounded-2xl overflow-hidden bg-[#E5E9F2] aspect-[4/3] shadow-[0_6px_20px_rgba(15,23,42,0.08)] mb-5">
          {!heroError ? (
            <img
              src={ONBOARDING_HERO_IMAGE}
              alt="인하공전 캠퍼스 벤치 위의 전공서적, 노트북, 학과 잠바"
              referrerPolicy="no-referrer"
              onError={() => setHeroError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#EEF2FF] to-[#FFF1ED] text-[#4F46E5]">
              <GraduationCap className="w-12 h-12 mb-2" />
              <span className="text-[13px] font-semibold">인하공전 캠퍼스 직거래</span>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/65 via-slate-950/20 to-transparent flex items-end p-4">
            <p className="text-[12.5px] font-medium text-white/95">
              도서관 앞 · 학생회관 로비 · 7호관 앞 안전 직거래
            </p>
          </div>
        </div>

        {/* Copy */}
        <section className="mb-5">
          <h1 className="text-[26px] font-bold tracking-tight text-[#1F2937] leading-[1.28] text-balance">
            공강 한 칸,
            <br />
            <span className="text-[#4F46E5]">거래 한 건</span>
          </h1>
          <p className="mt-2 text-[14px] text-[#6B7280] leading-[1.55]">
            전공서적부터 실습 기자재, 과잠까지. 인하공업전문대학 재학생끼리
            캠퍼스 안에서 5분 만에 만나 거래해요.
          </p>
        </section>

        {/* Auth Card */}
        <section className="bg-white rounded-2xl p-4 shadow-[0_2px_14px_rgba(15,23,42,0.06)] mb-5">
          <div
            role="tablist"
            aria-label="재학생 인증 방식 선택"
            className="grid grid-cols-2 gap-1 p-1 bg-[#F3F4F8] rounded-xl mb-4"
          >
            <button
              type="button"
              role="tab"
              aria-selected={authTab === 'mail'}
              onClick={() => setAuthTab('mail')}
              className={`min-h-[38px] rounded-lg text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-all duration-150 whitespace-nowrap ${
                authTab === 'mail'
                  ? 'bg-white text-[#4F46E5] shadow-xs'
                  : 'text-[#6B7280] hover:text-[#1F2937]'
              }`}
            >
              <Mail className="w-4 h-4" />
              웹메일 인증
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={authTab === 'idcard'}
              onClick={() => setAuthTab('idcard')}
              className={`min-h-[38px] rounded-lg text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-all duration-150 whitespace-nowrap ${
                authTab === 'idcard'
                  ? 'bg-white text-[#4F46E5] shadow-xs'
                  : 'text-[#6B7280] hover:text-[#1F2937]'
              }`}
            >
              <IdCard className="w-4 h-4" />
              모바일 학생증
            </button>
          </div>

          {authTab === 'mail' ? (
            <div>
              <label
                htmlFor="campus-mail-input"
                className="block text-[12.5px] font-semibold text-[#1F2937] mb-1.5"
              >
                학교 웹메일 주소
              </label>
              <div className="flex items-center rounded-xl border border-slate-200 bg-[#F8F9FC] focus-within:border-[#4F46E5] focus-within:bg-white transition-colors px-3.5 h-[46px]">
                <input
                  id="campus-mail-input"
                  type="text"
                  value={mailId}
                  onChange={(e) => setMailId(e.target.value)}
                  placeholder="학번 또는 아이디"
                  className="flex-1 min-w-0 bg-transparent text-[14px] text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none"
                />
                <span className="text-[13.5px] font-semibold text-[#4F46E5] shrink-0 pl-2">
                  @itc.ac.kr
                </span>
              </div>
              <button
                type="button"
                onClick={() => onComplete('mail')}
                className="mt-3 w-full h-[44px] rounded-xl bg-[#EEF2FF] hover:bg-[#E0E7FF] active:scale-[0.99] text-[#4F46E5] font-semibold text-[13.5px] transition-all duration-150"
              >
                인증 메일 보내기
              </button>
            </div>
          ) : (
            <div>
              <label className="block text-[12.5px] font-semibold text-[#1F2937] mb-1.5">
                모바일 학생증 캡처 올리기
              </label>
              <label className="flex flex-col items-center justify-center min-h-[104px] rounded-xl border border-dashed border-indigo-200 bg-[#F8F9FC] hover:bg-[#EEF2FF]/50 cursor-pointer transition-colors p-3 text-center">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleIdCardChange}
                  className="sr-only"
                />
                {idCardPreview ? (
                  <div className="flex items-center gap-3 w-full text-left">
                    <img
                      src={idCardPreview}
                      alt="업로드한 모바일 학생증 미리보기"
                      className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-200"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold text-[#1F2937] truncate">
                        {idCardFileName}
                      </p>
                      <p className="text-[12px] text-[#4F46E5] mt-0.5">
                        인식 준비가 완료됐어요
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <Camera className="w-6 h-6 text-[#4F46E5] mb-1.5" />
                    <p className="text-[13px] font-medium text-[#1F2937]">
                      학생증 이미지를 선택해 주세요
                    </p>
                    <p className="text-[11.5px] text-[#6B7280] mt-0.5">
                      학과 · 학번 · 이름이 보이게 올려 주세요
                    </p>
                  </>
                )}
              </label>
              <button
                type="button"
                onClick={() => onComplete('idcard')}
                className="mt-3 w-full h-[44px] rounded-xl bg-[#EEF2FF] hover:bg-[#E0E7FF] active:scale-[0.99] text-[#4F46E5] font-semibold text-[13.5px] transition-all duration-150"
              >
                학생증으로 바로 인증하기
              </button>
            </div>
          )}
        </section>

        {/* Subtle Trust Points */}
        <ul className="divide-y divide-slate-200/70 text-[12.5px] text-[#6B7280] px-1">
          <li className="py-2.5 flex items-center justify-between">
            <span>재학생 신원 확인</span>
            <span className="font-medium text-[#1F2937]">
              @itc.ac.kr 웹메일 · 학생증
            </span>
          </li>
          <li className="py-2.5 flex items-center justify-between">
            <span>안심 만남 장소</span>
            <span className="font-medium text-[#1F2937]">교내 5개 안전거래 구역</span>
          </li>
          <li className="py-2.5 flex items-center justify-between">
            <span>간편 약속 잡기</span>
            <span className="font-medium text-[#1F2937]">공강 시간표 기반 예약</span>
          </li>
        </ul>
      </div>

      {/* Fixed Bottom CTA Bar */}
      <div className="shrink-0 px-5 pt-3 pb-5 bg-white border-t border-slate-200/70">
        <button
          type="button"
          onClick={() => onComplete('quick')}
          className="w-full h-[52px] rounded-2xl bg-[#FF5A36] hover:bg-[#E84926] active:scale-[0.99] text-white font-semibold text-[15px] shadow-[0_8px_20px_rgba(255,90,54,0.28)] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF5A36]"
        >
          3분 만에 인증하고 시작하기
        </button>
        <p className="mt-2.5 text-center text-[11.5px] text-[#6B7280]">
          인증 완료 후 <span className="font-medium text-[#1F2937]">{CURRENT_USER}</span>
          (기계과 · 23학번) 계정으로 입장해요
        </p>
      </div>
    </div>
  );
}

// ============================================================================
// 2. HomeScreen
// ============================================================================

interface HomeScreenProps {
  listings: Listing[];
  urgentListings: Listing[];
  loading: boolean;
  errorMessage: string | null;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: Category | null;
  onToggleCategory: (category: Category) => void;
  selectedZoneFilter: CampusZone | null;
  onClearZoneFilter: () => void;
  onlyMine: boolean;
  onClearOnlyMine: () => void;
  onResetAllFilters: () => void;
  onRetry: () => void;
  onSelectListing: (id: string) => void;
  onOpenEnroll: () => void;
  likedIds: Set<string>;
  onToggleLike: (id: string) => void;
  localPreviewMap: Record<string, string>;
}

function HomeScreen({
  listings,
  urgentListings,
  loading,
  errorMessage,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onToggleCategory,
  selectedZoneFilter,
  onClearZoneFilter,
  onlyMine,
  onClearOnlyMine,
  onResetAllFilters,
  onRetry,
  onSelectListing,
  onOpenEnroll,
  likedIds,
  onToggleLike,
  localPreviewMap,
}: HomeScreenProps) {
  const hasActiveFilter = Boolean(
    searchQuery.trim() || selectedCategory || selectedZoneFilter || onlyMine
  );

  const visibleChips: Category[] =
    selectedCategory === '기타'
      ? [...HOME_FILTER_CATEGORIES, '기타']
      : HOME_FILTER_CATEGORIES;

  const firstBatch = listings.slice(0, 4);
  const remainingBatch = listings.slice(4);

  const getBadgeStyle = (badge: UrgencyBadge) => {
    if (badge === '오늘 거래 가능') {
      return 'bg-[#FF5A36] text-white';
    }
    if (badge === '방금 올라왔어요') {
      return 'bg-[#4F46E5] text-white';
    }
    if (badge === '지금 3명이 보는 중') {
      return 'bg-[#1F2937]/90 text-white';
    }
    return '';
  };

  const renderGridCard = (item: Listing) => {
    const isLiked = likedIds.has(item.id);
    const likeCount = getBaseLikes(item.id) + (isLiked ? 1 : 0);
    const resolvedImage = item.image_url || localPreviewMap[item.id] || null;
    const isFree = item.price_krw <= 0;

    return (
      <article
        key={item.id}
        className="group bg-white rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(15,23,42,0.05)] flex flex-col transition-transform duration-150 active:scale-[0.985]"
      >
        <div className="relative aspect-square overflow-hidden bg-[#EEF0F6]">
          <button
            type="button"
            onClick={() => onSelectListing(item.id)}
            className="block w-full h-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4F46E5]"
            aria-label={`${item.title} 상세 보기`}
          >
            <ListingImage
              src={resolvedImage}
              alt={item.title}
              category={item.category}
              className="w-full h-full group-hover:scale-[1.03] transition-transform duration-200"
            />
          </button>

          {item.urgency_badge && (
            <span
              className={`pointer-events-none absolute top-2 left-2 px-2 py-0.5 rounded-lg text-[10.5px] font-semibold tracking-tight shadow-xs ${getBadgeStyle(
                item.urgency_badge
              )}`}
            >
              {item.urgency_badge}
            </span>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleLike(item.id);
            }}
            aria-label={isLiked ? '관심 해제' : '관심 등록'}
            aria-pressed={isLiked}
            className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center shadow-xs hover:bg-white transition-colors"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isLiked ? 'fill-[#FF5A36] text-[#FF5A36]' : 'text-[#6B7280]'
              }`}
            />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onSelectListing(item.id)}
          className="flex-1 p-3 flex flex-col text-left focus-visible:outline-none"
        >
          <h3 className="text-[13.5px] font-medium text-[#1F2937] leading-[1.35] line-clamp-2 min-h-[36px]">
            {item.title}
          </h3>

          <p
            className={`mt-1 text-[15px] font-bold tabular-nums tracking-tight ${
              isFree ? 'text-[#4F46E5]' : 'text-[#1F2937]'
            }`}
          >
            {formatPrice(item.price_krw)}
          </p>

          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between gap-1 text-[11px] text-[#6B7280]">
            <span className="inline-flex items-center gap-0.5 min-w-0 truncate">
              <BadgeCheck className="w-3.5 h-3.5 text-[#4F46E5] shrink-0" />
              <span className="truncate font-medium text-[#374151]">
                {item.seller_name}
              </span>
            </span>
            <span className="inline-flex items-center gap-0.5 shrink-0 tabular-nums">
              <Heart
                className={`w-3 h-3 ${
                  isLiked ? 'fill-[#FF5A36] text-[#FF5A36]' : 'text-[#9CA3AF]'
                }`}
              />
              {likeCount}
            </span>
          </div>

          <p className="mt-1 text-[11px] text-[#6B7280] truncate">
            {item.campus_zone} ·{' '}
            {item.urgency_badge
              ? item.urgency_badge
              : formatRelativeTime(item.created_at)}
          </p>
        </button>
      </article>
    );
  };

  return (
    <div className="relative flex flex-col h-full bg-[#F8F9FC]">
      {/* Sticky Top Header */}
      <header className="shrink-0 z-20 bg-[#F8F9FC]/95 backdrop-blur-md px-4 pt-3.5 pb-2.5 border-b border-slate-200/60">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[18px] font-bold tracking-tight text-[#1F2937] whitespace-nowrap">
              인하공전 마켓
            </span>
            <span className="text-[12px] font-medium text-[#6B7280] whitespace-nowrap">
              · 용현캠퍼스
            </span>
          </div>
          <button
            type="button"
            onClick={onRetry}
            aria-label="매물 새로고침"
            className="w-9 h-9 -mr-1.5 rounded-xl flex items-center justify-center text-[#6B7280] hover:text-[#4F46E5] hover:bg-white transition-colors"
          >
            <RefreshCw className={`w-[18px] h-[18px] ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Search Input */}
        <div className="relative flex items-center h-[44px] bg-white rounded-2xl px-3.5 shadow-[0_2px_8px_rgba(15,23,42,0.04)] focus-within:ring-2 focus-within:ring-[#4F46E5]/30 transition-shadow">
          <Search className="w-[17px] h-[17px] text-[#6B7280] shrink-0 mr-2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="전공서적, 계산기, 과잠 검색"
            aria-label="매물 제목 검색"
            className="flex-1 min-w-0 bg-transparent text-[14px] text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="검색어 지우기"
              className="w-7 h-7 -mr-1 rounded-full flex items-center justify-center text-[#6B7280] hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-2.5 pb-0.5 -mx-4 px-4">
          {visibleChips.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onToggleCategory(category)}
                aria-pressed={active}
                className={`h-[34px] px-3.5 rounded-full text-[12.5px] font-semibold whitespace-nowrap shrink-0 transition-all duration-150 ${
                  active
                    ? 'bg-[#4F46E5] text-white shadow-[0_2px_8px_rgba(79,70,229,0.28)]'
                    : 'bg-white text-[#4B5563] hover:text-[#1F2937] shadow-[0_1px_4px_rgba(15,23,42,0.05)]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Active Secondary Filter Strip */}
        {(selectedZoneFilter || onlyMine) && (
          <div className="flex items-center gap-2 pt-2">
            {selectedZoneFilter && (
              <button
                type="button"
                onClick={onClearZoneFilter}
                className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg bg-[#EEF2FF] text-[#4F46E5] text-[12px] font-semibold"
              >
                <MapPin className="w-3.5 h-3.5" />
                {selectedZoneFilter}
                <X className="w-3.5 h-3.5 ml-0.5" />
              </button>
            )}
            {onlyMine && (
              <button
                type="button"
                onClick={onClearOnlyMine}
                className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg bg-[#EEF2FF] text-[#4F46E5] text-[12px] font-semibold"
              >
                {CURRENT_USER} 판매중
                <X className="w-3.5 h-3.5 ml-0.5" />
              </button>
            )}
          </div>
        )}
      </header>

      {/* Scrollable Feed Body */}
      <main className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-24">
        {/* Urgent Horizontal Shelf */}
        {!hasActiveFilter && (loading || urgentListings.length > 0) && (
          <section className="mb-6" aria-labelledby="urgent-heading">
            <div className="flex items-baseline justify-between mb-3">
              <h2
                id="urgent-heading"
                className="text-[16px] font-bold tracking-tight text-[#1F2937]"
              >
                오늘 마감 임박
              </h2>
              {!loading && (
                <span className="text-[12px] font-semibold text-[#FF5A36] tabular-nums">
                  {urgentListings.length}건
                </span>
              )}
            </div>

            {loading ? (
              <div className="flex gap-3 overflow-hidden -mx-4 px-4">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="w-[156px] shrink-0 rounded-2xl bg-white overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.04)] animate-pulse"
                  >
                    <div className="h-[116px] bg-slate-200/80" />
                    <div className="p-2.5 space-y-2">
                      <div className="h-3.5 bg-slate-200/80 rounded w-4/5" />
                      <div className="h-4 bg-slate-200/80 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex gap-3 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1 snap-x">
                {urgentListings.map((item) => {
                  const resolvedImage =
                    item.image_url || localPreviewMap[item.id] || null;
                  const isFree = item.price_krw <= 0;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectListing(item.id)}
                      className="w-[158px] shrink-0 snap-start rounded-2xl bg-white overflow-hidden shadow-[0_2px_12px_rgba(15,23,42,0.06)] text-left transition-transform duration-150 active:scale-[0.98]"
                    >
                      <div className="relative h-[116px] bg-[#EEF0F6]">
                        <ListingImage
                          src={resolvedImage}
                          alt={item.title}
                          category={item.category}
                          className="w-full h-full"
                          iconClassName="w-6 h-6"
                        />
                        {item.urgency_badge && (
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-[#FF5A36] text-white text-[10.5px] font-semibold shadow-xs">
                            {item.urgency_badge}
                          </span>
                        )}
                      </div>
                      <div className="p-2.5">
                        <p className="text-[13px] font-medium text-[#1F2937] truncate">
                          {item.title}
                        </p>
                        <p
                          className={`mt-0.5 text-[14.5px] font-bold tabular-nums ${
                            isFree ? 'text-[#4F46E5]' : 'text-[#1F2937]'
                          }`}
                        >
                          {formatPrice(item.price_krw)}
                        </p>
                        <p className="mt-1 text-[11px] text-[#6B7280] truncate">
                          {item.campus_zone}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Main 2-Column Campus Feed */}
        <section aria-labelledby="feed-heading">
          <div className="flex items-baseline justify-between mb-3">
            <h2
              id="feed-heading"
              className="text-[16px] font-bold tracking-tight text-[#1F2937]"
            >
              {onlyMine
                ? `${CURRENT_USER}님이 판매 중인 매물`
                : selectedCategory
                  ? `${selectedCategory} 매물`
                  : '방금 올라온 캠퍼스 매물'}
            </h2>
            {!loading && !errorMessage && (
              <span className="text-[12px] font-medium text-[#6B7280] tabular-nums">
                총 {listings.length}개
              </span>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-3">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.04)] animate-pulse"
                >
                  <div className="aspect-square bg-slate-200/80" />
                  <div className="p-3 space-y-2">
                    <div className="h-3.5 bg-slate-200/80 rounded w-11/12" />
                    <div className="h-3.5 bg-slate-200/80 rounded w-2/3" />
                    <div className="h-4 bg-slate-200/80 rounded w-1/2 mt-1" />
                    <div className="h-3 bg-slate-100 rounded w-full mt-2" />
                  </div>
                </div>
              ))}
            </div>
          ) : errorMessage ? (
            <div className="bg-white rounded-2xl p-6 text-center shadow-[0_2px_12px_rgba(15,23,42,0.05)]">
              <div className="w-11 h-11 rounded-2xl bg-[#FFF1ED] text-[#FF5A36] flex items-center justify-center mx-auto mb-3">
                <AlertCircle className="w-5 h-5" />
              </div>
              <p className="text-[14.5px] font-semibold text-[#1F2937]">
                매물을 불러오지 못했어요
              </p>
              <p className="mt-1 text-[12.5px] text-[#6B7280] leading-relaxed">
                {errorMessage}
              </p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-4 h-[40px] px-5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-semibold transition-colors"
              >
                다시 시도하기
              </button>
            </div>
          ) : listings.length === 0 ? (
            <div className="bg-white rounded-2xl px-6 py-10 text-center shadow-[0_2px_12px_rgba(15,23,42,0.05)]">
              <div className="w-12 h-12 rounded-2xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center mx-auto mb-3">
                <Package className="w-6 h-6" />
              </div>
              <p className="text-[14.5px] font-semibold text-[#1F2937] leading-snug">
                아직 올라온 매물이 없어요.
                <br />첫 매물을 올려 보세요!
              </p>
              <div className="mt-4 flex items-center justify-center gap-2">
                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={onResetAllFilters}
                    className="h-[40px] px-4 rounded-xl bg-[#F3F4F8] hover:bg-slate-200/80 text-[#1F2937] text-[13px] font-semibold transition-colors"
                  >
                    전체 보기
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenEnroll}
                  className="h-[40px] px-4 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-semibold transition-colors"
                >
                  나도 올려 보기
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                {firstBatch.map(renderGridCard)}
              </div>

              {/* Mid-Feed Campus Tip Banner Card */}
              <div className="my-4 bg-white rounded-2xl p-4 shadow-[0_2px_12px_rgba(15,23,42,0.05)] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[13.5px] font-bold text-[#1F2937] leading-snug">
                    많은 학생이 방학 전에 안 쓰는 물건을 정리해요
                  </p>
                  <p className="mt-1 text-[12px] text-[#6B7280]">
                    공강 30초 만에 필요한 학우에게 넘겨 보세요.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenEnroll}
                    className="mt-3 h-[36px] px-4 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] active:scale-[0.98] text-white text-[12.5px] font-semibold transition-all whitespace-nowrap"
                  >
                    나도 올려 보기
                  </button>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
                  <BookOpen className="w-6 h-6" strokeWidth={1.9} />
                </div>
              </div>

              {remainingBatch.length > 0 && (
                <div className="grid grid-cols-2 gap-3">
                  {remainingBatch.map(renderGridCard)}
                </div>
              )}
            </>
          )}
        </section>
      </main>

      {/* Floating Upload CTA */}
      <button
        type="button"
        onClick={onOpenEnroll}
        className="absolute right-4 bottom-4 z-20 h-[44px] px-4 rounded-full bg-[#FF5A36] hover:bg-[#E84926] active:scale-95 text-white text-[13.5px] font-bold shadow-[0_8px_20px_rgba(255,90,54,0.38)] flex items-center gap-1.5 transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#FF5A36]"
      >
        <Plus className="w-4 h-4" strokeWidth={2.7} />
        올리기
      </button>
    </div>
  );
}

// ============================================================================
// Category Directory Screen (Connected to Bottom Tab 2)
// ============================================================================

interface CategoryScreenProps {
  allListings: Listing[];
  onPickCategory: (category: Category) => void;
  onPickZone: (zone: CampusZone) => void;
}

function CategoryScreen({
  allListings,
  onPickCategory,
  onPickZone,
}: CategoryScreenProps) {
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of allListings) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  }, [allListings]);

  const zoneCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of allListings) {
      counts[item.campus_zone] = (counts[item.campus_zone] ?? 0) + 1;
    }
    return counts;
  }, [allListings]);

  return (
    <div className="flex flex-col h-full bg-[#F8F9FC]">
      <header className="shrink-0 h-[56px] px-4 flex items-center bg-white border-b border-slate-200/70">
        <h1 className="text-[17px] font-bold tracking-tight text-[#1F2937]">
          카테고리
        </h1>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 space-y-5">
        <section>
          <h2 className="text-[13px] font-semibold text-[#6B7280] px-1 mb-2.5">
            품목별 찾기
          </h2>
          <div className="bg-white rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(15,23,42,0.05)] divide-y divide-slate-100">
            {CATEGORIES.map((category) => {
              const IconComp = CATEGORY_META[category].icon;
              const count = categoryCounts[category] ?? 0;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onPickCategory(category)}
                  className="w-full min-h-[64px] px-4 py-3 flex items-center gap-3.5 text-left hover:bg-[#F8F9FC] active:bg-slate-100/70 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
                    <IconComp className="w-5 h-5" strokeWidth={1.9} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[14.5px] font-semibold text-[#1F2937]">
                      {category}
                    </p>
                    <p className="text-[12px] text-[#6B7280] truncate">
                      {CATEGORY_META[category].subtitle}
                    </p>
                  </div>
                  <span className="text-[12.5px] font-semibold text-[#4F46E5] tabular-nums">
                    {count}
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#9CA3AF] shrink-0" />
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <h2 className="text-[13px] font-semibold text-[#6B7280] px-1 mb-2.5">
            안전거래 구역별 찾기
          </h2>
          <div className="bg-white rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(15,23,42,0.05)] divide-y divide-slate-100">
            {CAMPUS_ZONES.map((zone) => {
              const count = zoneCounts[zone.name] ?? 0;
              return (
                <button
                  key={zone.name}
                  type="button"
                  onClick={() => onPickZone(zone.name)}
                  className="w-full min-h-[56px] px-4 py-3 flex items-center gap-3 text-left hover:bg-[#F8F9FC] active:bg-slate-100/70 transition-colors"
                >
                  <MapPin className="w-[18px] h-[18px] text-[#4F46E5] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-semibold text-[#1F2937]">
                      {zone.name}
                    </p>
                    <p className="text-[11.5px] text-[#6B7280] truncate">
                      {zone.description}
                    </p>
                  </div>
                  <span className="text-[12.5px] font-medium text-[#6B7280] tabular-nums">
                    {count}건
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#9CA3AF] shrink-0" />
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}

// ============================================================================
// 3. DetailScreen
// ============================================================================

interface DetailScreenProps {
  listingId: string;
  onBack: () => void;
  onStartChat: (context: ChatContext) => void;
  isLiked: boolean;
  onToggleLike: (id: string) => void;
  onShowToast: (message: string, tone?: 'default' | 'success' | 'error') => void;
  localPreviewMap: Record<string, string>;
}

function DetailScreen({
  listingId,
  onBack,
  onStartChat,
  isLiked,
  onToggleLike,
  onShowToast,
  localPreviewMap,
}: DetailScreenProps) {
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedZone, setSelectedZone] = useState<CampusZone>('도서관 앞');
  const [selectedTime, setSelectedTime] = useState<string>('12:00');
  const [reservedSummary, setReservedSummary] = useState<string | null>(null);
  const [mapFailed, setMapFailed] = useState(false);

  const fetchDetail = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const { data, error } = await supabase
        .from('listings')
        .select('*')
        .eq('id', listingId)
        .single();

      if (error) {
        setErrorMessage(getFriendlySupabaseError(error.message));
        return;
      }

      const row = data as Listing;
      setListing(row);
      setSelectedZone(row.campus_zone);
    } catch (err) {
      const msg = err instanceof Error ? err.message : undefined;
      setErrorMessage(getFriendlySupabaseError(msg));
    } finally {
      setLoading(false);
    }
  }, [listingId]);

  useEffect(() => {
    setReservedSummary(null);
    void fetchDetail();
  }, [fetchDetail]);

  const handleReserve = () => {
    setReservedSummary(`오늘 ${selectedTime} · ${selectedZone}`);
    onShowToast('예약이 완료됐어요! 선택한 구역과 시간에 만나요', 'success');
  };

  const handleShare = async () => {
    if (!listing) return;
    const summary = `[인하공전 마켓] ${listing.title} (${formatPrice(
      listing.price_krw
    )}) - ${listing.campus_zone}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summary);
      }
      onShowToast('상품 정보를 복사했어요');
    } catch {
      onShowToast('상품 정보를 복사했어요');
    }
  };

  const sellerProfile = getSellerProfile(listing?.seller_name ?? CURRENT_USER);
  const resolvedImage = listing
    ? listing.image_url || localPreviewMap[listing.id] || null
    : null;

  return (
    <div className="flex flex-col h-full bg-[#F8F9FC]">
      {/* Sticky Top App Bar */}
      <header className="shrink-0 h-[54px] px-2.5 flex items-center justify-between bg-white/95 backdrop-blur-md border-b border-slate-200/70 z-20">
        <button
          type="button"
          onClick={onBack}
          aria-label="뒤로 가기"
          className="w-11 h-11 rounded-xl flex items-center justify-center text-[#1F2937] hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-[15.5px] font-bold text-[#1F2937] truncate px-2">
          상품 상세
        </h1>
        <button
          type="button"
          onClick={handleShare}
          disabled={!listing}
          aria-label="공유하기"
          className="w-11 h-11 rounded-xl flex items-center justify-center text-[#1F2937] hover:bg-slate-100 transition-colors disabled:opacity-40"
        >
          <Share2 className="w-[18px] h-[18px]" />
        </button>
      </header>

      {/* Scrollable Content */}
      <main className="flex-1 overflow-y-auto no-scrollbar pb-6">
        {loading ? (
          <div className="animate-pulse">
            <div className="aspect-[4/3] bg-slate-200/80" />
            <div className="p-4 space-y-4">
              <div className="bg-white rounded-2xl p-4 space-y-2.5">
                <div className="h-3 bg-slate-200 rounded w-1/3" />
                <div className="h-6 bg-slate-200 rounded w-4/5" />
                <div className="h-8 bg-slate-200 rounded w-2/5" />
              </div>
              <div className="bg-white rounded-2xl p-4 h-20" />
              <div className="bg-white rounded-2xl p-4 h-64" />
            </div>
          </div>
        ) : errorMessage || !listing ? (
          <div className="p-4 pt-10">
            <div className="bg-white rounded-2xl p-6 text-center shadow-[0_2px_12px_rgba(15,23,42,0.05)]">
              <div className="w-11 h-11 rounded-2xl bg-[#FFF1ED] text-[#FF5A36] flex items-center justify-center mx-auto mb-3">
                <AlertCircle className="w-5 h-5" />
              </div>
              <p className="text-[15px] font-semibold text-[#1F2937]">
                상품 정보를 불러오지 못했어요
              </p>
              <p className="mt-1 text-[12.5px] text-[#6B7280]">
                {errorMessage ?? '삭제되었거나 존재하지 않는 매물이에요.'}
              </p>
              <div className="mt-4 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={onBack}
                  className="h-[40px] px-4 rounded-xl bg-[#F3F4F8] text-[#1F2937] text-[13px] font-semibold"
                >
                  목록으로
                </button>
                <button
                  type="button"
                  onClick={fetchDetail}
                  className="h-[40px] px-4 rounded-xl bg-[#4F46E5] text-white text-[13px] font-semibold"
                >
                  다시 시도하기
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Hero Product Image */}
            <div className="relative aspect-[4/3] w-full bg-[#EEF0F6]">
              <ListingImage
                src={resolvedImage}
                alt={listing.title}
                category={listing.category}
                className="w-full h-full"
                iconClassName="w-11 h-11"
              />
              {listing.urgency_badge && (
                <span
                  className={`absolute top-3 left-4 px-2.5 py-1 rounded-xl text-[12px] font-semibold shadow-sm ${
                    listing.urgency_badge === '오늘 거래 가능'
                      ? 'bg-[#FF5A36] text-white'
                      : listing.urgency_badge === '방금 올라왔어요'
                        ? 'bg-[#4F46E5] text-white'
                        : 'bg-[#1F2937]/90 text-white'
                  }`}
                >
                  {listing.urgency_badge}
                </span>
              )}
            </div>

            <div className="px-4 pt-4 space-y-3.5">
              {/* Primary Title & Price Card */}
              <section className="bg-white rounded-2xl p-4 shadow-[0_2px_12px_rgba(15,23,42,0.05)]">
                <p className="text-[12.5px] font-medium text-[#6B7280]">
                  {listing.category} · {listing.campus_zone} ·{' '}
                  {formatRelativeTime(listing.created_at)}
                </p>
                <h2 className="mt-1.5 text-[20px] font-bold text-[#1F2937] leading-[1.35] tracking-tight">
                  {listing.title}
                </h2>
                <p
                  className={`mt-2 text-[26px] font-bold tabular-nums tracking-tight ${
                    listing.price_krw <= 0 ? 'text-[#4F46E5]' : 'text-[#1F2937]'
                  }`}
                >
                  {formatPrice(listing.price_krw)}
                </p>
                <p className="mt-3 pt-3 border-t border-slate-100 text-[13px] text-[#4B5563] leading-relaxed">
                  재학생 인증 판매자가 올린 매물이에요. 아래에서 원하는 교내
                  안전거래 구역과 오늘 공강 시간을 골라 바로 예약해 보세요.
                </p>
              </section>

              {/* Seller Verification & Trust Card */}
              <section className="bg-white rounded-2xl p-4 shadow-[0_2px_12px_rgba(15,23,42,0.05)] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-[#EEF2FF] text-[#4F46E5] font-bold text-[16px] flex items-center justify-center shrink-0">
                    {listing.seller_name.slice(0, 1)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="text-[15px] font-bold text-[#1F2937] truncate">
                        {listing.seller_name}
                      </span>
                      <BadgeCheck className="w-4 h-4 text-[#4F46E5] shrink-0" />
                    </div>
                    <p className="text-[12px] font-medium text-[#6B7280]">
                      {sellerProfile.dept} 인증
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[11px] font-medium text-[#6B7280]">신뢰지수</p>
                  <p className="text-[15px] font-bold text-[#4F46E5] tabular-nums">
                    {sellerProfile.trust} / 100
                  </p>
                  <div className="mt-1 w-20 h-1.5 rounded-full bg-[#EEF2FF] overflow-hidden ml-auto">
                    <div
                      className="h-full rounded-full bg-[#4F46E5]"
                      style={{ width: `${sellerProfile.trust}%` }}
                    />
                  </div>
                </div>
              </section>

              {/* Safe-Trade Zone Selector */}
              <section className="bg-white rounded-2xl p-4 shadow-[0_2px_12px_rgba(15,23,42,0.05)]">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-[15.5px] font-bold text-[#1F2937]">
                      안전거래 구역 선택
                    </h3>
                    <p className="text-[12px] text-[#6B7280] mt-0.5">
                      원하는 만남 장소를 눌러 바꿀 수 있어요
                    </p>
                  </div>
                  <ShieldCheck className="w-5 h-5 text-[#4F46E5] shrink-0" />
                </div>

                {/* Mini Campus Map with Interactive Pins */}
                <div className="relative rounded-xl overflow-hidden aspect-[16/9] bg-[#EEF1F6] mb-3 border border-slate-200/70">
                  {!mapFailed ? (
                    <img
                      src={CAMPUS_MAP_IMAGE}
                      alt="인하공전 캠퍼스 안전거래 구역 안내 지도"
                      referrerPolicy="no-referrer"
                      onError={() => setMapFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#EEF1F6]" />
                  )}

                  {CAMPUS_ZONES.map((zone) => {
                    const active = selectedZone === zone.name;
                    return (
                      <button
                        key={zone.name}
                        type="button"
                        onClick={() => setSelectedZone(zone.name)}
                        style={{ left: zone.pinLeft, top: zone.pinTop }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 px-2 py-1 rounded-full text-[10px] font-bold whitespace-nowrap shadow-md transition-all duration-150 flex items-center gap-0.5 ${
                          active
                            ? 'bg-[#4F46E5] text-white scale-105 z-10 ring-2 ring-white'
                            : 'bg-white/95 text-[#374151] hover:bg-white'
                        }`}
                      >
                        <MapPin className="w-2.5 h-2.5 shrink-0" />
                        {zone.name.replace(' 로비', '')}
                      </button>
                    );
                  })}
                </div>

                {/* All 5 Campus Zone Cards */}
                <div className="space-y-2" role="radiogroup" aria-label="안전거래 구역">
                  {CAMPUS_ZONES.map((zone) => {
                    const active = selectedZone === zone.name;
                    const isSellerDefault = listing.campus_zone === zone.name;
                    return (
                      <button
                        key={zone.name}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setSelectedZone(zone.name)}
                        className={`w-full px-3.5 py-3 rounded-xl flex items-center justify-between gap-3 text-left transition-all duration-150 ${
                          active
                            ? 'border-2 border-[#4F46E5] bg-[#EEF2FF]/65'
                            : 'border border-slate-200/90 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-[13.5px] font-semibold ${
                                active ? 'text-[#4F46E5]' : 'text-[#1F2937]'
                              }`}
                            >
                              {zone.name}
                            </span>
                            {isSellerDefault && (
                              <span className="text-[11px] font-semibold text-[#4F46E5]">
                                · 판매자 선호
                              </span>
                            )}
                          </div>
                          <p className="text-[11.5px] text-[#6B7280] mt-0.5 truncate">
                            {zone.description}
                          </p>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                            active
                              ? 'bg-[#4F46E5] text-white'
                              : 'border border-slate-300 bg-white'
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Today's Free Period Chips */}
              <section className="bg-white rounded-2xl p-4 shadow-[0_2px_12px_rgba(15,23,42,0.05)]">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-[15px] font-bold text-[#1F2937]">
                    오늘의 공강 시간
                  </h3>
                  <span className="text-[12px] text-[#6B7280]">5분 컷 직거래</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {DETAIL_FREE_SLOTS.map((slot) => {
                    const active = selectedTime === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedTime(slot)}
                        aria-pressed={active}
                        className={`h-[44px] rounded-xl text-[14px] font-semibold tabular-nums transition-all duration-150 ${
                          active
                            ? 'bg-[#4F46E5] text-white shadow-[0_3px_10px_rgba(79,70,229,0.28)]'
                            : 'bg-[#F3F4F8] text-[#374151] hover:bg-slate-200/70'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>

                {reservedSummary && (
                  <div className="mt-3 px-3.5 py-2.5 rounded-xl bg-[#EEF2FF] text-[#4F46E5] text-[12.5px] font-semibold flex items-center gap-2">
                    <CalendarCheck className="w-4 h-4 shrink-0" />
                    <span>예약 완료: {reservedSummary}</span>
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </main>

      {/* Fixed Bottom CTA Bar (No 5-Tab Bar) */}
      <div className="shrink-0 px-4 py-3 pb-[calc(12px+env(safe-area-inset-bottom))] bg-white border-t border-slate-200/80 flex items-center gap-2.5">
        <button
          type="button"
          disabled={!listing}
          onClick={() => listing && onToggleLike(listing.id)}
          aria-label={isLiked ? '관심 해제' : '관심 등록'}
          aria-pressed={isLiked}
          className="w-[48px] h-[48px] rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center shrink-0 transition-colors disabled:opacity-40"
        >
          <Heart
            className={`w-5 h-5 ${
              isLiked ? 'fill-[#FF5A36] text-[#FF5A36]' : 'text-[#6B7280]'
            }`}
          />
        </button>

        <button
          type="button"
          disabled={!listing}
          onClick={() => {
            if (!listing) return;
            onStartChat({
              id: listing.id,
              title: listing.title,
              price_krw: listing.price_krw,
              seller_name: listing.seller_name,
              campus_zone: selectedZone,
              image_url: resolvedImage,
              initial_time: selectedTime,
            });
          }}
          className="h-[48px] px-4 rounded-2xl bg-[#EEF2FF] hover:bg-[#E0E7FF] active:scale-[0.98] text-[#4F46E5] font-semibold text-[14px] whitespace-nowrap shrink-0 transition-all disabled:opacity-40"
        >
          채팅하기
        </button>

        <button
          type="button"
          disabled={!listing}
          onClick={handleReserve}
          className="flex-1 h-[48px] rounded-2xl bg-[#FF5A36] hover:bg-[#E84926] active:scale-[0.98] text-white font-semibold text-[14px] whitespace-nowrap shadow-[0_6px_16px_rgba(255,90,54,0.28)] transition-all disabled:opacity-40"
        >
          안전거래 예약하기
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// 4. EnrollScreen
// ============================================================================

interface EnrollScreenProps {
  draft: EnrollDraft;
  onSaveDraft: (draft: EnrollDraft) => void;
  onBack: () => void;
  onCreated: (created: Listing, localPreview?: string) => void;
}

function EnrollScreen({
  draft,
  onSaveDraft,
  onBack,
  onCreated,
}: EnrollScreenProps) {
  const [title, setTitle] = useState(draft.title);
  const [category, setCategory] = useState<Category | null>(draft.category);
  const [priceDigits, setPriceDigits] = useState(draft.price_digits);
  const [isFree, setIsFree] = useState(draft.is_free);
  const [campusZone, setCampusZone] = useState<CampusZone | null>(
    draft.campus_zone
  );
  const [preferredTimes, setPreferredTimes] = useState<string[]>(
    draft.preferred_times
  );
  const [previewUrls, setPreviewUrls] = useState<string[]>(draft.preview_urls);
  const [imageUrlInput, setImageUrlInput] = useState(draft.image_url_input);
  const [showUrlField, setShowUrlField] = useState(Boolean(draft.image_url_input));

  const [errors, setErrors] = useState<{
    title?: string;
    category?: string;
    price?: string;
    campus_zone?: string;
    image_url?: string;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    const remaining = Math.max(0, 5 - previewUrls.length);
    files.slice(0, remaining).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const dataUrl = reader.result;
          setPreviewUrls((prev) =>
            prev.length < 5 ? [...prev, dataUrl] : prev
          );
        }
      };
      reader.readAsDataURL(file);
    });
    event.target.value = '';
  };

  const handleRemovePhoto = (index: number) => {
    setPreviewUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const handlePriceChange = (raw: string) => {
    const onlyDigits = raw.replace(/[^0-9]/g, '').slice(0, 8);
    setPriceDigits(onlyDigits);
    if (errors.price) {
      setErrors((prev) => ({ ...prev, price: undefined }));
    }
  };

  const handleToggleTime = (slot: string) => {
    setPreferredTimes((prev) =>
      prev.includes(slot) ? prev.filter((item) => item !== slot) : [...prev, slot]
    );
  };

  const handleDraftClick = () => {
    onSaveDraft({
      title,
      category,
      price_digits: priceDigits,
      is_free: isFree,
      campus_zone: campusZone,
      preferred_times: preferredTimes,
      image_url_input: imageUrlInput,
      preview_urls: previewUrls,
    });
  };

  const formattedPriceDisplay = priceDigits
    ? Number(priceDigits).toLocaleString('ko-KR')
    : '';

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors: typeof errors = {};
    const trimmedTitle = title.trim();
    const trimmedImageUrl = imageUrlInput.trim();

    if (!trimmedTitle) {
      nextErrors.title = '제목을 입력해 주세요.';
    }
    if (!category) {
      nextErrors.category = '카테고리를 선택해 주세요.';
    }
    if (!isFree) {
      const parsed = priceDigits ? Number.parseInt(priceDigits, 10) : NaN;
      if (!priceDigits || Number.isNaN(parsed) || parsed < 0) {
        nextErrors.price = '가격을 숫자로 입력해 주세요. (0원 이상)';
      }
    }
    if (!campusZone) {
      nextErrors.campus_zone = '선호 거래 장소를 선택해 주세요.';
    }
    if (trimmedImageUrl && !isValidHttpUrl(trimmedImageUrl)) {
      nextErrors.image_url = 'http:// 또는 https://로 시작하는 이미지 주소를 입력해 주세요.';
    }

    setErrors(nextErrors);
    setSubmitError(null);

    if (Object.keys(nextErrors).length > 0 || !category || !campusZone) {
      return;
    }

    const numericPrice = isFree ? 0 : Math.max(0, Number.parseInt(priceDigits, 10));

    setSubmitting(true);
    try {
      const { data, error } = await supabase
        .from('listings')
        .insert([
          {
            title: trimmedTitle,
            category,
            price_krw: numericPrice,
            campus_zone: campusZone,
            seller_name: CURRENT_USER,
            urgency_badge: '방금 올라왔어요',
            image_url: trimmedImageUrl ? trimmedImageUrl : null,
          },
        ])
        .select()
        .single();

      if (error) {
        setSubmitError(getFriendlySupabaseError(error.message));
        return;
      }

      onCreated(data as Listing, previewUrls[0]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : undefined;
      setSubmitError(getFriendlySupabaseError(msg));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col h-full bg-[#F8F9FC]">
      {/* Sticky Top Header */}
      <header className="shrink-0 h-[54px] px-2.5 flex items-center justify-between bg-white border-b border-slate-200/70">
        <button
          type="button"
          onClick={onBack}
          aria-label="닫기"
          className="w-11 h-11 rounded-xl flex items-center justify-center text-[#1F2937] hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-[15.5px] font-bold text-[#1F2937]">
          중고 물품 등록하기
        </h1>
        <button
          type="button"
          onClick={handleDraftClick}
          className="h-10 px-3 rounded-xl text-[13px] font-semibold text-[#6B7280] hover:text-[#4F46E5] hover:bg-[#F8F9FC] transition-colors whitespace-nowrap"
        >
          임시저장
        </button>
      </header>

      {/* Scrollable Form Fields */}
      <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 space-y-4">
        {submitError && (
          <div
            role="alert"
            className="rounded-2xl bg-[#FEF2F2] border border-red-200 px-4 py-3 text-[13px] text-[#B91C1C] flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-snug">{submitError}</span>
          </div>
        )}

        {/* Photo Slot Card */}
        <section className="bg-white rounded-2xl p-4 shadow-[0_2px_12px_rgba(15,23,42,0.05)]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[13.5px] font-bold text-[#1F2937]">
              상품 사진 <span className="font-normal text-[#6B7280]">(선택)</span>
            </span>
            <button
              type="button"
              onClick={() => setShowUrlField((prev) => !prev)}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#4F46E5] hover:underline"
            >
              <Link2 className="w-3.5 h-3.5" />
              URL 입력
            </button>
          </div>

          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
            <label className="w-[74px] h-[74px] shrink-0 rounded-2xl border border-dashed border-slate-300 bg-[#F8F9FC] hover:border-[#4F46E5] hover:bg-[#EEF2FF]/40 flex flex-col items-center justify-center cursor-pointer transition-colors">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoUpload}
                className="sr-only"
                disabled={previewUrls.length >= 5}
              />
              <Camera className="w-5 h-5 text-[#6B7280]" />
              <span className="mt-1 text-[11px] font-semibold text-[#6B7280] tabular-nums">
                {previewUrls.length}/5
              </span>
            </label>

            {previewUrls.map((url, idx) => (
              <div
                key={`${idx}-${url.slice(0, 20)}`}
                className="relative w-[74px] h-[74px] shrink-0 rounded-2xl overflow-hidden border border-slate-200 bg-[#EEF0F6]"
              >
                <img
                  src={url}
                  alt={`선택한 사진 ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
                {idx === 0 && (
                  <span className="absolute bottom-0 inset-x-0 bg-[#1F2937]/75 text-white text-[9.5px] font-semibold text-center py-0.5">
                    대표
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleRemovePhoto(idx)}
                  aria-label={`사진 ${idx + 1} 삭제`}
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#1F2937]/80 text-white flex items-center justify-center"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          {showUrlField && (
            <div className="mt-3">
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => {
                  setImageUrlInput(e.target.value);
                  if (errors.image_url) {
                    setErrors((prev) => ({ ...prev, image_url: undefined }));
                  }
                }}
                placeholder="https://example.com/photo.jpg"
                aria-label="이미지 URL 입력"
                className="w-full h-[42px] px-3.5 rounded-xl border border-slate-200 bg-[#F8F9FC] focus:bg-white focus:border-[#4F46E5] text-[13px] text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none"
              />
              {errors.image_url && (
                <p className="mt-1.5 text-[12px] font-medium text-[#DC2626]">
                  {errors.image_url}
                </p>
              )}
            </div>
          )}
        </section>

        {/* Title & Category Card */}
        <section className="bg-white rounded-2xl p-4 shadow-[0_2px_12px_rgba(15,23,42,0.05)] space-y-4">
          <div>
            <label
              htmlFor="enroll-title"
              className="block text-[13.5px] font-bold text-[#1F2937] mb-2"
            >
              제목
            </label>
            <input
              id="enroll-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) {
                  setErrors((prev) => ({ ...prev, title: undefined }));
                }
              }}
              placeholder="예: 열역학 전공서적 9판 (필기 거의 없음)"
              aria-invalid={Boolean(errors.title)}
              className={`w-full h-[46px] px-3.5 rounded-xl border text-[14px] text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none transition-colors ${
                errors.title
                  ? 'border-[#DC2626] bg-[#FEF2F2]/40'
                  : 'border-slate-200 bg-[#F8F9FC] focus:bg-white focus:border-[#4F46E5]'
              }`}
            />
            {errors.title && (
              <p className="mt-1.5 text-[12px] font-medium text-[#DC2626]">
                {errors.title}
              </p>
            )}
          </div>

          <div>
            <span className="block text-[13.5px] font-bold text-[#1F2937] mb-2">
              카테고리
            </span>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((item) => {
                const active = category === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setCategory(item);
                      if (errors.category) {
                        setErrors((prev) => ({ ...prev, category: undefined }));
                      }
                    }}
                    className={`h-[38px] px-3.5 rounded-xl text-[13px] font-semibold transition-all duration-150 ${
                      active
                        ? 'bg-[#4F46E5] text-white shadow-[0_3px_10px_rgba(79,70,229,0.26)]'
                        : 'bg-[#F3F4F8] text-[#4B5563] hover:text-[#1F2937]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
            {errors.category && (
              <p className="mt-1.5 text-[12px] font-medium text-[#DC2626]">
                {errors.category}
              </p>
            )}
          </div>
        </section>

        {/* Price & Free Share Card */}
        <section className="bg-white rounded-2xl p-4 shadow-[0_2px_12px_rgba(15,23,42,0.05)]">
          <div className="flex items-center justify-between mb-2">
            <label
              htmlFor="enroll-price"
              className="text-[13.5px] font-bold text-[#1F2937]"
            >
              얼마에 올릴까요?
            </label>
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-medium text-[#4B5563]">
                무료나눔
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={isFree}
                aria-label="무료나눔 토글"
                onClick={() => {
                  const next = !isFree;
                  setIsFree(next);
                  if (next) {
                    setPriceDigits('0');
                    setErrors((prev) => ({ ...prev, price: undefined }));
                  } else if (priceDigits === '0') {
                    setPriceDigits('');
                  }
                }}
                className={`relative w-[44px] h-[26px] rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] ${
                  isFree ? 'bg-[#4F46E5]' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`absolute top-[3px] left-[3px] w-[20px] h-[20px] rounded-full bg-white shadow-xs transition-transform duration-150 ${
                    isFree ? 'translate-x-[18px]' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          <div
            className={`flex items-center h-[48px] px-3.5 rounded-xl border transition-colors ${
              isFree
                ? 'border-indigo-200 bg-[#EEF2FF]/60'
                : errors.price
                  ? 'border-[#DC2626] bg-[#FEF2F2]/40'
                  : 'border-slate-200 bg-[#F8F9FC] focus-within:bg-white focus-within:border-[#4F46E5]'
            }`}
          >
            <input
              id="enroll-price"
              type="text"
              inputMode="numeric"
              disabled={isFree}
              value={isFree ? '무료나눔 (0)' : formattedPriceDisplay}
              onChange={(e) => handlePriceChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === '-' || e.key === '+' || e.key === 'e' || e.key === '.') {
                  e.preventDefault();
                }
              }}
              placeholder="가격을 입력해 주세요"
              aria-invalid={Boolean(errors.price)}
              className={`flex-1 min-w-0 bg-transparent text-[15px] font-semibold tabular-nums placeholder:font-normal placeholder:text-[#9CA3AF] focus:outline-none ${
                isFree ? 'text-[#4F46E5]' : 'text-[#1F2937]'
              }`}
            />
            <span className="text-[14px] font-semibold text-[#6B7280] pl-2">원</span>
          </div>
          {errors.price && (
            <p className="mt-1.5 text-[12px] font-medium text-[#DC2626]">
              {errors.price}
            </p>
          )}
        </section>

        {/* Preferred Zone & Free Times Card */}
        <section className="bg-white rounded-2xl p-4 shadow-[0_2px_12px_rgba(15,23,42,0.05)] space-y-4">
          <div>
            <span className="block text-[13.5px] font-bold text-[#1F2937] mb-2">
              선호 거래 장소
            </span>
            <div className="flex flex-wrap gap-2">
              {CAMPUS_ZONES.map((zone) => {
                const active = campusZone === zone.name;
                return (
                  <button
                    key={zone.name}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setCampusZone(zone.name);
                      if (errors.campus_zone) {
                        setErrors((prev) => ({
                          ...prev,
                          campus_zone: undefined,
                        }));
                      }
                    }}
                    className={`h-[38px] px-3.5 rounded-xl text-[13px] font-semibold inline-flex items-center gap-1 transition-all duration-150 ${
                      active
                        ? 'bg-[#4F46E5] text-white shadow-[0_3px_10px_rgba(79,70,229,0.26)]'
                        : 'bg-[#F3F4F8] text-[#4B5563] hover:text-[#1F2937]'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    {zone.name}
                  </button>
                );
              })}
            </div>
            {errors.campus_zone && (
              <p className="mt-1.5 text-[12px] font-medium text-[#DC2626]">
                {errors.campus_zone}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[13.5px] font-bold text-[#1F2937]">
                선호 공강 시간
              </span>
              <span className="text-[11.5px] text-[#6B7280]">복수 선택 가능</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {ENROLL_FREE_SLOTS.map((slot) => {
                const active = preferredTimes.includes(slot);
                return (
                  <button
                    key={slot}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleToggleTime(slot)}
                    className={`h-[40px] rounded-xl text-[13px] font-semibold tabular-nums transition-colors duration-150 ${
                      active
                        ? 'bg-[#EEF2FF] text-[#4F46E5] ring-1 ring-inset ring-[#4F46E5]'
                        : 'bg-[#F3F4F8] text-[#4B5563] hover:text-[#1F2937]'
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Fixed Bottom CTA Bar */}
      <div className="shrink-0 px-4 py-3 pb-[calc(12px+env(safe-area-inset-bottom))] bg-white border-t border-slate-200/80">
        <button
          type="submit"
          disabled={submitting}
          className="w-full h-[52px] rounded-2xl bg-[#FF5A36] hover:bg-[#E84926] active:scale-[0.99] text-white font-semibold text-[15px] shadow-[0_8px_20px_rgba(255,90,54,0.28)] flex items-center justify-center gap-2 transition-all duration-150 disabled:opacity-70"
        >
          {submitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              올리는 중이에요...
            </>
          ) : (
            '30초 만에 올리기'
          )}
        </button>
      </div>
    </form>
  );
}

// ============================================================================
// 5. ChatScreen (Local State Only + Free-Period Meetup Scheduler Bottom Sheet)
// ============================================================================

interface ChatScreenProps {
  context: ChatContext;
  messages: ChatMessage[];
  onSendMessage: (message: ChatMessage) => void;
  onBack: () => void;
  onShowToast: (message: string, tone?: 'default' | 'success' | 'error') => void;
}

function ChatScreen({
  context,
  messages,
  onSendMessage,
  onBack,
  onShowToast,
}: ChatScreenProps) {
  const [inputValue, setInputValue] = useState('');
  const [sheetOpen, setSheetOpen] = useState(true);
  const [selectedDay, setSelectedDay] = useState<string>('수');
  const [selectedSlot, setSelectedSlot] = useState<string>(
    context.initial_time && CHAT_TIME_SLOTS.some((s) => s.time === context.initial_time)
      ? context.initial_time
      : '12:00'
  );
  const [selectedZone, setSelectedZone] = useState<CampusZone>(
    CHAT_ZONES.includes(context.campus_zone) ? context.campus_zone : '도서관 앞'
  );
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, sheetOpen]);

  const sellerProfile = getSellerProfile(context.seller_name);

  const pushUserText = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSendMessage({
      id: `me-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: 'me',
      text: trimmed,
      time: getCurrentClockLabel(),
    });
    setInputValue('');
  };

  const handleConfirmMeetup = () => {
    onSendMessage({
      id: `sys-${Date.now()}`,
      sender: 'system',
      text: `${selectedDay}요일 ${selectedSlot} · ${selectedZone} 직거래 약속이 확정됐어요.`,
      time: getCurrentClockLabel(),
      meta: {
        day: selectedDay,
        slot: selectedSlot,
        zone: selectedZone,
      },
    });
    setSheetOpen(false);
    onShowToast('공강 직거래 약속을 확정했어요!', 'success');
  };

  return (
    <div className="relative flex flex-col h-full bg-[#F8F9FC] overflow-hidden">
      {/* Header */}
      <header className="shrink-0 h-[54px] px-2.5 flex items-center justify-between bg-white border-b border-slate-200/70">
        <div className="flex items-center gap-1 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="뒤로 가기"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#1F2937] hover:bg-slate-100 shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <h1 className="text-[15.5px] font-bold text-[#1F2937] truncate">
                {context.seller_name}
              </h1>
              <BadgeCheck className="w-4 h-4 text-[#4F46E5] shrink-0" />
            </div>
            <p className="text-[11px] text-[#6B7280] truncate">
              {sellerProfile.dept} · 신뢰지수 {sellerProfile.trust}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSheetOpen((prev) => !prev)}
          aria-label="공강 시간 약속 스케줄러 열기"
          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
            sheetOpen
              ? 'bg-[#EEF2FF] text-[#4F46E5]'
              : 'text-[#4B5563] hover:bg-slate-100'
          }`}
        >
          <CalendarClock className="w-5 h-5" />
        </button>
      </header>

      {/* Pinned Listing Summary Card */}
      <div className="shrink-0 px-4 py-2.5 bg-white border-b border-slate-200/70 flex items-center gap-3">
        <ListingImage
          src={context.image_url}
          alt={context.title}
          compact
          className="w-11 h-11 rounded-xl shrink-0"
          iconClassName="w-5 h-5"
        />
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-medium text-[#1F2937] truncate">
            {context.title}
          </p>
          <p className="text-[14px] font-bold text-[#1F2937] tabular-nums">
            {formatPrice(context.price_krw)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSheetOpen((prev) => !prev)}
          className="h-[34px] px-3 rounded-xl bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#4F46E5] text-[12px] font-semibold whitespace-nowrap shrink-0 transition-colors"
        >
          약속 잡기
        </button>
      </div>

      {/* Message Stream */}
      <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 space-y-3">
        <div className="text-center">
          <span className="text-[11px] font-medium text-[#6B7280]">오늘</span>
        </div>

        {messages.map((msg) => {
          if (msg.sender === 'system') {
            return (
              <div key={msg.id} className="flex justify-center py-1">
                <div className="w-full max-w-[300px] rounded-2xl bg-[#EEF2FF] border border-indigo-200/70 px-4 py-3 text-center">
                  <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#4F46E5] mb-1">
                    <CalendarCheck className="w-4 h-4" />
                    공강 직거래 약속 확정
                  </div>
                  <p className="text-[13px] font-semibold text-[#1F2937]">
                    {msg.meta
                      ? `${msg.meta.day}요일 ${msg.meta.slot} · ${msg.meta.zone}`
                      : msg.text}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6B7280]">
                    약속 시간 10분 전에 미리 인사 나눠요
                  </p>
                </div>
              </div>
            );
          }

          const isMe = msg.sender === 'me';
          return (
            <div
              key={msg.id}
              className={`flex items-end gap-1.5 ${
                isMe ? 'justify-end' : 'justify-start'
              }`}
            >
              {isMe && (
                <span className="text-[10px] text-[#9CA3AF] tabular-nums shrink-0 pb-0.5">
                  {msg.time}
                </span>
              )}
              <div
                className={`max-w-[74%] px-3.5 py-2.5 text-[13.5px] leading-[1.45] rounded-2xl ${
                  isMe
                    ? 'bg-[#4F46E5] text-white rounded-br-md shadow-[0_2px_8px_rgba(79,70,229,0.22)]'
                    : 'bg-white text-[#1F2937] rounded-bl-md shadow-[0_2px_8px_rgba(15,23,42,0.05)]'
                }`}
              >
                {msg.text}
              </div>
              {!isMe && (
                <span className="text-[10px] text-[#9CA3AF] tabular-nums shrink-0 pb-0.5">
                  {msg.time}
                </span>
              )}
            </div>
          );
        })}
        <div ref={scrollEndRef} />
      </main>

      {/* Expandable Free-Period Meetup Scheduler Bottom Sheet */}
      <AnimatePresence initial={false}>
        {sheetOpen && (
          <motion.section
            initial={{ y: '100%', opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.9 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            aria-label="공강 시간으로 약속 잡기"
            className="shrink-0 max-h-[58%] overflow-y-auto no-scrollbar bg-white rounded-t-3xl shadow-[0_-10px_30px_rgba(15,23,42,0.1)] border-t border-slate-200/70 px-4 pt-2 pb-3.5 z-10"
          >
            <div className="w-9 h-1 rounded-full bg-slate-300 mx-auto mb-2.5" />

            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <CalendarClock className="w-[18px] h-[18px] text-[#4F46E5]" />
                <h2 className="text-[14.5px] font-bold text-[#1F2937]">
                  공강 시간으로 약속 잡기
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label="약속 스케줄러 닫기"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B7280] hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Day Tabs (월~금) */}
            <div
              className="grid grid-cols-5 gap-1.5 mb-3"
              role="tablist"
              aria-label="요일 선택"
            >
              {CHAT_DAYS.map((day) => {
                const active = selectedDay === day;
                return (
                  <button
                    key={day}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedDay(day)}
                    className={`h-[34px] rounded-xl text-[13px] font-semibold transition-colors ${
                      active
                        ? 'bg-[#4F46E5] text-white'
                        : 'bg-[#F3F4F8] text-[#4B5563] hover:text-[#1F2937]'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            {/* Time Slots 2x2 Grid */}
            <div className="grid grid-cols-2 gap-2 mb-3">
              {CHAT_TIME_SLOTS.map(({ time, popularLabel }) => {
                const active = selectedSlot === time;
                return (
                  <button
                    key={time}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedSlot(time)}
                    className={`min-h-[46px] px-3 py-2 rounded-xl text-left flex flex-col justify-center transition-all ${
                      active
                        ? 'border-2 border-[#4F46E5] bg-[#EEF2FF]/70'
                        : 'border border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <span
                      className={`text-[13.5px] font-bold tabular-nums leading-tight ${
                        active ? 'text-[#4F46E5]' : 'text-[#1F2937]'
                      }`}
                    >
                      {time}
                    </span>
                    {popularLabel && (
                      <span className="mt-0.5 text-[10.5px] font-semibold text-[#FF5A36] leading-tight">
                        {popularLabel}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Zone Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar mb-3">
              {CHAT_ZONES.map((zone) => {
                const active = selectedZone === zone;
                return (
                  <button
                    key={zone}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedZone(zone)}
                    className={`h-[32px] px-3 rounded-full text-[12px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[#1F2937] text-white'
                        : 'bg-[#F3F4F8] text-[#4B5563] hover:text-[#1F2937]'
                    }`}
                  >
                    {zone}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleConfirmMeetup}
              className="w-full h-[44px] rounded-2xl bg-[#4F46E5] hover:bg-[#4338CA] active:scale-[0.99] text-white text-[13.5px] font-semibold shadow-[0_6px_16px_rgba(79,70,229,0.28)] transition-all"
            >
              이 시간에 약속 확정
            </button>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Quick Reply Chips + Message Input Bar */}
      <div className="shrink-0 bg-white border-t border-slate-200/70 pt-2 pb-2.5 px-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 -mx-3 px-3">
          {QUICK_REPLIES.map((reply) => (
            <button
              key={reply}
              type="button"
              onClick={() => pushUserText(reply)}
              className="h-[30px] px-3 rounded-full border border-slate-200 bg-[#F8F9FC] hover:border-[#4F46E5] hover:text-[#4F46E5] text-[11.5px] font-medium text-[#374151] whitespace-nowrap shrink-0 transition-colors"
            >
              {reply}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            pushUserText(inputValue);
          }}
          className="flex items-center gap-2"
        >
          <button
            type="button"
            onClick={() => setSheetOpen((prev) => !prev)}
            aria-label="공강 약속 열기 또는 닫기"
            className="w-10 h-10 rounded-full bg-[#F3F4F8] hover:bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0 transition-colors"
          >
            <Plus className="w-5 h-5" />
          </button>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="메시지를 입력해 주세요"
            aria-label="채팅 메시지 입력"
            className="flex-1 min-w-0 h-[40px] px-3.5 rounded-full bg-[#F3F4F8] text-[13.5px] text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:bg-[#EEF0F6]"
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            aria-label="메시지 보내기"
            className="w-10 h-10 rounded-full bg-[#4F46E5] hover:bg-[#4338CA] text-white flex items-center justify-center shrink-0 transition-colors disabled:opacity-40"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// 6. MyInhaScreen
// ============================================================================

interface MyInhaScreenProps {
  sellingCount: number | null;
  sellingCountError: boolean;
  onRefreshCount: () => void;
  onViewMyListings: () => void;
  onReopenOnboarding: () => void;
}

function MyInhaScreen({
  sellingCount,
  sellingCountError,
  onRefreshCount,
  onViewMyListings,
  onReopenOnboarding,
}: MyInhaScreenProps) {
  useEffect(() => {
    onRefreshCount();
  }, [onRefreshCount]);

  return (
    <div className="flex flex-col h-full bg-[#F8F9FC]">
      <header className="shrink-0 h-[56px] px-4 flex items-center justify-between bg-white border-b border-slate-200/70">
        <h1 className="text-[17px] font-bold tracking-tight text-[#1F2937]">
          내 정보
        </h1>
        <button
          type="button"
          onClick={onRefreshCount}
          aria-label="판매중 개수 새로고침"
          className="w-9 h-9 -mr-1.5 rounded-xl flex items-center justify-center text-[#6B7280] hover:text-[#4F46E5] hover:bg-[#F8F9FC] transition-colors"
        >
          <RefreshCw className="w-[17px] h-[17px]" />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 space-y-3.5 pb-6">
        {/* Profile Header Card */}
        <section className="bg-white rounded-2xl p-4 shadow-[0_2px_12px_rgba(15,23,42,0.05)] flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-full bg-[#4F46E5] text-white text-[20px] font-bold flex items-center justify-center shrink-0 shadow-[0_4px_12px_rgba(79,70,229,0.28)]">
            {CURRENT_USER.slice(0, 1)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h2 className="text-[18px] font-bold text-[#1F2937]">
                {CURRENT_USER}
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#EEF2FF] text-[#4F46E5] text-[11.5px] font-semibold">
                <BadgeCheck className="w-3.5 h-3.5" />
                기계과 · 23학번
              </span>
            </div>
            <p className="mt-1 text-[12.5px] text-[#6B7280]">
              인하공업전문대학 용현캠퍼스 인증 완료
            </p>
          </div>
        </section>

        {/* Trade Counts Strip (판매중 connected to Supabase) */}
        <section className="bg-white rounded-2xl py-4 shadow-[0_2px_12px_rgba(15,23,42,0.05)] grid grid-cols-3 divide-x divide-slate-100">
          <button
            type="button"
            onClick={onViewMyListings}
            className="flex flex-col items-center justify-center px-2 hover:opacity-80 transition-opacity"
          >
            <span className="text-[20px] font-bold text-[#4F46E5] tabular-nums">
              {sellingCountError ? '!' : sellingCount === null ? '-' : sellingCount}
            </span>
            <span className="mt-0.5 text-[12px] font-medium text-[#6B7280]">
              판매중
            </span>
          </button>

          <div className="flex flex-col items-center justify-center px-2">
            <span className="text-[20px] font-bold text-[#1F2937] tabular-nums">
              14
            </span>
            <span className="mt-0.5 text-[12px] font-medium text-[#6B7280]">
              거래완료
            </span>
          </div>

          <div className="flex flex-col items-center justify-center px-2">
            <span className="text-[20px] font-bold text-[#1F2937] tabular-nums">
              7
            </span>
            <span className="mt-0.5 text-[12px] font-medium text-[#6B7280]">
              관심목록
            </span>
          </div>
        </section>

        {/* Manner GPA & Trust Index Card */}
        <section className="bg-white rounded-2xl p-4 shadow-[0_2px_12px_rgba(15,23,42,0.05)]">
          <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-100">
            <div>
              <p className="text-[12px] font-medium text-[#6B7280]">매너학점</p>
              <p className="mt-1 text-[24px] font-bold text-[#1F2937] tabular-nums leading-none">
                4.3
                <span className="text-[13.5px] font-medium text-[#9CA3AF] ml-1">
                  / 4.5
                </span>
              </p>
            </div>
            <div>
              <p className="text-[12px] font-medium text-[#6B7280]">신뢰지수</p>
              <p className="mt-1 text-[24px] font-bold text-[#4F46E5] tabular-nums leading-none">
                92
                <span className="text-[13.5px] font-medium text-[#9CA3AF] ml-1">
                  / 100
                </span>
              </p>
            </div>
          </div>

          <div className="pt-3.5">
            <div className="flex items-center justify-between text-[12px] mb-2">
              <span className="font-semibold text-[#1F2937]">
                다음 레벨까지 거래 2회 남음
              </span>
              <span className="font-semibold text-[#4F46E5] tabular-nums">92%</span>
            </div>
            <div
              className="w-full h-2.5 rounded-full bg-[#EEF2FF] overflow-hidden"
              role="progressbar"
              aria-valuenow={92}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="신뢰지수 진행률"
            >
              <div
                className="h-full rounded-full bg-[#4F46E5] transition-all duration-300"
                style={{ width: '92%' }}
              />
            </div>
          </div>
        </section>

        {/* Earned Badges */}
        <section className="bg-white rounded-2xl p-4 shadow-[0_2px_12px_rgba(15,23,42,0.05)]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[15px] font-bold text-[#1F2937]">획득 배지</h3>
            <span className="text-[12px] font-medium text-[#6B7280] tabular-nums">
              {MY_BADGES.length}개
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {MY_BADGES.map((badge) => {
              const IconComp = badge.icon;
              return (
                <div
                  key={badge.title}
                  className="rounded-xl bg-[#F8F9FC] p-3 flex flex-col items-center text-center"
                >
                  <div className="w-9 h-9 rounded-full bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center mb-2">
                    <IconComp className="w-[18px] h-[18px]" strokeWidth={2} />
                  </div>
                  <p className="text-[11.5px] font-bold text-[#1F2937] leading-tight">
                    {badge.title}
                  </p>
                  <p className="mt-1 text-[10px] text-[#6B7280] leading-tight">
                    {badge.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Received Reviews (3) */}
        <section className="bg-white rounded-2xl p-4 shadow-[0_2px_12px_rgba(15,23,42,0.05)]">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-[15px] font-bold text-[#1F2937]">
              받은 거래 후기
            </h3>
            <span className="text-[12.5px] font-semibold text-[#4F46E5] tabular-nums">
              {MY_REVIEWS.length}
            </span>
          </div>

          <ul className="divide-y divide-slate-100">
            {MY_REVIEWS.map((review) => (
              <li key={review.id} className="py-3.5 first:pt-2.5 last:pb-1">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="text-[12.5px] truncate">
                    <span className="font-bold text-[#1F2937]">
                      {review.reviewer}
                    </span>
                    <span className="text-[#6B7280] ml-1.5">
                      {review.dept} · {review.date}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-0.5 text-[12px] font-bold text-[#1F2937] tabular-nums shrink-0">
                    <Star className="w-3.5 h-3.5 fill-[#FF5A36] text-[#FF5A36]" />
                    {review.rating}
                  </span>
                </div>
                <p className="text-[13px] text-[#374151] leading-[1.5]">
                  {review.content}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* Quick Link Back to Onboarding Verification */}
        <button
          type="button"
          onClick={onReopenOnboarding}
          className="w-full py-2.5 text-center text-[12.5px] font-medium text-[#6B7280] hover:text-[#4F46E5] transition-colors flex items-center justify-center gap-1"
        >
          <Award className="w-3.5 h-3.5" />
          학생 인증 화면 다시 보기
        </button>
      </main>
    </div>
  );
}

// ============================================================================
// Root Application Container (390x844 Mobile Frame Centered on Desktop)
// ============================================================================

export default function App() {
  const [screen, setScreen] = useState<ScreenName>('onboarding');
  const [previousScreen, setPreviousScreen] = useState<ScreenName>('home');

  const [allListings, setAllListings] = useState<Listing[]>([]);
  const [feedListings, setFeedListings] = useState<Listing[]>([]);
  const [feedLoading, setFeedLoading] = useState<boolean>(true);
  const [feedError, setFeedError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [selectedZoneFilter, setSelectedZoneFilter] = useState<CampusZone | null>(
    null
  );
  const [onlyMine, setOnlyMine] = useState<boolean>(false);

  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [enrollDraft, setEnrollDraft] = useState<EnrollDraft>(EMPTY_DRAFT);
  const [localPreviewMap, setLocalPreviewMap] = useState<Record<string, string>>(
    {}
  );
  const [likedIds, setLikedIds] = useState<Set<string>>(() => new Set());

  const [chatContext, setChatContext] = useState<ChatContext>(
    DEFAULT_CHAT_CONTEXT
  );
  const [chatHistory, setChatHistory] = useState<Record<string, ChatMessage[]>>(
    () => ({
      [DEFAULT_CHAT_CONTEXT.id]: buildInitialMessages(DEFAULT_CHAT_CONTEXT),
    })
  );
  const [hasUnreadChat, setHasUnreadChat] = useState<boolean>(true);

  const [sellingCount, setSellingCount] = useState<number | null>(null);
  const [sellingCountError, setSellingCountError] = useState<boolean>(false);

  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const filterRef = useRef({
    debouncedSearch: '',
    selectedCategory: null as Category | null,
    selectedZoneFilter: null as CampusZone | null,
    onlyMine: false,
  });

  useEffect(() => {
    filterRef.current = {
      debouncedSearch,
      selectedCategory,
      selectedZoneFilter,
      onlyMine,
    };
  }, [debouncedSearch, selectedCategory, selectedZoneFilter, onlyMine]);

  const showToast = useCallback(
    (message: string, tone: 'default' | 'success' | 'error' = 'default') => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), message, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 2800);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Debounce title search input for responsive ilike queries
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  // Fetch total active listings count for CURRENT_USER
  const fetchSellingCount = useCallback(async () => {
    try {
      const { count, error } = await supabase
        .from('listings')
        .select('*', { count: 'exact', head: true })
        .eq('seller_name', CURRENT_USER);

      if (error) {
        setSellingCountError(true);
        return;
      }
      setSellingCountError(false);
      setSellingCount(count ?? 0);
    } catch {
      setSellingCountError(true);
    }
  }, []);

  // Initial base load of all listings
  const fetchAllListings = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('listings')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        setFeedError(getFriendlySupabaseError(error.message));
        return;
      }
      const rows = (data as Listing[]) ?? [];
      setAllListings(rows);
    } catch (err) {
      const msg = err instanceof Error ? err.message : undefined;
      setFeedError(getFriendlySupabaseError(msg));
    }
  }, []);

  // Filtered query (uses exact Supabase .ilike on title, .eq on category)
  const fetchFilteredListings = useCallback(async () => {
    setFeedLoading(true);
    setFeedError(null);
    try {
      let query = supabase.from('listings').select('*');

      if (selectedCategory) {
        query = query.eq('category', selectedCategory);
      }
      if (selectedZoneFilter) {
        query = query.eq('campus_zone', selectedZoneFilter);
      }
      if (onlyMine) {
        query = query.eq('seller_name', CURRENT_USER);
      }
      if (debouncedSearch) {
        query = query.ilike('title', `%${debouncedSearch}%`);
      }

      const { data, error } = await query.order('created_at', {
        ascending: false,
      });

      if (error) {
        setFeedError(getFriendlySupabaseError(error.message));
        return;
      }

      const rows = (data as Listing[]) ?? [];
      setFeedListings(rows);

      if (
        !selectedCategory &&
        !selectedZoneFilter &&
        !onlyMine &&
        !debouncedSearch
      ) {
        setAllListings(rows);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : undefined;
      setFeedError(getFriendlySupabaseError(msg));
    } finally {
      setFeedLoading(false);
    }
  }, [debouncedSearch, selectedCategory, selectedZoneFilter, onlyMine]);

  useEffect(() => {
    void fetchFilteredListings();
  }, [fetchFilteredListings]);

  useEffect(() => {
    void fetchSellingCount();
  }, [fetchSellingCount]);

  // Supabase Realtime INSERT subscription with strict id deduplication
  useEffect(() => {
    const channel = supabase
      .channel('listings-feed')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'listings' },
        (payload) => {
          const incoming = payload.new as Listing;
          if (!incoming || !incoming.id) return;

          setAllListings((prev) => prependUniqueListing(prev, incoming));

          const active = filterRef.current;
          const matchesCategory =
            !active.selectedCategory ||
            incoming.category === active.selectedCategory;
          const matchesZone =
            !active.selectedZoneFilter ||
            incoming.campus_zone === active.selectedZoneFilter;
          const matchesMine =
            !active.onlyMine || incoming.seller_name === CURRENT_USER;
          const matchesSearch =
            !active.debouncedSearch ||
            incoming.title
              .toLowerCase()
              .includes(active.debouncedSearch.toLowerCase());

          if (matchesCategory && matchesZone && matchesMine && matchesSearch) {
            setFeedListings((prev) => prependUniqueListing(prev, incoming));
          }

          if (incoming.seller_name === CURRENT_USER) {
            void fetchSellingCount();
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [fetchSellingCount]);

  const urgentListings = useMemo(
    () => allListings.filter((item) => item.urgency_badge === '오늘 거래 가능'),
    [allListings]
  );

  const handleNavigate = (next: ScreenName) => {
    if (next === 'enroll') {
      setPreviousScreen(screen === 'enroll' ? 'home' : screen);
    } else if (next === 'chat') {
      setPreviousScreen(screen === 'chat' ? 'home' : screen);
      setHasUnreadChat(false);
    }
    setScreen(next);
  };

  const handleToggleLike = (id: string) => {
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleOpenDetail = (id: string) => {
    setSelectedListingId(id);
    setPreviousScreen('home');
    setScreen('detail');
  };

  const handleStartChat = (ctx: ChatContext) => {
    setChatContext(ctx);
    setChatHistory((prev) =>
      prev[ctx.id] ? prev : { ...prev, [ctx.id]: buildInitialMessages(ctx) }
    );
    setPreviousScreen('detail');
    setHasUnreadChat(false);
    setScreen('chat');
  };

  const handleSendMessage = (message: ChatMessage) => {
    const key = chatContext.id;
    setChatHistory((prev) => ({
      ...prev,
      [key]: [...(prev[key] ?? buildInitialMessages(chatContext)), message],
    }));
  };

  const handleListingCreated = (created: Listing, localPreview?: string) => {
    if (localPreview && !created.image_url) {
      setLocalPreviewMap((prev) => ({ ...prev, [created.id]: localPreview }));
    }
    setEnrollDraft(EMPTY_DRAFT);
    setAllListings((prev) => prependUniqueListing(prev, created));
    setFeedListings((prev) => prependUniqueListing(prev, created));
    setSelectedCategory(null);
    setSelectedZoneFilter(null);
    setOnlyMine(false);
    setSearchQuery('');
    setDebouncedSearch('');
    void fetchSellingCount();
    setScreen('home');
    showToast('올렸어요!', 'success');
  };

  const handleResetFilters = () => {
    setSelectedCategory(null);
    setSelectedZoneFilter(null);
    setOnlyMine(false);
    setSearchQuery('');
    setDebouncedSearch('');
  };

  const handleRetryFeed = () => {
    void fetchAllListings();
    void fetchFilteredListings();
    void fetchSellingCount();
  };

  const showBottomTabs =
    screen === 'home' ||
    screen === 'category' ||
    screen === 'chat' ||
    screen === 'myinha';

  return (
    <div className="min-h-[100dvh] w-full bg-[#ECEFF5] flex items-center justify-center sm:p-4">
      <div className="relative w-full sm:w-[390px] h-[100dvh] sm:h-[844px] sm:max-h-[calc(100dvh-32px)] bg-[#F8F9FC] sm:rounded-[32px] sm:shadow-[0_24px_70px_-18px_rgba(31,41,55,0.24)] sm:ring-1 sm:ring-slate-900/8 overflow-hidden flex flex-col">
        <div className="flex-1 min-h-0 overflow-hidden">
          {screen === 'onboarding' && (
            <OnboardingScreen
              onComplete={(method) => {
                setScreen('home');
                if (method === 'mail') {
                  showToast('웹메일 인증이 완료됐어요!', 'success');
                } else if (method === 'idcard') {
                  showToast('모바일 학생증 인증이 완료됐어요!', 'success');
                }
              }}
            />
          )}

          {screen === 'home' && (
            <HomeScreen
              listings={feedListings}
              urgentListings={urgentListings}
              loading={feedLoading}
              errorMessage={feedError}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCategory={selectedCategory}
              onToggleCategory={(cat) =>
                setSelectedCategory((prev) => (prev === cat ? null : cat))
              }
              selectedZoneFilter={selectedZoneFilter}
              onClearZoneFilter={() => setSelectedZoneFilter(null)}
              onlyMine={onlyMine}
              onClearOnlyMine={() => setOnlyMine(false)}
              onResetAllFilters={handleResetFilters}
              onRetry={handleRetryFeed}
              onSelectListing={handleOpenDetail}
              onOpenEnroll={() => handleNavigate('enroll')}
              likedIds={likedIds}
              onToggleLike={handleToggleLike}
              localPreviewMap={localPreviewMap}
            />
          )}

          {screen === 'category' && (
            <CategoryScreen
              allListings={allListings}
              onPickCategory={(cat) => {
                setSelectedCategory(cat);
                setSelectedZoneFilter(null);
                setOnlyMine(false);
                setScreen('home');
              }}
              onPickZone={(zone) => {
                setSelectedZoneFilter(zone);
                setSelectedCategory(null);
                setOnlyMine(false);
                setScreen('home');
              }}
            />
          )}

          {screen === 'detail' && selectedListingId && (
            <DetailScreen
              listingId={selectedListingId}
              onBack={() => setScreen('home')}
              onStartChat={handleStartChat}
              isLiked={likedIds.has(selectedListingId)}
              onToggleLike={handleToggleLike}
              onShowToast={showToast}
              localPreviewMap={localPreviewMap}
            />
          )}

          {screen === 'enroll' && (
            <EnrollScreen
              draft={enrollDraft}
              onSaveDraft={(nextDraft) => {
                setEnrollDraft(nextDraft);
                showToast('임시저장됐어요');
              }}
              onBack={() =>
                setScreen(previousScreen === 'onboarding' ? 'home' : previousScreen)
              }
              onCreated={handleListingCreated}
            />
          )}

          {screen === 'chat' && (
            <ChatScreen
              context={chatContext}
              messages={
                chatHistory[chatContext.id] ?? buildInitialMessages(chatContext)
              }
              onSendMessage={handleSendMessage}
              onBack={() =>
                setScreen(
                  previousScreen === 'detail' && selectedListingId
                    ? 'detail'
                    : 'home'
                )
              }
              onShowToast={showToast}
            />
          )}

          {screen === 'myinha' && (
            <MyInhaScreen
              sellingCount={sellingCount}
              sellingCountError={sellingCountError}
              onRefreshCount={() => {
                void fetchSellingCount();
              }}
              onViewMyListings={() => {
                setOnlyMine(true);
                setSelectedCategory(null);
                setSelectedZoneFilter(null);
                setSearchQuery('');
                setDebouncedSearch('');
                setScreen('home');
              }}
              onReopenOnboarding={() => setScreen('onboarding')}
            />
          )}
        </div>

        {showBottomTabs && (
          <BottomTabBar
            activeScreen={screen}
            onNavigate={handleNavigate}
            hasUnreadChat={hasUnreadChat}
          />
        )}

        <ToastBanner toast={toast} />
      </div>
    </div>
  );
}
