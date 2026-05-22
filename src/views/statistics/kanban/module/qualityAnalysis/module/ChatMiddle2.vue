<template>
  <div class="tableIndex">
    <!-- 表头 -->
    <div class="table_T">
      <div class="cell" style="width: 8%">
        <img
          style="width: 0.14rem; height: 0.14rem"
          src="~@/assets/images/KanBan/Fill@2x.png"
          alt=""
        />
      </div>
      <div class="cell" style="width: 23%">异常单号</div>
      <div class="cell" style="width: 23%">检验数</div>
      <div class="cell" style="width: 23%">合格数</div>
      <div class="cell" style="width: 23%">合格率</div>
    </div>
    <!-- 表体 -->
    <div class="table_Body">
      <vueSeamless :data="tableData" :class-option="defaultOption">
        <div
          class="table_Column"
          v-for="(item, index) in tableData"
          :key="index"
        >
          <div class="cell" style="width: 8%">
            <img
              style="width: 0.14rem; height: 0.14rem"
              src="~@/assets/images/KanBan/Fill@2x.png"
              alt=""
            />
          </div>
          <div class="cell" style="width: 23%">{{ item.abnormalNumber }}</div>
          <div class="cell" style="width: 23%">{{ item.inspectionCount }}</div>
          <div class="cell" style="width: 23%">{{ item.qualifiedCount }}</div>
          <div class="cell" style="width: 23%">
            {{ item.qualificationRate }}
          </div>
        </div>
      </vueSeamless>
    </div>
  </div>
</template>

<script>
import vueSeamless from "vue-seamless-scroll";
export default {
  data() {
    return {
      tableData: [
        {
          id: 1,
          abnormalNumber: "Q20241224001",
          inspectionCount: 50000,
          qualifiedCount: 45000,
          qualificationRate: "95%",
        },
        {
          id: 2,
          abnormalNumber: "Q20241224001",
          inspectionCount: 50000,
          qualifiedCount: 45000,
          qualificationRate: "90%",
        },
        {
          id: 3,
          abnormalNumber: "Q20241224001",
          inspectionCount: 50000,
          qualifiedCount: 45000,
          qualificationRate: "95%",
        },
        {
          id: 4,
          abnormalNumber: "Q20241224001",
          inspectionCount: 50000,
          qualifiedCount: 45000,
          qualificationRate: "90%",
        },
        {
          id: 5,
          abnormalNumber: "Q20241224001",
          inspectionCount: 50000,
          qualifiedCount: 45000,
          qualificationRate: "95%",
        },
        {
          id: 6,
          abnormalNumber: "Q20241224001",
          inspectionCount: 50000,
          qualifiedCount: 45000,
          qualificationRate: "90%",
        },
      ],
    };
  },
  components: {
    vueSeamless,
  },
  computed: {
    defaultOption() {
      return {
        step: 1, // 数值越大速度滚动越快
        limitMoveNum: 6, // 开始无缝滚动的数据量 this.dataList.length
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
.tableIndex {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  .table_T {
    display: flex;
    width: 100%;
    font-size: 0.18rem;
    color: #ffffff;
    background: linear-gradient(180deg, rgba(2, 24, 71, 0.1) 34%, #021847 100%);
    line-height: 0.38rem;
    .cell {
      text-align: center;
    }
  }
  .table_Body {
    height: calc(100% - 0.55rem);
    overflow: hidden;
    .table_Column {
      display: flex;
      width: 100%;
      font-size: 0.18rem;
      color: #ffffff;
      background: rgba(2, 24, 71, 0.2);
      line-height: 0.38rem;
      .cell {
        text-align: center;
      }
      &:nth-child(2n) {
        background: #031339;
      }
    }
  }
}
</style>
