import request from './request'

export function getCategoryTree() {
  return request.get('/items/categories/tree/')
}

export function getCategoryList(params) {
  return request.get('/items/categories/', { params })
}

export function createCategory(data) {
  return request.post('/items/categories/', data)
}

export function updateCategory(id, data) {
  return request.patch(`/items/categories/${id}/`, data)
}

export function deleteCategory(id) {
  return request.delete(`/items/categories/${id}/`)
}

export function getSupplierList(params) {
  return request.get('/items/suppliers/', { params })
}

export function createSupplier(data) {
  return request.post('/items/suppliers/', data)
}

export function updateSupplier(id, data) {
  return request.patch(`/items/suppliers/${id}/`, data)
}

export function deleteSupplier(id) {
  return request.delete(`/items/suppliers/${id}/`)
}

export function getItemList(params) {
  return request.get('/items/', { params })
}

export function getItemDetail(id) {
  return request.get(`/items/${id}/`)
}

export function getItemSearch(q) {
  return request.get('/items/search/', { params: { q } })
}

export function createItem(data) {
  return request.post('/items/', data)
}

export function updateItem(id, data) {
  return request.patch(`/items/${id}/`, data)
}

export function deleteItem(id) {
  return request.delete(`/items/${id}/`)
}

export function getItemBarcodeUrl(id) {
  return `/api/items/${id}/barcode/`
}

export function getItemQrcodeUrl(id) {
  return `/api/items/${id}/qrcode/`
}
