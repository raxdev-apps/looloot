import type { FinishedSession } from './timer';
import { activeDayKeys, longestStreak, maxSessionsInOneDay } from './stats';

export type Tier = 'bronze' | 'silver' | 'gold' | 'legend';

export interface AchievementContext {
  /** Every finished session. */
  sessions: FinishedSession[];
  /** Lifetime earnings in the profile's current currency. */
  totalEarned: number;
  profileComplete: boolean;
  /** Toilets bought in the market. */
  ownedToilets?: string[];
  /** Reasons of wallet bonuses received ('invite', 'share'). */
  bonusReasons?: string[];
}

export interface Achievement {
  id: string;
  emoji: string;
  tier: Tier;
  title: { en: string; sl: string };
  description: { en: string; sl: string };
  /** Progress 0..1. Unlocked at 1. */
  progress: (ctx: AchievementContext) => number;
}

const ratio = (value: number, target: number) => Math.max(0, Math.min(1, value / target));
const any = (ctx: AchievementContext, fn: (s: FinishedSession) => boolean) => (ctx.sessions.some(fn) ? 1 : 0);
const hour = (s: FinishedSession) => new Date(s.startedAt).getHours();
const weekday = (s: FinishedSession) => new Date(s.startedAt).getDay();
const MIN = 60_000;

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-deposit',
    emoji: '🪙',
    tier: 'bronze',
    title: { en: 'First Deposit', sl: 'Prvi depozit' },
    description: { en: 'Finish your first paid session.', sl: 'Zaključi svojo prvo plačano sejo.' },
    progress: (c) => ratio(c.sessions.length, 1),
  },
  {
    id: 'paid-to-sit',
    emoji: '🪑',
    tier: 'bronze',
    title: { en: 'Paid to Sit', sl: 'Plačan za sedenje' },
    description: { en: 'Earn 1 unit of your currency on the throne.', sl: 'Na prestolu zasluži 1 enoto svoje valute.' },
    progress: (c) => ratio(c.totalEarned, 1),
  },
  {
    id: 'pocket-money',
    emoji: '👛',
    tier: 'bronze',
    title: { en: 'Pocket Money', sl: 'Žepnina' },
    description: { en: 'Reach 10 in lifetime toilet earnings.', sl: 'Dosezi 10 skupnega zaslužka na stranišču.' },
    progress: (c) => ratio(c.totalEarned, 10),
  },
  {
    id: 'express-lane',
    emoji: '⚡',
    tier: 'bronze',
    title: { en: 'Express Lane', sl: 'Ekspresni pas' },
    description: { en: 'Finish a session in under a minute.', sl: 'Zaključi sejo v manj kot minuti.' },
    progress: (c) => any(c, (s) => s.durationMs < MIN),
  },
  {
    id: 'strategic-pause',
    emoji: '⏸️',
    tier: 'bronze',
    title: { en: 'Strategic Pause', sl: 'Strateški premor' },
    description: { en: 'Pause and resume during a session.', sl: 'Med sejo začasno ustavi in nadaljuj.' },
    progress: (c) => any(c, (s) => s.pauses > 0),
  },
  {
    id: 'personal-brand',
    emoji: '🪪',
    tier: 'bronze',
    title: { en: 'Personal Brand', sl: 'Osebna znamka' },
    description: { en: 'Add your name and job title to your profile.', sl: 'V profil dodaj ime in naziv delovnega mesta.' },
    progress: (c) => (c.profileComplete ? 1 : 0),
  },
  {
    id: 'morning-meeting',
    emoji: '🌅',
    tier: 'bronze',
    title: { en: 'Morning Meeting', sl: 'Jutranji sestanek' },
    description: { en: 'Start a session before 9:00.', sl: 'Začni sejo pred 9. uro.' },
    progress: (c) => any(c, (s) => hour(s) < 9),
  },
  {
    id: 'business-lunch',
    emoji: '🥪',
    tier: 'bronze',
    title: { en: 'Business Lunch', sl: 'Poslovno kosilo' },
    description: { en: 'Start a session between 12:00 and 13:00.', sl: 'Začni sejo med 12. in 13. uro.' },
    progress: (c) => any(c, (s) => hour(s) === 12),
  },
  {
    id: 'monday-motivation',
    emoji: '😩',
    tier: 'bronze',
    title: { en: 'Monday Motivation', sl: 'Ponedeljkova motivacija' },
    description: { en: 'Log a session on a Monday.', sl: 'Zabeleži sejo v ponedeljek.' },
    progress: (c) => any(c, (s) => weekday(s) === 1),
  },
  {
    id: 'casual-friday',
    emoji: '🍹',
    tier: 'bronze',
    title: { en: 'Casual Friday', sl: 'Sproščen petek' },
    description: { en: 'Log a session on a Friday.', sl: 'Zabeleži sejo v petek.' },
    progress: (c) => any(c, (s) => weekday(s) === 5),
  },
  {
    id: 'night-shift',
    emoji: '🌙',
    tier: 'silver',
    title: { en: 'Night Shift', sl: 'Nočna izmena' },
    description: { en: 'Start a session after 22:00.', sl: 'Začni sejo po 22. uri.' },
    progress: (c) => any(c, (s) => hour(s) >= 22),
  },
  {
    id: 'off-the-clock',
    emoji: '🏖️',
    tier: 'silver',
    title: { en: 'Off the Clock', sl: 'Izven delovnega časa' },
    description: { en: 'Log a weekend session. Nobody is paying for this one.', sl: 'Zabeleži sejo med vikendom. Te ti nihče ne plača.' },
    progress: (c) => any(c, (s) => weekday(s) === 0 || weekday(s) === 6),
  },
  {
    id: 'hat-trick',
    emoji: '🎩',
    tier: 'silver',
    title: { en: 'Hat Trick', sl: 'Hat-trick' },
    description: { en: 'Log 3 sessions in a single day.', sl: 'V enem dnevu zabeleži 3 seje.' },
    progress: (c) => ratio(maxSessionsInOneDay(c.sessions), 3),
  },
  {
    id: 'professional-pooper',
    emoji: '💼',
    tier: 'silver',
    title: { en: 'Professional Pooper', sl: 'Profesionalni kakec' },
    description: { en: 'Complete 10 sessions.', sl: 'Zaključi 10 sej.' },
    progress: (c) => ratio(c.sessions.length, 10),
  },
  {
    id: 'like-clockwork',
    emoji: '⏰',
    tier: 'silver',
    title: { en: 'Like Clockwork', sl: 'Kot ura' },
    description: { en: 'Log sessions on 5 different days.', sl: 'Zabeleži seje v 5 različnih dneh.' },
    progress: (c) => ratio(activeDayKeys(c.sessions).size, 5),
  },
  {
    id: 'three-day-streak',
    emoji: '🔥',
    tier: 'silver',
    title: { en: 'Regular Contributor', sl: 'Reden prispevek' },
    description: { en: 'Log sessions 3 days in a row.', sl: 'Seje beleži 3 dni zapored.' },
    progress: (c) => ratio(longestStreak(c.sessions), 3),
  },
  {
    id: 'corporate-criminal',
    emoji: '🦹',
    tier: 'silver',
    title: { en: 'Corporate Criminal', sl: 'Korporativni kriminalec' },
    description: { en: 'Stretch a single session past 15 minutes.', sl: 'Eno sejo raztegni čez 15 minut.' },
    progress: (c) => any(c, (s) => s.durationMs >= 15 * MIN),
  },
  {
    id: 'executive-session',
    emoji: '🥂',
    tier: 'silver',
    title: { en: 'Executive Session', sl: 'Seja uprave' },
    description: { en: 'Earn 5 or more in a single session.', sl: 'V eni seji zasluži 5 ali več.' },
    progress: (c) => any(c, (s) => s.earned >= 5),
  },
  {
    id: 'weekly-standup',
    emoji: '📅',
    tier: 'gold',
    title: { en: 'Weekly Standup', sl: 'Tedenski sestanek' },
    description: { en: 'Log sessions 7 days in a row.', sl: 'Seje beleži 7 dni zapored.' },
    progress: (c) => ratio(longestStreak(c.sessions), 7),
  },
  {
    id: 'the-long-haul',
    emoji: '🧭',
    tier: 'gold',
    title: { en: 'The Long Haul', sl: 'Dolga pot' },
    description: { en: 'Keep a single session going for 30 minutes.', sl: 'Eno sejo podaljšaj na 30 minut.' },
    progress: (c) => any(c, (s) => s.durationMs >= 30 * MIN),
  },
  {
    id: 'golden-throne',
    emoji: '🏆',
    tier: 'gold',
    title: { en: 'Golden Throne', sl: 'Zlati prestol' },
    description: { en: 'Reach 100 in lifetime toilet earnings.', sl: 'Dosezi 100 skupnega zaslužka na stranišču.' },
    progress: (c) => ratio(c.totalEarned, 100),
  },
  {
    id: 'board-member',
    emoji: '📈',
    tier: 'gold',
    title: { en: 'Board Member', sl: 'Član uprave' },
    description: { en: 'Spend 10 paid hours on the throne in total.', sl: 'Skupaj preživi 10 plačanih ur na prestolu.' },
    progress: (c) => ratio(c.sessions.reduce((a, s) => a + s.durationMs, 0), 10 * 60 * MIN),
  },
  {
    id: 'four-figure-flush',
    emoji: '💸',
    tier: 'gold',
    title: { en: 'Four-Figure Flush', sl: 'Štirimestni splak' },
    description: { en: 'Reach 1,000 in lifetime toilet earnings.', sl: 'Dosezi 1.000 skupnega zaslužka na stranišču.' },
    progress: (c) => ratio(c.totalEarned, 1000),
  },
  {
    id: 'first-upgrade',
    emoji: '🛒',
    tier: 'silver',
    title: { en: 'Facilities Upgrade', sl: 'Prenova sanitarij' },
    description: { en: 'Buy your first toilet in the market.', sl: 'V trgovini kupi svojo prvo školjko.' },
    progress: (c) => ((c.ownedToilets?.length ?? 0) > 0 ? 1 : 0),
  },
  {
    id: 'headhunter',
    emoji: '📨',
    tier: 'bronze',
    title: { en: 'Headhunter', sl: 'Lovec na talente' },
    description: { en: 'Send LooLoot to a friend.', sl: 'Pošlji LooLoot prijatelju.' },
    progress: (c) => (c.bonusReasons?.includes('share') ? 1 : 0),
  },
  {
    id: 'referred',
    emoji: '🤝',
    tier: 'bronze',
    title: { en: 'Referred by a Friend', sl: 'Priporočil prijatelj' },
    description: { en: 'Start LooLoot through a friend’s invite link.', sl: 'Začni z LooLoot prek prijateljeve povezave.' },
    progress: (c) => (c.bonusReasons?.includes('invite') ? 1 : 0),
  },
  {
    id: 'midas-touch',
    emoji: '✨',
    tier: 'legend',
    title: { en: 'Midas Touch', sl: 'Midasov dotik' },
    description: { en: 'Own the 24K Gold Toilet.', sl: 'Postani lastnik zlate školjke 24K.' },
    progress: (c) => (c.ownedToilets?.includes('golden') ? 1 : 0),
  },
  {
    id: 'ceo-of-the-toilet',
    emoji: '👑',
    tier: 'legend',
    title: { en: 'CEO of the Toilet', sl: 'Direktor stranišča' },
    description: { en: 'Complete 100 sessions.', sl: 'Zaključi 100 sej.' },
    progress: (c) => ratio(c.sessions.length, 100),
  },
  {
    id: 'million-dollar-dump',
    emoji: '💎',
    tier: 'legend',
    title: { en: 'Million Dollar Dump', sl: 'Milijonski izpust' },
    description: { en: 'Reach 1,000,000 in lifetime toilet earnings. Good luck.', sl: 'Dosezi 1.000.000 skupnega zaslužka. Srečno.' },
    progress: (c) => ratio(c.totalEarned, 1_000_000),
  },
];

export function achievementById(id: string): Achievement | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}

/** Ids that qualify now but are not yet in `unlocked`, in list order. */
export function newlyUnlocked(ctx: AchievementContext, unlocked: Record<string, number>): string[] {
  return ACHIEVEMENTS.filter((a) => !unlocked[a.id] && a.progress(ctx) >= 1).map((a) => a.id);
}
