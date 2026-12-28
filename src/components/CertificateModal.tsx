import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Building2, Download, PenTool, Printer, User, X } from 'lucide-react';
import { SessionResult, UiLanguage } from '../types/typing';
import { printElementById } from '../utils/printHelper';

interface CertificateModalProps {
  uiLang: UiLanguage;
  session: SessionResult;
  initialStudentName: string;
  initialSchoolName: string;
  onUpdateProfileNames: (studentName: string, schoolName: string) => void;
  onClose: () => void;
}

type CertificateThemeId = 'royal' | 'emerald' | 'classic';

interface CertificateTheme {
  id: CertificateThemeId;
  labelKm: string;
  labelEn: string;
  primary: string;
  primaryDark: string;
  primarySoft: string;
  gold: string;
  goldBright: string;
  goldDark: string;
  paperOuter: string;
  paperInner: string;
  accentText: string;
  metricBg: string;
  swatchBg: string;
}

const CERTIFICATE_THEMES: Record<CertificateThemeId, CertificateTheme> = {
  royal: {
    id: 'royal',
    labelKm: 'មាសរាជវង្ស',
    labelEn: 'Royal Navy & Gold',
    primary: '#0F2557',
    primaryDark: '#09183A',
    primarySoft: '#EEF2FA',
    gold: '#C49A2C',
    goldBright: '#E7C86E',
    goldDark: '#8A6612',
    paperOuter: '#F8F2E2',
    paperInner: '#FFFDF8',
    accentText: '#143375',
    metricBg: '#FBF8F0',
    swatchBg: 'linear-gradient(135deg, #0F2557 50%, #C49A2C 50%)',
  },
  emerald: {
    id: 'emerald',
    labelKm: 'បៃតងអង្គរ',
    labelEn: 'Angkor Emerald',
    primary: '#064E3B',
    primaryDark: '#043427',
    primarySoft: '#ECFDF5',
    gold: '#C49A2C',
    goldBright: '#E7C86E',
    goldDark: '#8A6612',
    paperOuter: '#F1F5EE',
    paperInner: '#FCFEFB',
    accentText: '#065F46',
    metricBg: '#F5FAF6',
    swatchBg: 'linear-gradient(135deg, #064E3B 50%, #C49A2C 50%)',
  },
  classic: {
    id: 'classic',
    labelKm: 'ខៀវសិក្សា',
    labelEn: 'Classic Academic',
    primary: '#1E3A8A',
    primaryDark: '#172554',
    primarySoft: '#EFF6FF',
    gold: '#B89135',
    goldBright: '#DFBE6B',
    goldDark: '#7C5E1A',
    paperOuter: '#F2F5FA',
    paperInner: '#FFFFFF',
    accentText: '#1D4ED8',
    metricBg: '#F8FAFC',
    swatchBg: 'linear-gradient(135deg, #1E3A8A 50%, #B89135 50%)',
  },
};

const THEME_STORAGE_KEY = 'sastratype_cert_theme_v1';
const INSTRUCTOR_STORAGE_KEY = 'sastratype_cert_instructor_v1';

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/** Ornamental Cambodian Kbach-inspired corner flourish SVG */
const CornerKbach: React.FC<{
  className?: string;
  gold: string;
  primary: string;
  flipX?: boolean;
  flipY?: boolean;
}> = ({ className = '', gold, primary, flipX = false, flipY = false }) => {
  const sx = flipX ? -1 : 1;
  const sy = flipY ? -1 : 1;
  return (
    <svg
      viewBox="0 0 96 96"
      className={className}
      style={{ transform: `scale(${sx}, ${sy})` }}
      aria-hidden="true"
    >
      {/* Outer angled bracket */}
      <path d="M6 6 H58 L50 14 H14 V50 L6 58 Z" fill={primary} opacity="0.92" />
      {/* Gold filigree frame corner */}
      <path
        d="M12 12 H76 M12 12 V76"
        stroke={gold}
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Inner curved lotus scroll */}
      <path
        d="M16 42 C16 24, 24 16, 42 16 C32 22, 22 32, 16 42 Z"
        fill={gold}
      />
      <path
        d="M22 64 C22 44, 34 32, 48 28 C36 30, 30 36, 28 48 C30 36, 36 28, 64 22"
        stroke={gold}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      {/* Corner diamond jewel */}
      <polygon points="24,18 30,24 24,30 18,24" fill={primary} stroke={gold} strokeWidth="1.5" />
      <circle cx="24" cy="24" r="2.2" fill={gold} />
      {/* Delicate outer finial dots */}
      <circle cx="80" cy="12" r="2.6" fill={gold} />
      <circle cx="12" cy="80" r="2.6" fill={gold} />
      <circle cx="48" cy="20" r="1.8" fill={gold} opacity="0.85" />
      <circle cx="20" cy="48" r="1.8" fill={gold} opacity="0.85" />
    </svg>
  );
};

