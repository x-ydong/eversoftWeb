<template>
  <div class="app-container">
    <el-tabs v-model="activeName">
      <el-tab-pane label="销售单" name="order" v-if="order">
        <Order />
      </el-tab-pane>
      <el-tab-pane label="销售退货单" name="goodsReturn" v-if="goodsReturn">
        <GoodsReturn />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import Order from "./order";
import GoodsReturn from "./goodsReturn";
import { isAdmin } from '@/utils/permission'
export default {
  name: "Sale",
  components: {
    Order,
    GoodsReturn
  },
  data() {
    return {
      activeName: "order"
    };
  },
  computed: {
    order() {
      if (!isAdmin()) {
        return JSON.parse(sessionStorage.getItem('permission')).includes('sale:tabOrder')
      }
      return true
    },
    goodsReturn() {
      if (!isAdmin()) {
        return JSON.parse(sessionStorage.getItem('permission')).includes('sale:tabGoodsReturn')
      }
      return true
    }
  },
  created() { },
  mounted() {

  },
  methods: {
  }
};
</script>
<style lang="scss" scoped>
</style>
