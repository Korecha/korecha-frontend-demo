import { useEffect, useState } from 'react'
import { Button } from '../ui/Button'
import {
  MIMIC_PLACES,
  getMimicState,
  playMimicMovement,
  setMimicEnabled,
  setMimicPoint,
  stopMimicMovement,
  subscribeMimic,
  type MimicState,
} from '../../utils/mimicLocation'

export function DriverMimicPanel({ compact = false }: { compact?: boolean }) {
  const [mimic, setMimic] = useState<MimicState>(getMimicState)

  useEffect(() => subscribeMimic(setMimic), [])

  return (
    <div className="rounded-3xl border border-korecha-border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-slate-900">Mimic driver location</h2>
          <p className="mt-0.5 text-xs text-korecha-muted">
            Use a chosen point instead of the phone GPS. Dispatch presses and the live map follow this point.
          </p>
        </div>
        <button
          type="button"
          aria-pressed={mimic.enabled}
          aria-label="Mimic driver location"
          onClick={() => setMimicEnabled(!mimic.enabled)}
          className={`relative h-9 w-16 shrink-0 rounded-full transition-all ${
            mimic.enabled ? 'bg-korecha-primary' : 'bg-slate-200'
          }`}
        >
          <span
            className={`absolute top-1 h-7 w-7 rounded-full bg-white shadow-md transition-all ${
              mimic.enabled ? 'left-8' : 'left-1'
            }`}
          />
        </button>
      </div>

      {mimic.enabled && (
        <div className="mt-4 space-y-3">
          <p className="text-sm text-slate-700">
            Current point: {mimic.point.label} ({mimic.point.lat.toFixed(4)}, {mimic.point.lng.toFixed(4)})
          </p>
          {!compact && (
            <p className="text-xs text-korecha-muted">Click the map to place the truck, or choose a corridor point.</p>
          )}
          <div className="flex flex-wrap gap-2">
            {MIMIC_PLACES.map((place) => (
              <button
                key={place.label}
                type="button"
                onClick={() => setMimicPoint(place)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                  mimic.point.label === place.label
                    ? 'bg-korecha-primary text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {place.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              disabled={mimic.moving}
              onClick={() => playMimicMovement(MIMIC_PLACES[0], MIMIC_PLACES[1])}
            >
              {mimic.moving ? 'Moving...' : 'Play Djibouti to Modjo'}
            </Button>
            {mimic.moving && (
              <Button type="button" variant="secondary" onClick={() => stopMimicMovement()}>
                Stop
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
