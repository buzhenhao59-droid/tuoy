import request from './request'

export function getWarehouseList(params) {
  return request.get('/warehouse/warehouses/', { params })
}

export function createWarehouse(data) {
  return request.post('/warehouse/warehouses/', data)
}

export function updateWarehouse(id, data) {
  return request.patch(`/warehouse/warehouses/${id}/`, data)
}

export function deleteWarehouse(id) {
  return request.delete(`/warehouse/warehouses/${id}/`)
}

export function getLocationList(params) {
  return request.get('/warehouse/locations/', { params })
}

export function createLocation(data) {
  return request.post('/warehouse/locations/', data)
}

export function updateLocation(id, data) {
  return request.patch(`/warehouse/locations/${id}/`, data)
}

export function deleteLocation(id) {
  return request.delete(`/warehouse/locations/${id}/`)
}
