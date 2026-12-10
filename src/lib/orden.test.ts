import { describe, expect, it } from 'vitest'
import { compararTexto, ordenarPorNombre, ordenarPacientes } from './orden'

describe('compararTexto', () => {
  it('ignora mayúsculas y tildes, como un orden alfabético en castellano', () => {
    const nombres = ['peeling', 'Ácido hialurónico', 'Botox', 'azul', 'Ñandú', 'Nariz']
    expect([...nombres].sort(compararTexto)).toEqual([
      'Ácido hialurónico',
      'azul',
      'Botox',
      'Nariz',
      'Ñandú',
      'peeling',
    ])
  })

  it('ordena los números de forma natural', () => {
    expect(['Sesión 10', 'Sesión 2', 'Sesión 1'].sort(compararTexto)).toEqual([
      'Sesión 1',
      'Sesión 2',
      'Sesión 10',
    ])
  })
})

describe('ordenarPorNombre', () => {
  it('devuelve una copia ordenada por nombre sin tocar la original', () => {
    const original = [{ nombre: 'Peeling' }, { nombre: 'botox' }, { nombre: 'Limpieza' }]
    expect(ordenarPorNombre(original).map((s) => s.nombre)).toEqual([
      'botox',
      'Limpieza',
      'Peeling',
    ])
    expect(original.map((s) => s.nombre)).toEqual(['Peeling', 'botox', 'Limpieza'])
  })
})

describe('ordenarPacientes', () => {
  it('ordena por nombre y, con el mismo nombre, por apellido', () => {
    const pacientes = [
      { nombre: 'María', apellido: 'Gómez' },
      { nombre: 'ana', apellido: 'Pérez' },
      { nombre: 'María', apellido: 'Álvarez' },
    ]
    expect(ordenarPacientes(pacientes).map((p) => `${p.nombre} ${p.apellido}`)).toEqual([
      'ana Pérez',
      'María Álvarez',
      'María Gómez',
    ])
  })
})
