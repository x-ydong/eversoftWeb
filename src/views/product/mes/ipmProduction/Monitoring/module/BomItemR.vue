<template>
  <div class="BomItemL">
    <div class="BomItemL_Title">设备工作时间</div>
    <div class="charts_Doct">
      <div class="Item" v-for="(item, index) in Name" :key="index">
        <div class="ItemColor" :style="{ background: Color[index] }"></div>
        <div class="ItemName">
          {{ item }}
        </div>
      </div>
    </div>
    <div class="charts-box">
      <el-progress
        class="progress1"
        type="circle"
        color="#477FFF"
        :stroke-width="8"
        :percentage="25"
        :show-text="false"
      ></el-progress>
      <el-progress
        class="progress2"
        type="circle"
        color="#14C9C9"
        :stroke-width="10"
        :percentage="25"
        :show-text="false"
      ></el-progress>
      <el-progress
        class="progress3"
        type="circle"
        color="#F7BA1E"
        :stroke-width="10"
        :percentage="25"
        :show-text="false"
      ></el-progress>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      Name: ["设备安装时长", "通电总时长", "工作总时长"],
      Color: ["#477FFF", "#14C9C9", "#F7BA1E"],
      chartData: {},
      opts: {
        rotate: false,
        rotateLock: false,
        color: ["#477FFF", "#14C9C9", "#F7BA1E"],
        padding: undefined,
        dataLabel: false,
        enableScroll: false,
        legend: {
          position: "left",
          lineHeight: 24,
          float: "bottom",
        },
        title: {
          name: "",
          fontSize: 20,
          color: "#666666",
        },
        subtitle: {
          name: "",
          fontSize: 30,
          color: "#1D2129",
          offsetY: -2,
          offsetX: 2,
        },
        extra: {
          arcbar: {
            type: "circle",
            width: 10,
            backgroundColor: "#E9E9E9",
            startAngle: 1.5,
            endAngle: 0.25,
            gap: 2,
          },
        },
      },
    };
  },
  created() {
    this.getServerData();
  },
  methods: {
    getServerData() {
      //模拟从服务器获取数据时的延时
      setTimeout(() => {
        //模拟服务器返回数据，如果数据格式和标准格式不同，需自行按下面的格式拼接
        let res = {
          series: [
            {
              name: "设备安装时长",
              data: 0.8,
            },
            {
              name: "通电总时长",
              data: 0.6,
            },
            {
              name: "工作总时长",
              data: 0.45,
            },
          ],
        };
        this.chartData = JSON.parse(JSON.stringify(res));
      }, 500);
    },
  },
};
</script>

<style lang="scss" scoped>
::v-deep {
  .progress1 {
    position: absolute;
    left: 0;
    top: 0;
    .el-progress-circle {
      width: 1.5rem !important;
      height: 1.5rem !important;
    }
  }
  .progress2 {
    position: absolute;
    left: 0.15rem;
    top: 0.15rem;
    .el-progress-circle {
      width: 1.2rem !important;
      height: 1.2rem !important;
    }
  }
  .progress3 {
    position: absolute;
    left: 0.3rem;
    top: 0.3rem;
    .el-progress-circle {
      width: 0.9rem !important;
      height: 0.9rem !important;
    }
  }
}
.BomItemL {
  width: 100%;
  height: 100%;
  padding: 0.2rem;
  box-sizing: border-box;
  position: relative;
  display: flex;
  justify-content: flex-end;
  padding-right: 0.8rem;

  .charts_Doct {
    position: absolute;
    left: 0.71rem;
    bottom: 0.21rem;
    display: flex;
    flex-direction: column;

    .Item {
      display: flex;
      align-items: center;

      .ItemColor {
        width: 0.1rem;
        height: 0.1rem;
        border-radius: 50%;
        margin-right: 0.05rem;
      }

      .ItemName {
        font-size: 0.15rem;
        color: #1d2129;
      }
    }

    .Item:nth-child(2) {
      margin: 0.14rem 0;
    }
  }

  .BomItemL_Title {
    position: absolute;
    left: 0.2rem;
    top: 0.2rem;
    font-size: 0.22rem;
    font-weight: bold;
    color: #000000;
  }

  .charts-box {
    width: 50%;
    height: 110%;
    position: relative;
  }
}
</style>