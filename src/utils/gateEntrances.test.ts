import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  defaultGateIdForLocation,
  gateLocationId,
  gatesForLocation,
} from './gateEntrances'
import type { GateEntrance } from '../types'

describe('gateEntrances', () => {
  const modjo = 'loc-modjo'
  const addis = 'loc-addis'

  const gates: GateEntrance[] = [
    {
      id: 'gate-addis-main',
      organizationId: 'org-1',
      name: 'Main gate — Addis',
      feeEtb: 750,
      isActive: true,
      locationId: { id: addis, name: 'Addis Ababa Central', type: 'CITY', region: 'ADDIS_ABABA' },
    },
    {
      id: 'gate-modjo-main',
      organizationId: 'org-1',
      name: 'Main gate — Modjo',
      feeEtb: 750,
      isActive: true,
      locationId: { _id: modjo, name: 'Modjo Dry Port', type: 'DRY_PORT', region: 'OROMIA' } as GateEntrance['locationId'],
    },
  ]

  it('reads gate location from populated _id', () => {
    assert.equal(gateLocationId(gates[1]), modjo)
  })

  it('scopes gates to delivery location only', () => {
    const modjoGates = gatesForLocation(gates, modjo)
    assert.equal(modjoGates.length, 1)
    assert.equal(modjoGates[0].id, 'gate-modjo-main')
  })

  it('picks main gate for the correct location', () => {
    assert.equal(defaultGateIdForLocation(gates, modjo), 'gate-modjo-main')
    assert.equal(defaultGateIdForLocation(gates, addis), 'gate-addis-main')
  })
})