<template>
  <div class="Home_One">
    <div style="font-size: 0.22rem; font-weight: bold; color: #1d2129">
      快捷功能
    </div>
    <div class="HomeSix_Cont">
      <!-- 内容 -->
      <div class="SixItme" v-for="(item, index) in List" :key="index">
        <img
          :src="item.url"
          :style="{
            width: item.width + 'rem',
            height: item.height + 'rem',
            marginBottom: item.MarginB + 'rem',
            marginTop: item.MarginT + 'rem',
          }"
          alt=""
        />

        <div>
          {{ item.name }}
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      List: [
        {
          name: "操作中心",
          url: require("@/assets/images/ipmProduction/Middle/Home_Bom1@2x.png"),
          width: 0.68,
          height: 0.89,
          MarginB: 0.29,
        },
        {
          name: "知识库",
          url: require("@/assets/images/ipmProduction/Middle/Home_Bom2@2x.png"),
          width: 0.82,
          height: 0.75,
          MarginB: 0.38,
          MarginT: 0.05,
        },
        {
          name: "异常报警",
          url: require("@/assets/images/ipmProduction/Middle/Home_Bom3@2x.png"),
          width: 0.78,
          height: 0.78,
          MarginB: 0.35,
          MarginT: 0.05,
        },
        {
          name: "设备配件",
          url: require("@/assets/images/ipmProduction/Middle/Home_Bom4@2x.png"),
          width: 0.78,
          height: 0.78,
          MarginB: 0.35,
          MarginT: 0.05,
        },
      ],
    };
  },
};
</script>

<style lang="scss" scoped>
.HomeSix_Cont {
  width: 100%;
  height: 90%;
  box-sizing: border-box;
  display: flex;
  justify-content: space-between;
  padding: 0.58rem 0.53rem 0;

  .SixItme {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-size: 0.22rem;
    color: #4e5969;
    cursor: pointer;
  }
}
</style>