/** Centered Golden Lotus Crest & Divider */
const LotusEmblem: React.FC<{ gold: string; goldBright: string; primary: string }> = ({
  gold,
  goldBright,
  primary,
}) => (
  <svg viewBox="0 0 240 44" className="mx-auto h-8 w-44 sm:h-9 sm:w-52" aria-hidden="true">
    <defs>
      <linearGradient id="certGoldGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor={goldBright} />
        <stop offset="55%" stopColor={gold} />
        <stop offset="100%" stopColor={goldBright} />
      </linearGradient>
    </defs>
    {/* Left & right ornamental lines */}
    <line x1="8" y1="26" x2="84" y2="26" stroke="url(#certGoldGrad)" strokeWidth="1.5" />
    <line x1="156" y1="26" x2="232" y2="26" stroke="url(#certGoldGrad)" strokeWidth="1.5" />
    <polygon points="84,26 90,22 96,26 90,30" fill={gold} />
    <polygon points="144,26 150,22 156,26 150,30" fill={gold} />
    {/* Stylized Khmer Lotus Crown */}
    <path d="M120 4 C114 14, 113 21, 120 31 C127 21, 126 14, 120 4 Z" fill="url(#certGoldGrad)" />
    <path d="M117 29 C108 25, 102 18, 101 11 C108 14, 114 20, 117 29 Z" fill={gold} opacity="0.92" />
    <path d="M123 29 C132 25, 138 18, 139 11 C132 14, 126 20, 123 29 Z" fill={gold} opacity="0.92" />
    <path d="M114 31 C105 31, 96 27, 94 21 C102 22, 109 25, 114 31 Z" fill={primary} opacity="0.88" />
    <path d="M126 31 C135 31, 144 27, 146 21 C138 22, 131 25, 126 31 Z" fill={primary} opacity="0.88" />
    <path d="M106 34 Q120 39 134 34" stroke={gold} strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <circle cx="120" cy="36.5" r="2" fill={gold} />
  </svg>
);

