/**
 * Alphabetical order in Spanish: case- and accent-insensitive ("Ácido" goes
 * with the A's) and natural for numbers ("Sesión 2" before "Sesión 10").
 */
const collator = new Intl.Collator('es', { sensitivity: 'base', numeric: true })

export function compararTexto(a: string, b: string): number {
  return collator.compare(a, b)
}

/** Sorted copy by `nombre`; the original array is left untouched. */
export function ordenarPorNombre<T extends { nombre: string }>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => compararTexto(a.nombre, b.nombre))
}

/** Sorted copy by first name, then last name (the order they are shown in). */
export function ordenarPacientes<T extends { nombre: string; apellido: string }>(
  pacientes: readonly T[],
): T[] {
  return [...pacientes].sort(
    (a, b) => compararTexto(a.nombre, b.nombre) || compararTexto(a.apellido, b.apellido),
  )
}
