<template>
  <div class="Content">
    <div class="nav">
      <div
        v-for="(item, index) in list"
        :key="index"
        class="navItem"
        @click="goPath(item)"
      >
        {{ item.name }}
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      list: [
        {
          name: "生产总览",
          path: "/statistics/production",
          permission: [],
        },
        {
          name: "车间看板",
          path: "/statistics/workshopEquipment",
          permission: [],
        },
        {
          name: "质量分析大屏",
          path: "/statistics/QualityAnalysis",
          permission: [],
        },
        {
          name: "生产过程异常看板",
          path: "/statistics/AbnormalProduction",
          permission: [],
        },
        {
          name: "交期管理看板",
          path: "/statistics/DeliveryManagement",
          permission: [],
        },
        {
          name: "产量汇总大屏",
          path: "/statistics/SummaryOfProduction",
          permission: [],
        },
        {
          name: "负载大屏",
          path: "/statistics/LargeLoadScreen",
          permission: [],
        },
        {
          name: "产量明细大屏",
          path: "/statistics/productDetails",
          permission: [],
        },
      ],
    };
  },
  methods: {
    goPath(item) {
      const routeData = this.$router.resolve({
        path: item.path,
      });
      window.open(routeData.href, "_blank");
    },
  },
};
</script>

<style lang="scss" scoped>
.Content {
  width: 100%;
  height: 100vh;
  padding: 50px;
  .nav {
    display: flex;
    align-items: center;
    gap: 0 20px;
    flex-wrap: wrap;
    .navItem {
      font-size: 20px;
      padding: 20px;
      border: 1px solid #ccc;
      cursor: pointer;
      margin-bottom: 20px;
    }
  }
}
</style>
