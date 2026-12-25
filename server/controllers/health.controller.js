import { getHealthStatus } from '../models/health.model.js'

export function getHealth(_request, response) {
  response.status(200).json(getHealthStatus())
}
