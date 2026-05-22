<template>
  <div class="Home_One">
    <div style="font-size: 0.22rem; font-weight: bold; color: #1d2129">
      绩效
    </div>
    <!-- 日周月工资混种 -->
    <div class="HomeFive_Cont">
      <div>
        <vueSeamless :data="List" :class-option="defaultOption">
        <div class="FiveItem" v-for="(item, index) in List" :key="index">
          <div>
            {{ item.peopleName }}
          </div>
          <div>
            {{ "日:" + item.dayWages }}
          </div>
          <div>
            {{ "周:" + item.weekWages }}
          </div>
          <div>
            {{ "月:" + item.monthWages }}
          </div>
        </div>
      </vueSeamless>
      </div>
    </div>
  </div>
</template>

<script>
import vueSeamless from "vue-seamless-scroll";
import * as HomeApi from "@/api/ipmProduction/home.js";
export default {
  props: {
    MachineData: {
      type: Object,
      default: () => {},
    },
  },
  components: {
    vueSeamless,
  },
  data() {
    return {
      List: [],
    };
  },
  // 监听属性 类似于data概念
  computed: {
    defaultOption() {
      return {
        step: 0.2, // 数值越大速度滚动越快
        limitMoveNum: 2, // 开始无缝滚动的数据量 this.dataList.length
        hoverStop: true, // 是否开启鼠标悬停stop
        direction: 1, // 0向下 1向上 2向左 3向右
        openWatch: true, // 开启数据实时监控刷新dom
        singleHeight: 0, // 单步运动停止的高度(默认值0是无缝不停止的滚动) direction => 0/1
        singleWidth: 0, // 单步运动停止的宽度(默认值0是无缝不停止的滚动) direction => 2/3
        waitTime: 1000, // 单步运动停止的时间(默认值1000ms)
      };
    },
  },
  watch: {
    "MachineData.id"(value) {
      this.getPerformance();
    },
  },
  methods: {
    /**
     * 查询绩效
     * */
    async getPerformance() {
      if (this.MachineData.id) {
        const res = await HomeApi.getPerformance(this.MachineData.id);
        if (res.success) {
          this.List = res.data.content.wagesItems;
        }
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.HomeFive_Cont {
  width: 100%;
  height: calc(100% - 0.22rem);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  padding: 0.4rem 0.53rem;
  overflow: hidden;
  div{
    height: 100%;
    overflow: hidden;
  }
  .FiveItem {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.3rem;

    div {
      flex: 25%;
      font-size: 0.22rem;
      color: #1d2129;
    }
  }
}
</style>
