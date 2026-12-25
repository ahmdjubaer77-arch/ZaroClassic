import { StoreSettings } from '../models/index.js'
import { httpError } from '../utils/http-error.js'

function normalizeShippingZones(value) {
  if (!Array.isArray(value) || value.length < 2 || value.length > 20) {
    throw httpError(400, 'Provide between 2 and 20 delivery zones.')
  }

  const codes = new Set()
  const assignedCities = new Set()
  let fallbackCount = 0
  let hasInsideDhaka = false
  let hasOutsideDhaka = false

  const zones = value.map((zone) => {
    const allowedKeys = [
      'code',
      'name',
      'cities',
      'deliveryFee',
      'estimatedMinDays',
      'estimatedMaxDays',
      'isFallback',
      'isActive',
    ]
    if (
      !zone ||
      typeof zone !== 'object' ||
      Array.isArray(zone) ||
      Object.keys(zone).some((key) => !allowedKeys.includes(key))
    ) {
      throw httpError(400, 'Each delivery zone contains invalid fields.')
    }

    const code = typeof zone.code === 'string' ? zone.code.trim().toLowerCase() : ''
    const name = typeof zone.name === 'string' ? zone.name.trim() : ''
    if (!/^[a-z][a-z0-9_-]{1,39}$/.test(code) || codes.has(code)) {
      throw httpError(400, 'Delivery zone codes must be unique valid identifiers.')
    }
    if (!name || name.length > 80) {
      throw httpError(400, 'Each delivery zone needs a name of at most 80 characters.')
    }
    if (
      !Number.isFinite(zone.deliveryFee) ||
      zone.deliveryFee < 0 ||
      zone.deliveryFee > 1000000
    ) {
      throw httpError(400, 'Delivery fees must be a non-negative number.')
    }
    if (
      !Number.isInteger(zone.estimatedMinDays) ||
      !Number.isInteger(zone.estimatedMaxDays) ||
      zone.estimatedMinDays < 0 ||
      zone.estimatedMaxDays < zone.estimatedMinDays ||
      zone.estimatedMaxDays > 60
    ) {
      throw httpError(400, 'Delivery estimates must be valid days between 0 and 60.')
    }
    if (!Array.isArray(zone.cities) || zone.cities.length > 200) {
      throw httpError(400, 'Each zone must contain a list of at most 200 cities.')
    }

    const cities = zone.cities.map((city) => {
      if (typeof city !== 'string' || !city.trim() || city.trim().length > 100) {
        throw httpError(400, 'Delivery zone cities must be non-empty strings.')
      }
      const cityName = city.trim().toLowerCase().replace(/\s+/g, ' ')
      if (assignedCities.has(cityName)) {
        throw httpError(400, `The city "${city.trim()}" is assigned to multiple delivery zones.`)
      }
      assignedCities.add(cityName)
      return cityName
    })

    const isFallback = zone.isFallback === true
    const isActive = zone.isActive !== false
    if (zone.isFallback !== undefined && typeof zone.isFallback !== 'boolean') {
      throw httpError(400, 'isFallback must be a boolean.')
    }
    if (zone.isActive !== undefined && typeof zone.isActive !== 'boolean') {
      throw httpError(400, 'isActive must be a boolean.')
    }
    if (isFallback) fallbackCount += 1
    if (code === 'inside_dhaka') {
      hasInsideDhaka = isActive && cities.includes('dhaka') && !isFallback
    }
    if (code === 'outside_dhaka') {
      hasOutsideDhaka = isActive && isFallback
    }
    codes.add(code)

    return {
      code,
      name,
      cities,
      deliveryFee: zone.deliveryFee,
      estimatedMinDays: zone.estimatedMinDays,
      estimatedMaxDays: zone.estimatedMaxDays,
      isFallback,
      isActive,
    }
  })

  if (fallbackCount !== 1 || !hasInsideDhaka || !hasOutsideDhaka) {
    throw httpError(
      400,
      'Configure an active Inside Dhaka zone containing Dhaka and one active Outside Dhaka fallback zone.',
    )
  }
  return zones
}

function serializeSettings(settings) {
  return {
    currency: settings.currency,
    freeShippingThreshold: settings.freeShippingThreshold,
    shippingZones: settings.shippingZones,
  }
}

export async function getShippingSettings(_request, response) {
  const settings =
    (await StoreSettings.findOne({ key: 'default' }).select(
      'currency freeShippingThreshold shippingZones',
    )) ?? new StoreSettings({ key: 'default' })

  response.json({ success: true, data: serializeSettings(settings) })
}

export async function updateShippingSettings(request, response) {
  if (
    !request.body ||
    typeof request.body !== 'object' ||
    Array.isArray(request.body) ||
    Object.keys(request.body).length !== 1 ||
    !Object.hasOwn(request.body, 'shippingZones')
  ) {
    throw httpError(400, 'Request body must contain only shippingZones.')
  }

  const shippingZones = normalizeShippingZones(request.body.shippingZones)
  const settings = await StoreSettings.findOneAndUpdate(
    { key: 'default' },
    { $set: { shippingZones } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  ).select('currency freeShippingThreshold shippingZones')

  response.json({ success: true, data: serializeSettings(settings) })
}
