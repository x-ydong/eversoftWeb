<template>
  <!-- 速度图表 -->
  <div
    :class="className"
    id="nowEcharts"
    :style="{ height: height, width: width }"
  />
</template>

<script>
import * as echarts from "echarts";
require("echarts/theme/macarons"); // echarts theme
import resize from "@/components/mixins/resize";

export default {
  mixins: [resize],
  props: {
    className: {
      type: String,
      default: "chart",
    },
    width: {
      type: String,
      default: "100%",
    },
    height: {
      type: String,
      default: "100%",
    },
    autoResize: {
      type: Boolean,
      default: true,
    },
    ChartData: {
      type: Object,
      required: true,
    },
  },
  data() {
    return {
      chart: null,
      speedVOdata: [],
      speedVOStatus: [],
      onOffVOList: [],
      onOffVOStatus: [],
      List: [],
      nowOptions: {
        title: {
          text: "速度变化曲线图",
          show: false,
        },
        grid: {
          right: "0%",
          top: "10%",
          left: "0%",
          bottom: "5%",
          containLabel: true,
        },
        xAxis: {
          show: true,
          type: "category",
          splitLine: {
            show: false,
          },
          axisLabel: {
            show: true, // 不显示坐标轴上的文字
          },
          axisTick: {
            show: false, // 不显示坐标轴刻度线
          },
          triggerEvent: true,
        },
        yAxis: {
          show: true,
          type: "value",
          boundaryGap: [0, "100%"],
          splitLine: {
            show: true,
            lineStyle: {
              type: 'dashed' // 将分割线设置为虚线
            }
          },
          axisLine: {
    show: false // 隐藏 Y 轴的轴线
  },
  axisTick: {
    show: false // 隐藏 Y 轴的刻度线
  },
  axisLabel: {
    show: true // 显示 Y 轴的数据标签
  },
        },
        series: [
          {
            type: "line",
            smooth: true,
            showSymbol: false,
            data: [],
            lineStyle: {
              color: "#1890ff",
            },
            itemStyle: {
              normal: {
                color: "#d8ebfd",
              },
            },
            symbol: "emptyCircle", // 几何圆
            symbolSize: 8,
          },
        ],
      },
      oneDay: 1000 * 60 * 60 * 4, // 4 小时的毫秒数
    };
  },
  watch: {
    ChartData: {
      deep: true,
      handler(val) {
        if (this.chart) {
          this.chart.dispose();
          this.chart = null;
        }

        // this.$nextTick(() => {
        this.speedVOdata = val.speedVOList;
        // this.onOffVOList = val.onOffVOList.map((item) => item.time);
        // this.onOffVOStatus = val.onOffVOList.map((item) => item.Status);
        //   this.nowChart();
        //   this.initChart(this.handleSeries());
        // });
      },
    },
  },
  mounted() {
    if (this.chart) {
      this.chart.dispose();
      this.chart = null;
    }

    this.$nextTick(() => {
      //   this.initChart(this.handleSeries());
      this.nowChart();
    });
  },
  beforeDestroy() {
    if (!this.chart) {
      return;
    }
    this.chart.dispose();
    this.chart = null;
  },
  methods: {
    nowChart() {
      let that = this;
      var data = [];
      var xData = [];
      var now = new Date();
      now.setHours(0, 0, 0, 0); // 设置为当天 00:00
      var value = this.speedVOdata ? this.speedVOdata : 0;
      for (var i = 0; i < 6; i++) { // 24 小时每 4 小时一个点，共 6 个点
        let timeStr = (now.getHours() < 10? '0' + now.getHours() : now.getHours()) + ':00';
        xData.push(timeStr);
        data.push(this.randomData(now, value));
        now = new Date(+now + this.oneDay);
      }
      // 基于准备好的dom，初始化echarts实例
      var myChart = echarts.init(document.getElementById("nowEcharts"));

      // 绘制图表
      var temp = 5;
      let options = Object.assign(that.nowOptions, {});
      options.xAxis.data = xData;
      options.series.forEach((item) => {
        item.data = data;

        item.markPoint = {
          data: [
            [
              {
                symbol: "none",
                x: "95%",
              },
              {
                symbol: "circle",
                name: "实时数据",
                value: data[temp].value[1],
                xAxis: data[temp].value[0],
              },
            ],
          ],
        };
      });
      myChart.setOption(options);
     // 1秒定时器
     let timer =  setInterval(() => {
      if (xData[xData.length - 1] === '20:00') {
          clearInterval(timer); // 当时间达到 24:00 时，停止定时器
          return;
        }
        for (var i = 0; i < 1; i++) {
          data.shift();
          xData.shift();
          now = new Date(+now + this.oneDay);
          let timeStr = (now.getHours() < 10? '0' + now.getHours() : now.getHours()) + ':00';
          xData.push(timeStr);
          data.push(this.randomData(now, value));
        }
        options.xAxis.data = xData;
        options.series.forEach((item) => {
          item.data = data;
        });
        myChart.setOption(options);
        myChart.resize();
        window.addEventListener("resize", myChart.resize);
      }, 1000);
    },
    randomData(now) {
      // 生成 1000 以内的随机整百数
      var randomValue = Math.floor(Math.random() * 10) * 100;
      var valueName = (now.getHours() < 10? '0' + now.getHours() : now.getHours()) + ':00';
      return {
        name: valueName,
        value: [valueName, randomValue],
      };
    },
  },
};
</script>

<style lang="scss" scoped>
.chart {
  ::v-deep div:last-child {
    z-index: 11;
  }
}
</style>
