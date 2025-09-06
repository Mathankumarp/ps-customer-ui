import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getColorByTACOS(tacos: number): string {
  if (tacos === 0) return 'gray';
  if (tacos <= 15) return 'green';
  if (tacos <= 25) return 'orange';
  if (tacos <= 40) return 'blue';
  return 'red';
}

export function getColorByROAS(roas: number): string {
  if (roas >= 4) return 'green';
  if (roas >= 2) return 'blue';
  return 'red';
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function getChangeColor(changeType: 'increase' | 'decrease', isPositive: boolean): string {
  if (isPositive) {
    return changeType === 'increase' ? 'text-profit-green' : 'text-profit-red';
  } else {
    return changeType === 'increase' ? 'text-profit-red' : 'text-profit-green';
  }
}

export function getBadgeVariant(color: string): string {
  switch (color) {
    case 'green':
      return '!bg-profit-green/20 !text-profit-green !border-profit-green/40';
    case 'blue':
      return '!bg-profit-blue/20 !text-profit-blue !border-profit-blue/40';
    case 'orange':
      return '!bg-profit-orange/20 !text-profit-orange !border-profit-orange/40';
    case 'red':
      return '!bg-profit-red/20 !text-profit-red !border-profit-red/40';
    case 'yellow':
      return '!bg-profit-yellow/20 !text-profit-yellow !border-profit-yellow/40';
    case 'purple':
      return '!bg-profit-purple/20 !text-profit-purple !border-profit-purple/40';
    default:
      return '!bg-muted/20 !text-muted-foreground !border-muted/40';
  }
}