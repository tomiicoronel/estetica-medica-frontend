import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { ordenarPacientes } from '../../lib/orden'
import type { UUID } from '../../types/api'

interface PacienteOpcion {
  id: UUID
  nombre: string
  apellido: string
}

interface SelectorPacienteProps {
  label: string
  pacientes: readonly PacienteOpcion[]
  /** Selected patient id. `''` = none. */
  value: UUID | ''
  onChange: (id: UUID) => void
  required?: boolean
  error?: string
  ayuda?: string
}

/** Lowercase without accents, so "maria" finds "María". */
function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

function nombreCompleto(p: PacienteOpcion): string {
  return `${p.nombre} ${p.apellido}`
}

function iniciales(p: PacienteOpcion): string {
  return `${p.nombre.charAt(0)}${p.apellido.charAt(0)}`.toUpperCase()
}

/**
 * Searchable patient picker in the app's style. Patients are listed in
 * alphabetical order; typing filters by first or last name.
 */
export function SelectorPaciente({
  label,
  pacientes,
  value,
  onChange,
  required,
  error,
  ayuda,
}: SelectorPacienteProps) {
  const id = useId()
  const idLista = `${id}-lista`
  const contenedor = useRef<HTMLDivElement>(null)
  const lista = useRef<HTMLUListElement>(null)
  const [abierto, setAbierto] = useState(false)
  const [busqueda, setBusqueda] = useState('')
  const [activo, setActivo] = useState(0)

  const ordenados = useMemo(() => ordenarPacientes(pacientes), [pacientes])
  const seleccionado = ordenados.find((p) => p.id === value)

  const filtrados = useMemo(() => {
    const termino = normalizar(busqueda.trim())
    if (termino === '') return ordenados
    return ordenados.filter((p) => normalizar(nombreCompleto(p)).includes(termino))
  }, [ordenados, busqueda])

  useEffect(() => {
    if (!abierto) return

    function onMouseDown(evento: MouseEvent) {
      if (!contenedor.current?.contains(evento.target as Node)) cerrar()
    }

    document.addEventListener('mousedown', onMouseDown)
    return () => document.removeEventListener('mousedown', onMouseDown)
  }, [abierto])

  // Keep the highlighted option visible while moving with the arrows.
  useEffect(() => {
    if (!abierto) return
    lista.current?.children[activo]?.scrollIntoView({ block: 'nearest' })
  }, [activo, abierto])

  function abrir() {
    const indice = filtrados.findIndex((p) => p.id === value)
    setActivo(indice >= 0 ? indice : 0)
    setAbierto(true)
  }

  function cerrar() {
    setAbierto(false)
    setBusqueda('')
  }

  function elegir(p: PacienteOpcion) {
    onChange(p.id)
    cerrar()
  }

  function buscar(texto: string) {
    setBusqueda(texto)
    setActivo(0)
    setAbierto(true)
  }

  // Escape closes the list without closing the surrounding modal, which
  // listens on `document`: stop the propagation here.
  function onKeyDown(evento: KeyboardEvent<HTMLInputElement>) {
    switch (evento.key) {
      case 'ArrowDown':
        evento.preventDefault()
        if (!abierto) abrir()
        else setActivo((i) => Math.min(i + 1, filtrados.length - 1))
        break
      case 'ArrowUp':
        evento.preventDefault()
        if (!abierto) abrir()
        else setActivo((i) => Math.max(i - 1, 0))
        break
      case 'Enter':
        if (abierto && filtrados[activo]) {
          evento.preventDefault()
          elegir(filtrados[activo])
        }
        break
      case 'Escape':
        if (abierto) {
          evento.stopPropagation()
          cerrar()
        }
        break
      case 'Tab':
        if (abierto) cerrar()
        break
    }
  }

  const idActivo = abierto && filtrados[activo] ? `${id}-op-${filtrados[activo].id}` : undefined

  return (
    <div className="flex flex-col gap-[7px]" ref={contenedor}>
      <label htmlFor={id} className="text-[13px] font-medium text-sage-800">
        {label}
        {required && <span className="ml-1 text-clay-500">*</span>}
      </label>

      <div className="relative flex">
        <input
          id={id}
          role="combobox"
          aria-expanded={abierto}
          aria-controls={idLista}
          aria-autocomplete="list"
          aria-activedescendant={idActivo}
          aria-invalid={error ? true : undefined}
          autoComplete="off"
          value={abierto ? busqueda : seleccionado ? nombreCompleto(seleccionado) : ''}
          placeholder={
            abierto && seleccionado ? nombreCompleto(seleccionado) : 'Buscá o elegí un paciente'
          }
          onChange={(e) => buscar(e.target.value)}
          onClick={() => (abierto ? cerrar() : abrir())}
          onKeyDown={onKeyDown}
          className={`w-full cursor-pointer rounded-control border bg-white py-[11px] pl-[13px] pr-11 text-sm font-normal placeholder:text-sand-500 ${
            error ? 'border-clay-400' : 'border-sand-300'
          }`}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label={abierto ? 'Cerrar lista de pacientes' : 'Abrir lista de pacientes'}
          onClick={() => (abierto ? cerrar() : abrir())}
          className="absolute inset-y-0 right-0 my-1 mr-1 flex w-9 items-center justify-center rounded-[9px] text-sand-700 transition-colors hover:bg-sage-100 hover:text-sage-800"
        >
          <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`h-4 w-4 transition-transform ${abierto ? 'rotate-180' : ''}`}
            aria-hidden="true"
          >
            <path d="M5 7.5 10 12.5 15 7.5" />
          </svg>
        </button>

        {abierto && (
          <ul
            id={idLista}
            ref={lista}
            role="listbox"
            aria-label={label}
            className="absolute left-0 right-0 top-[calc(100%+6px)] z-10 max-h-64 overflow-y-auto rounded-2xl border border-sand-200 bg-sand-50 p-1.5 shadow-lg shadow-sage-900/15"
          >
            {filtrados.length === 0 && (
              <li className="px-3 py-2.5 text-[13px] text-sand-700">
                No hay pacientes que coincidan con “{busqueda.trim()}”.
              </li>
            )}
            {filtrados.map((p, i) => {
              const esSeleccionado = p.id === value
              return (
                <li
                  key={p.id}
                  id={`${id}-op-${p.id}`}
                  role="option"
                  aria-selected={esSeleccionado}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => elegir(p)}
                  onMouseEnter={() => setActivo(i)}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-[9px] px-2.5 py-2 text-sm text-sage-800 ${
                    i === activo ? 'bg-sage-100' : ''
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage-200 text-[11px] font-semibold text-sage-800"
                  >
                    {iniciales(p)}
                  </span>
                  <span className={`flex-1 truncate ${esSeleccionado ? 'font-semibold' : ''}`}>
                    {nombreCompleto(p)}
                  </span>
                  {esSeleccionado && (
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4 shrink-0 text-sage-700"
                      aria-hidden="true"
                    >
                      <path d="M4.5 10.5 8 14l7.5-8" />
                    </svg>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {error && <span className="text-xs text-clay-700">{error}</span>}
      {!error && ayuda && <span className="text-xs text-sand-700">{ayuda}</span>}
    </div>
  )
}
