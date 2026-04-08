import request from './request'

export function getStockList(params) {
  return request.get('/inventory/stock/', { params })
}

export function getStockListByItem(params) {
  return request.get('/inventory/stock/', { params: { ...params, aggregate: 'item' } })
}

export function getLedgerList(params) {
  return request.get('/inventory/ledger/', { params })
}

export function getInboundList(params) {
  return request.get('/inventory/inbound/', { params })
}

export function getInboundDetail(id) {
  return request.get(`/inventory/inbound/${id}/`)
}

export function createInbound(data) {
  return request.post('/inventory/inbound/', data)
}

export function updateInbound(id, data) {
  return request.patch(`/inventory/inbound/${id}/`, data)
}

export function deleteInbound(id) {
  return request.delete(`/inventory/inbound/${id}/`)
}

export function approveInbound(id) {
  return request.post(`/inventory/inbound/${id}/approve/`)
}

export function getOutboundList(params) {
  return request.get('/inventory/outbound/', { params })
}

export function getOutboundDetail(id) {
  return request.get(`/inventory/outbound/${id}/`)
}

export function createOutbound(data) {
  return request.post('/inventory/outbound/', data)
}

export function updateOutbound(id, data) {
  return request.patch(`/inventory/outbound/${id}/`, data)
}

export function deleteOutbound(id) {
  return request.delete(`/inventory/outbound/${id}/`)
}

export function approveOutbound(id) {
  return request.post(`/inventory/outbound/${id}/approve/`)
}

export function getDashboard() {
  return request.get('/inventory/dashboard/')
}

export function getDashboardTrend() {
  return request.get('/inventory/dashboard/trend/')
}

export function getSlowMoving(params) {
  return request.get('/inventory/slow-moving/', { params })
}

export function getOperationLogs(params) {
  return request.get('/inventory/operation-logs/', { params })
}

export function exportStock() {
  return request.get('/inventory/export/stock/', { responseType: 'blob' })
}

export function exportInbound() {
  return request.get('/inventory/export/inbound/', { responseType: 'blob' })
}

export function exportOutbound() {
  return request.get('/inventory/export/outbound/', { responseType: 'blob' })
}
