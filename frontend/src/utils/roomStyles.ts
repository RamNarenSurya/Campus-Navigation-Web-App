import { RoomType } from '../types/campus';

export interface RoomTypeMeta {
  label: string;
  fill: string;
  stroke: string;
  badgeBg: string;
  badgeText: string;
}

export const ROOM_TYPE_META: Record<RoomType | 'landmark' | 'building', RoomTypeMeta> = {
  classroom: {
    label: 'Academic Hall',
    fill: '#F0F9FF',
    stroke: '#0369A1',
    badgeBg: 'bg-sky-50',
    badgeText: 'text-sky-800',
  },
  lab: {
    label: 'Laboratory',
    fill: '#FEF3C7',
    stroke: '#B45309',
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-800',
  },
  faculty: {
    label: 'Executive Office',
    fill: '#F5F3FF',
    stroke: '#6D28D9',
    badgeBg: 'bg-violet-50',
    badgeText: 'text-violet-800',
  },
  department: {
    label: 'Department Wing',
    fill: '#ECFDF5',
    stroke: '#047857',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-800',
  },
  library: {
    label: 'Library',
    fill: '#F0FDFA',
    stroke: '#0F766E',
    badgeBg: 'bg-teal-50',
    badgeText: 'text-teal-800',
  },
  cafeteria: {
    label: 'Shop / Utility',
    fill: '#FFF7ED',
    stroke: '#C2410C',
    badgeBg: 'bg-orange-50',
    badgeText: 'text-orange-800',
  },
  auditorium: {
    label: 'Gallery / Hall',
    fill: '#FDF2F8',
    stroke: '#BE185D',
    badgeBg: 'bg-pink-50',
    badgeText: 'text-pink-800',
  },
  restroom: {
    label: 'Restroom',
    fill: '#F5F5F4',
    stroke: '#78716C',
    badgeBg: 'bg-stone-100',
    badgeText: 'text-stone-700',
  },
  admin: {
    label: 'Admin Office',
    fill: '#F0FDFA',
    stroke: '#0F766E',
    badgeBg: 'bg-teal-50',
    badgeText: 'text-teal-800',
  },
  parking: {
    label: 'Parking',
    fill: '#E7E5E4',
    stroke: '#57534E',
    badgeBg: 'bg-stone-200',
    badgeText: 'text-stone-800',
  },
  emergency_exit: {
    label: 'Stairs / Connection',
    fill: '#FEF2F2',
    stroke: '#B91C1C',
    badgeBg: 'bg-red-50',
    badgeText: 'text-red-800',
  },
  entrance: {
    label: 'Access / Gate',
    fill: '#ECFDF5',
    stroke: '#15803D',
    badgeBg: 'bg-green-50',
    badgeText: 'text-green-800',
  },
  lobby: {
    label: 'Common / Water',
    fill: '#F0F9FF',
    stroke: '#0284C7',
    badgeBg: 'bg-sky-50',
    badgeText: 'text-sky-800',
  },
  landmark: {
    label: 'Campus Gate',
    fill: '#F5F5F4',
    stroke: '#18181B',
    badgeBg: 'bg-stone-100',
    badgeText: 'text-stone-900',
  },
  building: {
    label: 'Block',
    fill: '#F0FDFA',
    stroke: '#0F766E',
    badgeBg: 'bg-teal-50',
    badgeText: 'text-teal-800',
  },
};

export function getRoomMeta(type?: RoomType | 'landmark' | 'building'): RoomTypeMeta {
  if (!type) return ROOM_TYPE_META.classroom;
  return ROOM_TYPE_META[type] ?? ROOM_TYPE_META.classroom;
}
