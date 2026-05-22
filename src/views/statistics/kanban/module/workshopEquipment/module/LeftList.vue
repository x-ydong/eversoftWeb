<template>
  <div class="LeftIndex">
    <vueSeamless :data="startList" :class-option="defaultOption">
      <div class="Item" v-for="(item, index) in startList" :key="index">
        <div class="item_Btn">{{ item.machineName }}</div>

        <div class="item_text" style="width: 1.3rem">
          <div class="item_text_List">
            <div>设备状态:</div>
            <div class="Lan">{{ item.machineState }}</div>
          </div>
          <div class="item_text_List">
            <div>生产效率:</div>
            <div>{{ item.productivity + "%" }}</div>
          </div>
        </div>
        <div class="item_text" style="width: 1.7rem">
          <div class="item_text_List">
            <div>任务数量:</div>
            <div>{{ item.totalTaskNum }}</div>
          </div>
          <div class="item_text_List">
            <div>生产数量:</div>
            <div>{{ item.totalProdNum }}</div>
          </div>
        </div>
      </div>
    </vueSeamless>
  </div>
</template>

<script>
import vueSeamless from "vue-seamless-scroll";
export default {
  components: {
    vueSeamless,
  },
  props: {
    startList: {
      type: Array,
      default: () => {
        return [];
      },
    },
  },
  data() {
    return {};
  },
  computed: {
    defaultOption() {
      return {
        step: window.KANBANSEEP, // 数值越大速度滚动越快
        limitMoveNum: 4, // 开始无缝滚动的数据量 this.dataList.length
        hoverStop: true, // 是否开启鼠标悬停stop
        direction: 1, // 0向下 1向上 2向左 3向右
        openWatch: true, // 开启数据实时监控刷新dom
        singleHeight: 0, // 单步运动停止的高度(默认值0是无缝不停止的滚动) direction => 0/1
        singleWidth: 0, // 单步运动停止的宽度(默认值0是无缝不停止的滚动) direction => 2/3
        waitTime: 1000, // 单步运动停止的时间(默认值1000ms)
      };
    },
  },
};
</script>

<style lang="scss" scoped>
.LeftIndex {
  width: 100%;
  height: 100%;
  padding: 0 0.1rem;
  overflow: hidden;
  .Item {
    width: 100%;
    height: 0.88rem;
    background: url("~@/assets/images/KanBan/kanban_icon33@2x.png")
      no-repeat;
    background-size: 100% 100%;
    background-position: center;
    padding: 0.2rem 0.1rem;
    margin-bottom: 0.08rem;
    display: flex;
    .item_Btn {
      width: 1.8rem;
      padding: 0 0.1rem;
      text-align: center;
      // width: 1.8rem;
      height: 0.48rem;
      background: rgba(30, 195, 255, 0.2);
      border-radius: 0.01rem;
      border: 0.01rem solid #1cc5fd;
      font-size: 0.18rem;
      font-weight: bold;
      color: #ffffff;
      text-shadow: 0 0 0.03rem rgba(28, 197, 253, 0.72);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 0.14rem;
    }

    .item_text {
      display: flex;
      flex-direction: column;
      .item_text_List {
        display: flex;
        align-items: center;
        div {
          font-size: 0.16rem;
          font-weight: bold;
          color: #ffffff;
        }
        .Lan {
          color: #048ee0;
        }
      }
    }
  }
}
</style>
