<template>
  <div class="warehouse-shell-page">
    <Dashboard />

    <div class="warehouse-grid">
      <WarehouseList />
      <LocationList />
    </div>
  </div>
</template>

<script setup lang="ts">
import Dashboard from '@/views/warehouse/Dashboard.vue'
import WarehouseList from '@/views/warehouse/warehouse/WarehouseList.vue'
import LocationList from '@/views/warehouse/warehouse/LocationList.vue'
</script>

<style scoped>
.warehouse-shell-page {
  display: grid;
  gap: 16px;
}

.warehouse-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

@media (max-width: 1200px) {
  .warehouse-grid {
    grid-template-columns: 1fr;
  }
}
</style>