/** Embossed Scalloped Gold Foil Rosette Seal with Ribbon Tails */
const GoldRosetteSeal: React.FC<{
  theme: CertificateTheme;
  certificateCode: string;
}> = ({ theme, certificateCode }) => {
  // Build 18-point scalloped rosette star path
  const points: string[] = [];
  const cx = 56;
  const cy = 48;
  const total = 36;
  for (let i = 0; i < total; i++) {
    const angle = (Math.PI * 2 * i) / total - Math.PI / 2;
    const r = i % 2 === 0 ? 41 : 34;
    points.push(`${(cx + Math.cos(angle) * r).toFixed(1)},${(cy + Math.sin(angle) * r).toFixed(1)}`);
  }

  return (
    <svg viewBox="0 0 112 118" className="h-[74px] w-[70px] sm:h-[86px] sm:w-[82px]" aria-hidden="true">
      <defs>
        <linearGradient id={`sealFoil-${theme.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={theme.goldBright} />
          <stop offset="48%" stopColor={theme.gold} />
          <stop offset="100%" stopColor={theme.goldDark} />
        </linearGradient>
      </defs>
      {/* Hanging ribbon tails */}
      <polygon points="36,78 52,78 44,114 36,106 28,114" fill={theme.primary} />
      <polygon points="60,78 76,78 84,114 76,106 68,114" fill={theme.primaryDark} />
      <polygon points="36,78 52,78 44,110 36,103 28,110" fill="none" stroke={theme.gold} strokeWidth="1" opacity="0.65" />
      <polygon points="60,78 76,78 84,110 76,103 68,110" fill="none" stroke={theme.gold} strokeWidth="1" opacity="0.65" />
      {/* Scalloped gold rosette */}
      <polygon
        points={points.join(' ')}
        fill={`url(#sealFoil-${theme.id})`}
        stroke={theme.goldDark}
        strokeWidth="1"
      />
      {/* Inner recessed rings */}
      <circle cx={cx} cy={cy} r="29" fill={theme.primary} stroke={theme.goldBright} strokeWidth="2" />
      <circle cx={cx} cy={cy} r="24.5" fill="none" stroke={theme.goldBright} strokeWidth="0.8" strokeDasharray="2 2" />
      {/* Seal Typography */}
      <text
        x={cx}
        y={cy - 2}
        textAnchor="middle"
        fill={theme.goldBright}
        fontSize="10.5"
        fontWeight="700"
        fontFamily='"Kantumruy Pro", "Noto Serif Khmer", sans-serif'
      >
        សាស្ត្រា
      </text>
      <text
        x={cx}
        y={cy + 10.5}
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="6.4"
        fontWeight="600"
        fontFamily='"IBM Plex Mono", monospace'
        letterSpacing="0.15"
      >
        {certificateCode}
      </text>
    </svg>
  );
};

/** Helper to draw Kbach corner ornament on 2D export canvas */
function drawCanvasCornerKbach(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sx: number,
  sy: number,
  gold: string,
  primary: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);

  // Outer bracket
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(118, 0);
  ctx.lineTo(100, 18);
  ctx.lineTo(18, 18);
  ctx.lineTo(18, 100);
  ctx.lineTo(0, 118);
  ctx.closePath();
  ctx.fill();

  // Gold filigree corner bars
  ctx.strokeStyle = gold;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(14, 152);
  ctx.lineTo(14, 14);
  ctx.lineTo(152, 14);
  ctx.stroke();

  // Inner curved lotus corner scroll
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.moveTo(22, 82);
  ctx.bezierCurveTo(22, 42, 42, 22, 82, 22);
  ctx.bezierCurveTo(60, 36, 36, 60, 22, 82);
  ctx.closePath();
  ctx.fill();

  // Flowing scroll curve
  ctx.strokeStyle = gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(36, 128);
  ctx.bezierCurveTo(36, 86, 60, 62, 92, 54);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(128, 36);
  ctx.bezierCurveTo(86, 36, 62, 60, 54, 92);
  ctx.stroke();

  // Corner jewel diamond
  ctx.fillStyle = primary;
  ctx.strokeStyle = gold;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(42, 28);
  ctx.lineTo(56, 42);
  ctx.lineTo(42, 56);
  ctx.lineTo(28, 42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.arc(42, 42, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Terminal gold dots
  for (const [dx, dy, r] of [
    [164, 14, 5],
    [14, 164, 5],
    [98, 34, 3.5],
    [34, 98, 3.5],
  ]) {
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  uiLang,
  session,
  initialStudentName,
  initialSchoolName,
  onUpdateProfileNames,
  onClose,
}) => {
  const km = uiLang === 'km';
  const defaultStudentLabel = km ? 'សិស្សហ្វឹកហាត់វាយអក្សរ' : 'Typing Student';
  const defaultSchoolLabel = km
    ? 'មជ្ឈមណ្ឌលបណ្តុះបណ្តាល អ អិល ស៊ី'
    : 'RLC Training Center';

  const [studentName, setStudentName] = useState<string>(initialStudentName || '');
  const [schoolName, setSchoolName] = useState<string>(initialSchoolName || '');
  const [instructorName, setInstructorName] = useState<string>(() => {
    try {
      return window.localStorage.getItem(INSTRUCTOR_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [themeId, setThemeId] = useState<CertificateThemeId>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY) as CertificateThemeId | null;
      if (saved && saved in CERTIFICATE_THEMES) return saved;
    } catch {
      // ignore storage errors
    }
    return 'royal';
  });
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const studentInputRef = useRef<HTMLInputElement | null>(null);

  const theme = CERTIFICATE_THEMES[themeId];

  useEffect(() => {
    setStudentName(initialStudentName || '');
  }, [initialStudentName]);

  useEffect(() => {
    setSchoolName(initialSchoolName || '');
  }, [initialSchoolName]);

  const handleThemeChange = (nextTheme: CertificateThemeId) => {
    setThemeId(nextTheme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // ignore
    }
  };

  const handleInstructorChange = (val: string) => {
    setInstructorName(val);
    try {
      window.localStorage.setItem(INSTRUCTOR_STORAGE_KEY, val);
    } catch {
      // ignore
    }
  };

  const displayStudentName = studentName.trim() || defaultStudentLabel;
  const displaySchoolName = schoolName.trim() || defaultSchoolLabel;
  const displaySignatory = instructorName.trim() || displaySchoolName;

  const formattedDate = useMemo(() => {
    return new Date(session.timestamp).toLocaleDateString(km ? 'km-KH' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }, [session.timestamp, km]);

  const certificateCode = useMemo(() => {
    return `ST-${session.timestamp.toString(36).toUpperCase().slice(-6)}`;
  }, [session.timestamp]);

  // Real achievement distinction strictly based on actual session performance
  const distinction = useMemo(() => {
    if (session.accuracy >= 98 && session.wpm >= 35) {
      return {
        km: 'ដោយកិត្តិយសពិសេស',
        en: 'With Highest Distinction',
      };
    }
    if (session.accuracy >= 95) {
      return {
        km: 'ដោយកិត្តិយស',
        en: 'With Distinction',
      };
    }
    return {
      km: 'ដោយជោគជ័យ',
      en: 'Successfully Completed',
    };
  }, [session.accuracy, session.wpm]);

  const handleNameChange = (nextStudent: string, nextSchool: string) => {
    setStudentName(nextStudent);
    setSchoolName(nextSchool);
    onUpdateProfileNames(nextStudent, nextSchool);
  };

  const handleDownloadPng = async () => {
    setIsExporting(true);
    try {
      if (document.fonts) {
        await Promise.allSettled([
          document.fonts.load('400 44px "Moul"'),
          document.fonts.load('700 48px "Noto Serif Khmer"'),
          document.fonts.load('700 44px "Playfair Display"'),
          document.fonts.ready,
        ]);
      }

      const canvas = document.createElement('canvas');
      canvas.width = 1600;
      canvas.height = 1130;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Soft cotton parchment radial vignette
      const bgGrad = ctx.createRadialGradient(800, 565, 160, 800, 565, 980);
      bgGrad.addColorStop(0, theme.paperInner);
      bgGrad.addColorStop(1, theme.paperOuter);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Outer deep theme border
      ctx.strokeStyle = theme.primary;
      ctx.lineWidth = 24;
      ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

      // Gold metallic separator rule
      const goldGrad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      goldGrad.addColorStop(0, theme.goldBright);
      goldGrad.addColorStop(0.5, theme.gold);
      goldGrad.addColorStop(1, theme.goldBright);

      ctx.strokeStyle = goldGrad;
      ctx.lineWidth = 4;
      ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);

      ctx.strokeStyle = theme.gold;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(62, 62, canvas.width - 124, canvas.height - 124);

      // 4 Ornamental Cambodian Kbach corner flourishes
      drawCanvasCornerKbach(ctx, 48, 48, 1, 1, theme.gold, theme.primary);
      drawCanvasCornerKbach(ctx, canvas.width - 48, 48, -1, 1, theme.gold, theme.primary);
      drawCanvasCornerKbach(ctx, 48, canvas.height - 48, 1, -1, theme.gold, theme.primary);
      drawCanvasCornerKbach(ctx, canvas.width - 48, canvas.height - 48, -1, -1, theme.gold, theme.primary);

      // Top & bottom midpoint gold diamonds
      for (const dy of [62, canvas.height - 62]) {
        ctx.fillStyle = theme.gold;
        ctx.beginPath();
        ctx.moveTo(800, dy - 7);
        ctx.lineTo(812, dy);
        ctx.lineTo(800, dy + 7);
        ctx.lineTo(788, dy);
        ctx.closePath();
        ctx.fill();
      }

      ctx.textAlign = 'center';

      // Institutional Name Header
      ctx.fillStyle = theme.primary;
      ctx.font = '600 24px "Kantumruy Pro", "Noto Serif Khmer", sans-serif';
      ctx.fillText(displaySchoolName, 800, 128, 1080);

      // Lotus Emblem (Canvas)
      ctx.strokeStyle = goldGrad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(540, 166);
      ctx.lineTo(724, 166);
      ctx.moveTo(876, 166);
      ctx.lineTo(1060, 166);
      ctx.stroke();

      ctx.fillStyle = theme.gold;
      // Central lotus petal
      ctx.beginPath();
      ctx.moveTo(800, 136);
      ctx.bezierCurveTo(788, 152, 788, 162, 800, 178);
      ctx.bezierCurveTo(812, 162, 812, 152, 800, 136);
      ctx.fill();
      // Side lotus petals
      ctx.beginPath();
      ctx.moveTo(794, 174);
      ctx.bezierCurveTo(778, 168, 768, 156, 766, 146);
      ctx.bezierCurveTo(778, 150, 788, 160, 794, 174);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(806, 174);
      ctx.bezierCurveTo(822, 168, 832, 156, 834, 146);
      ctx.bezierCurveTo(822, 150, 812, 160, 806, 174);
      ctx.fill();
      // Outer diamonds
      for (const lx of [736, 864]) {
        ctx.beginPath();
        ctx.moveTo(lx, 160);
        ctx.lineTo(lx + 10, 166);
        ctx.lineTo(lx, 172);
        ctx.lineTo(lx - 10, 166);
        ctx.closePath();
        ctx.fill();
      }

      // Main Ceremonial Title (Khmer Moul font!)
      ctx.fillStyle = theme.primary;
      ctx.font = '400 44px "Moul", "Noto Serif Khmer", serif';
      ctx.fillText(km ? 'វិញ្ញាបនបត្របញ្ជាក់ការសិក្សា' : 'Certificate of Achievement', 800, 246, 1180);

      // Subtitle in refined English serif
      ctx.fillStyle = theme.goldDark;
      ctx.font = '600 22px "Playfair Display", "Noto Serif Khmer", serif';
      ctx.fillText(
        km ? 'Certificate of Achievement  ·  Sela Typing Studio' : 'Khmer & English Unicode Typing  ·  Sela Typing Studio',
        800,
        292,
        1100
      );

      // Presented to phrase
      ctx.fillStyle = '#475569';
      ctx.font = '500 23px "Noto Serif Khmer", "Kantumruy Pro", serif';
      ctx.fillText(
        km ? 'សូមប្រគល់វិញ្ញាបនបត្រនេះជូន' : 'This certificate is proudly presented to',
        800,
        358,
        1040
      );

      // Student Name (prominent, generous vertical clearance for Khmer glyphs)
      ctx.fillStyle = theme.accentText;
      ctx.font = '700 56px "Noto Serif Khmer", "Plus Jakarta Sans", serif';
      ctx.fillText(displayStudentName, 800, 444, 1140);

      // Tapered Gold Flourish Underline
      const lineGrad = ctx.createLinearGradient(390, 472, 1210, 472);
      lineGrad.addColorStop(0, 'transparent');
      lineGrad.addColorStop(0.2, theme.gold);
      lineGrad.addColorStop(0.5, theme.goldBright);
      lineGrad.addColorStop(0.8, theme.gold);
      lineGrad.addColorStop(1, 'transparent');
      ctx.strokeStyle = lineGrad;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(390, 472);
      ctx.lineTo(1210, 472);
      ctx.stroke();

      ctx.fillStyle = theme.gold;
      ctx.beginPath();
      ctx.moveTo(800, 465);
      ctx.lineTo(809, 472);
      ctx.lineTo(800, 479);
      ctx.lineTo(791, 472);
      ctx.closePath();
      ctx.fill();

      // Achievement & Lesson Description
      ctx.fillStyle = '#475569';
      ctx.font = '500 22px "Noto Serif Khmer", "Kantumruy Pro", serif';
      ctx.fillText(
        km
          ? `ដែលបានបញ្ចប់មេរៀនវាយអក្សរយូនីកូដ${distinction.km}`
          : `for having completed the bilingual typing lesson — ${distinction.en}`,
        800,
        526,
        1180
      );

      ctx.fillStyle = theme.primaryDark;
      ctx.font = '700 34px "Noto Serif Khmer", "Battambang", serif';
      ctx.fillText(session.lessonTitleKm, 800, 588, 1200);

      ctx.fillStyle = '#64748B';
      ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
      const titleLines = wrapCanvasText(ctx, session.lessonTitle, 980).slice(0, 2);
      titleLines.forEach((line, idx) => {
        ctx.fillText(line, 800, 628 + idx * 30, 1140);
      });

      // Refined 3-Column Metrics Box
      const boxY = 696;
      const boxW = 1080;
      const boxX = (1600 - boxW) / 2;
      ctx.fillStyle = theme.metricBg;
      ctx.fillRect(boxX, boxY, boxW, 152);
      ctx.strokeStyle = theme.gold;
      ctx.lineWidth = 2;
      ctx.strokeRect(boxX, boxY, boxW, 152);

      // Inner accent hairline around metrics box
      ctx.strokeStyle = theme.primary;
      ctx.globalAlpha = 0.16;
      ctx.lineWidth = 1;
      ctx.strokeRect(boxX + 6, boxY + 6, boxW - 12, 140);
      ctx.globalAlpha = 1;

      const metrics = [
        {
          label: km ? 'ល្បឿនវាយអក្សរ' : 'Typing Speed',
          value: `${session.wpm} WPM`,
          sub: `${session.cpm} ${km ? 'តួ/នាទី' : 'CPM'}`,
          color: theme.accentText,
        },
        {
          label: km ? 'ភាពត្រឹមត្រូវ' : 'Accuracy',
          value: `${session.accuracy}%`,
          sub: `${session.errorCount} ${km ? 'កំហុស' : 'errors'}`,
          color: '#047857',
        },
        {
          label: km ? 'ចំនួនព្យាង្គ/តួ' : 'Clusters Typed',
          value: `${session.clustersCompleted}`,
          sub: `${session.elapsedSeconds}s ${km ? 'ថិរវេលា' : 'duration'}`,
          color: theme.primaryDark,
        },
      ];

      metrics.forEach((m, idx) => {
        const cx = boxX + (boxW / 3) * idx + boxW / 6;
        if (idx > 0) {
          ctx.strokeStyle = theme.gold;
          ctx.globalAlpha = 0.4;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(boxX + (boxW / 3) * idx, boxY + 26);
          ctx.lineTo(boxX + (boxW / 3) * idx, boxY + 126);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = '#64748B';
        ctx.font = '600 18px "Kantumruy Pro", "Plus Jakarta Sans", sans-serif';
        ctx.fillText(m.label, cx, boxY + 44, 300);

        ctx.fillStyle = m.color;
        ctx.font = '700 42px "IBM Plex Mono", monospace';
        ctx.fillText(m.value, cx, boxY + 96, 310);

        ctx.fillStyle = '#64748B';
        ctx.font = '500 17px "IBM Plex Mono", "Kantumruy Pro", sans-serif';
        ctx.fillText(m.sub, cx, boxY + 128, 300);
      });

      // Footer Signature Blocks
      ctx.fillStyle = theme.primaryDark;
      ctx.font = '600 22px "Noto Serif Khmer", "Kantumruy Pro", serif';
      ctx.fillText(displaySignatory, 405, 956, 460);
      ctx.fillText(formattedDate, 1195, 956, 460);

      ctx.strokeStyle = theme.gold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(225, 976);
      ctx.lineTo(585, 976);
      ctx.moveTo(1015, 976);
      ctx.lineTo(1375, 976);
      ctx.stroke();

      ctx.fillStyle = '#64748B';
      ctx.font = '500 18px "Kantumruy Pro", "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        km ? 'នាយកមជ្ឈមណ្ឌល / គ្រូបង្រៀន' : 'Director / Instructor',
        405,
        1010,
        460
      );
      ctx.fillText(km ? 'កាលបរិច្ឆេទបញ្ចប់' : 'Date of Completion', 1195, 1010, 460);

      // Ceremonial Gold Rosette Seal with Ribbon Tails
      const sx = 800;
      const sy = 950;
      // Ribbon tails
      ctx.fillStyle = theme.primary;
      ctx.beginPath();
      ctx.moveTo(sx - 28, sy + 28);
      ctx.lineTo(sx - 4, sy + 28);
      ctx.lineTo(sx - 18, sy + 94);
      ctx.lineTo(sx - 30, sy + 82);
      ctx.lineTo(sx - 42, sy + 94);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = theme.primaryDark;
      ctx.beginPath();
      ctx.moveTo(sx + 4, sy + 28);
      ctx.lineTo(sx + 28, sy + 28);
      ctx.lineTo(sx + 42, sy + 94);
      ctx.lineTo(sx + 30, sy + 82);
      ctx.lineTo(sx + 18, sy + 94);
      ctx.closePath();
      ctx.fill();

      // 18-point scalloped foil star
      const sealGrad = ctx.createLinearGradient(sx - 56, sy - 56, sx + 56, sy + 56);
      sealGrad.addColorStop(0, theme.goldBright);
      sealGrad.addColorStop(0.5, theme.gold);
      sealGrad.addColorStop(1, theme.goldDark);
      ctx.fillStyle = sealGrad;
      ctx.strokeStyle = theme.goldDark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 36; i++) {
        const angle = (Math.PI * 2 * i) / 36 - Math.PI / 2;
        const r = i % 2 === 0 ? 58 : 48;
        const px = sx + Math.cos(angle) * r;
        const py = sy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner seal circle
      ctx.beginPath();
      ctx.arc(sx, sy, 42, 0, Math.PI * 2);
      ctx.fillStyle = theme.primary;
      ctx.fill();
      ctx.strokeStyle = theme.goldBright;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.beginPath();
      ctx.setLineDash([3, 3]);
      ctx.arc(sx, sy, 35, 0, Math.PI * 2);
      ctx.strokeStyle = theme.goldBright;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = theme.goldBright;
      ctx.font = '700 17px "Kantumruy Pro", "Noto Serif Khmer", sans-serif';
      ctx.fillText('សាស្ត្រា', sx, sy - 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 10.5px "IBM Plex Mono", monospace';
      ctx.fillText(certificateCode, sx, sy + 15, 62);

      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      const safeName =
        studentName
          .trim()
          .replace(/[<>:"/\\|?*\u0000-\u001F]+/g, '')
          .replace(/\s+/g, '-')
          .slice(0, 60) || 'student';
      link.download = `Sela-Typing-Certificate-${safeName}.png`;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrintPdf = () => {
    const safeTitle = km
      ? `វិញ្ញាបនបត្រ - ${displayStudentName}`
      : `Certificate - ${displayStudentName}`;
    printElementById('printable-certificate', {
      title: safeTitle,
      landscape: true,
      uiLang,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-5 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[95vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5 shadow-2xl"
      >
        {/* Controls Header */}
        <div className="print:hidden flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700 border border-amber-200/70">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="certificate-modal-title"
                className="font-khmer-ui text-base font-bold text-slate-900"
              >
                {km ? 'កម្មវិធីរៀបចំវិញ្ញាបនបត្របញ្ជាក់ការសិក្សា' : 'Certificate Studio'}
              </h2>
              <p className="font-khmer-ui text-xs text-slate-500">
                {km
                  ? 'ជ្រើសរើសរចនាបថ កែឈ្មោះសិស្ស សាលា និងគ្រូ រួចទាញយកជា PNG ឬបោះពុម្ព PDF។'
                  : 'Choose a royal theme, customize details, then download PNG or print PDF.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close certificate modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Customization Panel */}
        <div className="print:hidden mt-3 rounded-xl border border-slate-200/90 bg-slate-50/80 p-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="cert-student-name"
                className="font-khmer-ui mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-800"
              >
                <User className="h-3.5 w-3.5 text-blue-700" />
                <span>{km ? 'ឈ្មោះសិស្ស' : 'Student Name'}</span>
              </label>
              <div className="relative">
                <input
                  ref={studentInputRef}
                  id="cert-student-name"
                  type="text"
                  autoFocus
                  value={studentName}
                  onChange={(e) => handleNameChange(e.target.value, schoolName)}
                  placeholder={km ? 'វាយឈ្មោះពេញសិស្ស...' : 'Full student name...'}
                  className="font-khmer-ui w-full rounded-lg border border-slate-300 bg-white px-3 py-2 pr-8 text-sm font-medium text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
                {studentName && (
                  <button
                    type="button"
                    onClick={() => {
                      handleNameChange('', schoolName);
                      studentInputRef.current?.focus();
                    }}
                    aria-label={km ? 'សម្អាតឈ្មោះសិស្ស' : 'Clear student name'}
                    className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="cert-school-name"
                className="font-khmer-ui mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700"
              >
                <Building2 className="h-3.5 w-3.5 text-slate-500" />
                <span>{km ? 'សាលា / មជ្ឈមណ្ឌល' : 'School / Center'}</span>
              </label>
              <div className="relative">
                <input
                  id="cert-school-name"
                  type="text"
                  value={schoolName}
                  onChange={(e) => handleNameChange(studentName, e.target.value)}
                  placeholder={km ? 'ឧ. មជ្ឈមណ្ឌល អ អិល ស៊ី' : 'e.g. RLC Training Center'}
                  className="font-khmer-ui w-full rounded-lg border border-slate-300 bg-white px-3 py-2 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
                {schoolName && (
                  <button
                    type="button"
                    onClick={() => handleNameChange(studentName, '')}
                    aria-label={km ? 'សម្អាតឈ្មោះសាលា' : 'Clear school name'}
                    className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="cert-instructor-name"
                className="font-khmer-ui mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700"
              >
                <PenTool className="h-3.5 w-3.5 text-slate-500" />
                <span>{km ? 'គ្រូបង្រៀន / ហត្ថលេខា' : 'Instructor / Signatory'}</span>
              </label>
              <div className="relative">
                <input
                  id="cert-instructor-name"
                  type="text"
                  value={instructorName}
                  onChange={(e) => handleInstructorChange(e.target.value)}
                  placeholder={km ? 'ឧ. លោកគ្រូ សុខ ដារ៉ា' : 'e.g. Mr. Sok Dara'}
                  className="font-khmer-ui w-full rounded-lg border border-slate-300 bg-white px-3 py-2 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
                {instructorName && (
                  <button
                    type="button"
                    onClick={() => handleInstructorChange('')}
                    aria-label={km ? 'សម្អាតឈ្មោះគ្រូ' : 'Clear instructor name'}
                    className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Theme Selector Row */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-khmer-ui mr-1 text-xs font-medium text-slate-600">
                {km ? 'រចនាបថ៖' : 'Style:'}
              </span>
              {(Object.values(CERTIFICATE_THEMES) as CertificateTheme[]).map((t) => {
                const active = t.id === themeId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleThemeChange(t.id)}
                    className={`font-khmer-ui inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-white/60"
                      style={{ background: t.swatchBg }}
                    />
                    <span>{km ? t.labelKm : t.labelEn}</span>
                  </button>
                );
              })}
            </div>
            <span className="font-khmer-ui text-[11px] text-slate-500">
              {km
                ? 'ចុចលើឈ្មោះសិស្សលើសញ្ញាបត្រ ដើម្បីកែប្រែភ្លាមៗ'
                : 'Click the student name on the certificate to edit'}
            </span>
          </div>
        </div>

        {/* Live Prestigious Certificate Preview */}
        <div className="mt-3 rounded-xl bg-slate-200/70 p-2 sm:p-3 print:m-0 print:bg-white print:p-0">
          <div
            id="printable-certificate"
            className="relative mx-auto flex aspect-[1600/1130] w-full max-w-[740px] flex-col overflow-hidden shadow-lg print:max-w-none print:shadow-none"
            style={{
              background: `radial-gradient(circle at 50% 48%, ${theme.paperInner} 15%, ${theme.paperOuter} 100%)`,
              border: `10px solid ${theme.primary}`,
              padding: '8px',
            }}
          >
            {/* Outer Gold Foil Line */}
            <div
              className="relative flex flex-1 flex-col justify-between"
              style={{
                border: `2.5px solid ${theme.gold}`,
                padding: '6px',
              }}
            >
              {/* Inner Hairline Frame */}
              <div
                className="relative flex flex-1 flex-col justify-between px-6 py-4 text-center sm:px-12 sm:py-6"
                style={{
                  border: `1px solid ${theme.gold}`,
                }}
              >
                {/* Four Ornamental Khmer Kbach Corners */}
                <CornerKbach
                  gold={theme.gold}
                  primary={theme.primary}
                  className="pointer-events-none absolute -top-2 -left-2 h-14 w-14 sm:h-20 sm:w-20"
                />
                <CornerKbach
                  gold={theme.gold}
                  primary={theme.primary}
                  flipX
                  className="pointer-events-none absolute -top-2 -right-2 h-14 w-14 sm:h-20 sm:w-20"
                />
                <CornerKbach
                  gold={theme.gold}
                  primary={theme.primary}
                  flipY
                  className="pointer-events-none absolute -bottom-2 -left-2 h-14 w-14 sm:h-20 sm:w-20"
                />
                <CornerKbach
                  gold={theme.gold}
                  primary={theme.primary}
                  flipX
                  flipY
                  className="pointer-events-none absolute -right-2 -bottom-2 h-14 w-14 sm:h-20 sm:w-20"
                />

                {/* Top & Bottom Center Gold Diamond Finials */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-[5px] left-1/2 h-2 w-2 -translate-x-1/2 rotate-45"
                  style={{ backgroundColor: theme.gold }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-[5px] left-1/2 h-2 w-2 -translate-x-1/2 rotate-45"
                  style={{ backgroundColor: theme.gold }}
                />

                {/* 1. Institutional Header & Ceremonial Title */}
                <div className="pt-1 sm:pt-2">
                  <div
                    className="font-khmer-ui text-xs font-semibold tracking-wide sm:text-sm"
                    style={{ color: theme.primary }}
                  >
                    {displaySchoolName}
                  </div>
                  <LotusEmblem
                    gold={theme.gold}
                    goldBright={theme.goldBright}
                    primary={theme.primary}
                  />
                  <h3
                    className="font-khmer-moul mt-0.5 text-lg leading-[1.6] sm:text-2xl"
                    style={{ color: theme.primary }}
                  >
                    {km ? 'វិញ្ញាបនបត្របញ្ជាក់ការសិក្សា' : 'Certificate of Achievement'}
                  </h3>
                  <div
                    className="font-cert-serif text-[11px] font-semibold tracking-wide sm:text-xs"
                    style={{ color: theme.goldDark }}
                  >
                    {km
                      ? 'Certificate of Achievement · Sela Typing Studio'
                      : 'Khmer & English Unicode Typing · Sela Typing Studio'}
                  </div>
                </div>

                {/* 2. Recipient Name & Lesson Title */}
                <div className="my-auto py-0.5">
                  <div className="font-khmer-serif text-[11px] text-slate-600 sm:text-xs">
                    {km ? 'សូមប្រគល់វិញ្ញាបនបត្រនេះជូន' : 'This certificate is proudly presented to'}
                  </div>

                  <button
                    type="button"
                    onClick={() => studentInputRef.current?.focus()}
                    title={km ? 'ចុចដើម្បីកែឈ្មោះសិស្ស' : 'Click to edit student name'}
                    className="font-khmer-serif mx-auto mt-0.5 block max-w-[85%] rounded-lg px-4 py-0.5 text-2xl font-bold leading-[1.5] transition-opacity hover:opacity-80 sm:text-3xl print:p-0"
                    style={{ color: theme.accentText }}
                  >
                    {displayStudentName}
                  </button>

                  {/* Tapered Gold Flourish Underline */}
                  <div className="mx-auto mt-0.5 flex w-3/4 max-w-md items-center justify-center">
                    <div
                      className="h-[1.5px] flex-1"
                      style={{
                        background: `linear-gradient(to right, transparent, ${theme.gold})`,
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="mx-2 h-1.5 w-1.5 rotate-45"
                      style={{ backgroundColor: theme.gold }}
                    />
                    <div
                      className="h-[1.5px] flex-1"
                      style={{
                        background: `linear-gradient(to left, transparent, ${theme.gold})`,
                      }}
                    />
                  </div>

                  <div className="font-khmer-serif mt-1.5 text-[11px] text-slate-600 sm:text-xs">
                    {km
                      ? `ដែលបានបញ្ចប់មេរៀនវាយអក្សរយូនីកូដ${distinction.km}`
                      : `for having completed the bilingual typing lesson — ${distinction.en}`}
                  </div>
                  <div
                    className="font-khmer-serif mt-0.5 text-base font-bold leading-[1.45] sm:text-xl"
                    style={{ color: theme.primaryDark }}
                  >
                    {session.lessonTitleKm}
                  </div>
                  <div className="text-[11px] font-medium text-slate-500">
                    {session.lessonTitle}
                  </div>
                </div>

                {/* 3. Refined Metrics Band */}
                <div
                  className="mx-auto grid w-full max-w-lg grid-cols-3 border py-1.5 sm:py-2"
                  style={{
                    backgroundColor: theme.metricBg,
                    borderColor: theme.gold,
                    outline: `1px solid ${theme.primary}22`,
                    outlineOffset: '-4px',
                  }}
                >
                  <div className="px-2">
                    <div className="font-khmer-ui text-[10px] font-semibold text-slate-500">
                      {km ? 'ល្បឿនវាយអក្សរ' : 'Typing Speed'}
                    </div>
                    <div
                      className="mt-0.5 font-mono text-base font-bold tabular-nums sm:text-xl"
                      style={{ color: theme.accentText }}
                    >
                      {session.wpm} WPM
                    </div>
                    <div className="font-mono text-[10px] text-slate-500 tabular-nums">
                      {session.cpm} {km ? 'តួ/នាទី' : 'CPM'}
                    </div>
                  </div>
                  <div
                    className="border-x px-2"
                    style={{ borderColor: `${theme.gold}55` }}
                  >
                    <div className="font-khmer-ui text-[10px] font-semibold text-slate-500">
                      {km ? 'ភាពត្រឹមត្រូវ' : 'Accuracy'}
                    </div>
                    <div className="mt-0.5 font-mono text-base font-bold text-emerald-700 tabular-nums sm:text-xl">
                      {session.accuracy}%
                    </div>
                    <div className="font-mono text-[10px] text-slate-500 tabular-nums">
                      {session.errorCount} {km ? 'កំហុស' : 'errors'}
                    </div>
                  </div>
                  <div className="px-2">
                    <div className="font-khmer-ui text-[10px] font-semibold text-slate-500">
                      {km ? 'ព្យាង្គ/តួ' : 'Clusters'}
                    </div>
                    <div
                      className="mt-0.5 font-mono text-base font-bold tabular-nums sm:text-xl"
                      style={{ color: theme.primaryDark }}
                    >
                      {session.clustersCompleted}
                    </div>
                    <div className="font-mono text-[10px] text-slate-500 tabular-nums">
                      {session.elapsedSeconds}s
                    </div>
                  </div>
                </div>

                {/* 4. Signature Blocks & Gold Rosette Seal */}
                <div className="mt-2 grid grid-cols-3 items-end gap-3 pb-0.5 text-xs sm:mt-2.5 sm:gap-5">
                  <div className="pb-1">
                    <div
                      className="font-khmer-serif truncate text-xs font-semibold sm:text-sm"
                      style={{ color: theme.primaryDark }}
                    >
                      {displaySignatory}
                    </div>
                    <div
                      className="mx-auto mt-1.5 h-[1.5px] w-28 sm:w-40"
                      style={{ backgroundColor: theme.gold }}
                    />
                    <div className="font-khmer-ui mt-1 text-[10px] text-slate-500 sm:text-[11px]">
                      {km ? 'នាយកមជ្ឈមណ្ឌល / គ្រូបង្រៀន' : 'Director / Instructor'}
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-end">
                    <GoldRosetteSeal theme={theme} certificateCode={certificateCode} />
                  </div>

                  <div className="pb-1">
                    <div
                      className="font-khmer-serif text-xs font-medium sm:text-sm"
                      style={{ color: theme.primaryDark }}
                    >
                      {formattedDate}
                    </div>
                    <div
                      className="mx-auto mt-1.5 h-[1.5px] w-28 sm:w-40"
                      style={{ backgroundColor: theme.gold }}
                    />
                    <div className="font-khmer-ui mt-1 text-[10px] text-slate-500 sm:text-[11px]">
                      {km ? 'កាលបរិច្ឆេទបញ្ចប់' : 'Date of Completion'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="print:hidden mt-4 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="font-khmer-ui rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            {km ? 'បិទ' : 'Close'}
          </button>
          <button
            type="button"
            onClick={handlePrintPdf}
            className="font-khmer-ui inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>{km ? 'បោះពុម្ព / រក្សាទុក PDF' : 'Print / Save PDF'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={isExporting}
            className="font-khmer-ui inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            style={{ backgroundColor: theme.primary }}
          >
            <Download className="h-3.5 w-3.5" />
            <span>
              {isExporting
                ? km
                  ? 'កំពុងបង្កើតរូបភាព...'
                  : 'Rendering PNG...'
                : km
                ? 'ទាញយករូបភាព PNG'
                : 'Download PNG Image'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
