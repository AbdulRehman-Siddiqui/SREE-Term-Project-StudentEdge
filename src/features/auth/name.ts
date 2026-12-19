const TITLES = /^(dr|prof|mr|mrs|ms|miss|engr)\.?$/i;

/** Name parts without honorifics such as "Dr." or "Prof.". */
function nameParts(name: string): string[] {
  return name.split(/\s+/).filter((p) => p && !TITLES.test(p));
}

export function firstName(name: string): string {
  return nameParts(name)[0] ?? name;
}

export function initials(name: string): string {
  return nameParts(name)
    .filter((p) => /^[A-Za-z]/.test(p))
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
}
