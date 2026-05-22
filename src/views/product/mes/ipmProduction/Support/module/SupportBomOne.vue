<template>
  <div class="S_BomOne">
    <!-- 上 -->
    <div class="BomOneTop">
      <img
        :src="OneActive.imgPath"
        style="width: 3.82rem; height: 1.79rem"
        alt=""
      />
      <div class="charts-box">
        <LeftCharts className="SupportEcharts" />
      </div>
    </div>
    <!-- 下面内容 -->
    <div class="BomOneFoot">
      <div class="BomOneItem">
        <div class="Item_Title">故障监听/解决方案</div>
        <div class="Item_value">
          <!-- {{ MachineActive.prevention }} -->
        </div>
      </div>
      <div class="BomOneItem">
        <div class="Item_Title">预防性维护</div>
        <div class="Item_value">
          {{ MachineActive.prevention }}
        </div>
      </div>
      <div class="BomOneItem ItemBut">
        <div class="ItemText">
          <div class="Item_Title">故障描述</div>
          <div class="Item_value">
            {{ MachineActive.faultPhenomenon }}
          </div>
        </div>
        <el-button class="ItemBut_Btn" @click="HandClick()">一键报修</el-button>
      </div>
    </div>
  </div>
</template>

<script>
import LeftCharts from './LeftCharts.vue'
export default {
  components:{
    LeftCharts
  },
  props: {
    MachineActive: {
      type: Object,
      default: () => {},
    },
    OneActive: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      List: {
        One: "",
        Two: "",
        Three: "",
      },
    };
  },
  created() {},
  methods: {
    /**
     * 报修
     */
    HandClick() {
      this.$emit("HeadClick", "一键报修");
    },
  },
};
</script>

<style lang="scss" scoped>
.S_BomOne {
  width: 100%;
  height: 100%;
  padding: 0.2rem 0.25rem;
  box-sizing: border-box;
  overflow: hidden;

  .BomOneTop {
    width: 100%;
    display: flex;

    .charts-box {
      flex: 1;
      height: 1.79rem;
    }
  }

  .BomOneFoot {
    height: calc(100% - 1.79rem);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    box-sizing: border-box;
    justify-content: space-between;

    .BomOneItem {
      width: 99%;
      height: 30%;
      box-shadow: 0 0 0.05rem 0.02rem rgba(0, 0, 0, 0.07);
      border-radius: 0.08rem;
      border: 0.01rem solid #f8faff;
      padding: 0.1rem;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      margin-left: 0.03rem;

      .Item_Title {
        font-size: 0.3rem;
        color: #1d2129;
        line-height: 1;
      }

      .Item_value {
        height: 100%;
        width: 100%;
        font-size: 0.22rem;
        color: #4e5969;
        overflow: auto;
      }
    }

    .ItemBut {
      margin: 0;
      display: flex;
      flex-direction: row;
      margin-bottom: 0.04rem;

      .ItemText {
        flex: 1;
      }

      .ItemBut_Btn {
        width: 1.67rem;
        height: 100%;
        background: #409eff;
        box-shadow: 0.04rem 0.04rem 0.05rem 0 rgba(0, 0, 0, 0.15);
        border-radius: 0.08rem;
        border: 0.01rem solid #0073de;
        padding: 0;
        font-size: 0.3rem;
        font-weight: bold;
        color: #ffffff;
        margin-left: 0.05rem;
      }
    }
  }
}
</style>
