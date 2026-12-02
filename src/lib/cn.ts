export type ClassValue = string | number | bigint | boolean | null | undefined | ClassValue[];

/** Junta classes condicionais (sem dependências). */
export function cn(...classes: ClassValue[]): string {
  const out: string[] = [];
  const walk = (v: ClassValue) => {
    if (!v) return;
    if (Array.isArray(v)) v.forEach(walk);
    else if (typeof v === 'string') out.push(v);
  };
  classes.forEach(walk);
  return out.join(' ');
}
