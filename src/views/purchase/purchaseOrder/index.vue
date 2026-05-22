<template>
  <div class="app-container">
    <el-tabs v-model="activeName">
      <el-tab-pane label="采购单" name="first">
        <purchase-order />
      </el-tab-pane>
      <el-tab-pane label="采购退货单" name="second">
        <order-back />
      </el-tab-pane>
      <el-tab-pane label="瓦楞采购单" name="corrugated">
        <CorrugatedPurchaseOrder />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import PurchaseOrder from "./PurchaseOrder";
import CorrugatedPurchaseOrder from "./../CorrugatedPurchaseOrder";
import OrderBack from "./../orderback";
export default {
  components: {
    PurchaseOrder,
    OrderBack,
    CorrugatedPurchaseOrder,
  },
  data() {
    return {
      activeName: "first",
    };
  },
  methods: {},
};
</script>
<style lang="scss" scoped></style>
