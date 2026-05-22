<template>
  <div class="app-container">
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane label="业务员筛选" name="order">
        <Order />
      </el-tab-pane>
      <el-tab-pane label="根据客户筛选" name="goodsReturn">
        <GoodsReturn />
      </el-tab-pane>
      <el-tab-pane label="年份筛选" name="year">
        <year />
      </el-tab-pane>
      <el-tab-pane label="成品名称筛选" name="names">
        <names />
      </el-tab-pane>
      <el-tab-pane label="库存筛选" name="repertory">
        <repertory />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import Order from "./order";
import GoodsReturn from "./goodsReturn";
import year from "./year";
import repertory from "./repertory";
import names from "./names";
export default {
  //name: "订单管理",
  components: {
    Order,
    GoodsReturn,
    year,
    repertory,
    names,
  },
  data() {
    return {
      activeName: "order",
    };
  },
  created() {},
  mounted() {},
  methods: {
    handleClick() {},
  },
};
</script>
<style lang="scss" scoped></style>
