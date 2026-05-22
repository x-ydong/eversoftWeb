<template>
  <div :class="className" :style="{ height: height, width: width }"></div>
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
      type: Array,
      required: true,
      default: () => [],
    },
  },
  data() {
    return {
      chart: null,
      // "周一", "周二", "周三", "周四", "周五", "周六", "周日"
      xAxisData: [],
      yAxisData: [],
      LastData: [],
      thisWeek: [],
    };
  },
  watch: {
    ChartData: {
      handler(val) {
        this.xAxisData = [];
        this.yAxisData = [];
        for (let item of val) {
          let color = "#3491FA";
          this.xAxisData = Object.keys(item.data);
          switch (item.oeeType) {
            case "oee":
              color = "#3491FA";
              break;
            case "ea":
              color = "#722ED1";
              break;
            case "ep":
              color = "#F7BA1E";
              break;
            case "qp":
              color = "#477FFF";
              break;
            case "teep":
              color = "#14C9C9";
              break;
          }

          this.yAxisData.push({
            name: item.oeeType,
            type: "line",
            stack: "Total",
            symbol: "circle",
            data: Object.values(item.data),
            itemStyle: { color },
            legendShape: "circle",
          });
        }
        this.$nextTick(() => {
          this.initChart(this.yAxisData);
        });
      },
      deep: true,
    },
  },
  mounted() {
    if (this.chart) {
      this.chart.dispose();
      this.chart = null;
    }
    // this.$nextTick(() => {
    //   this.initChart(this.handleSeries());
    // });
  },
  beforeDestroy() {
    if (!this.chart) {
      return;
    }
    this.chart.dispose();
    this.chart = null;
  },
  methods: {
    handleSeries() {
      const Data = require("@/utils/Home.json");
      const { 效率指数 } = Data;

      const arr = 效率指数["Y轴"];
      // const arr = [
      //   {
      //     name: "Email",
      //     type: "line",
      //     stack: "Total",
      //     symbol: "circle",
      //     data: [120, 132, 101, 134, 90, 230, 210],
      //   },
      // ];

      return arr;
    },
    initChart(series) {
      this.chart = echarts.init(this.$el);
      this.chart.clear(); // echarts数据缓存问题
      this.setOptions(series);
    },
    setOptions(series) {
      const _that = this;
      this.chart.setOption({
        title: {
          show: false,
        },
        tooltip: {
          trigger: "axis",
          axisPointer: {
            type: "cross",
            label: {
              backgroundColor: "#6a7985",
            },
          },
        },
        legend: {
          // data: ["晚班", "早班"],
          icon: "circle",
          x: "right",
          textStyle: {
            fontSize: 14,
            lineHeight: 14,
            rich: {
              a: {
                verticalAlign: "middle",
              },
            },
            padding: [0, 0, -2, 0], //[上、右、下、左]
          },
        },

        grid: {
          right: "2%",
          top: "15%",
          left: "0%",
          bottom: "0%",
          containLabel: true,
        },

        xAxis: [
          {
            type: "category",
            show: true,
            data: _that.xAxisData,
            boundaryGap: false,
            axisTick: {
              show: false, // 这里设置为false去除x轴刻度
            },
            axisLine: {
              lineStyle: {
                color: "#86909C", // 设置 Y 轴颜色
              },
            },
            axisLabel: {
              textStyle: {
                color: "#86909C", // 设置坐标轴文字颜色为白色
              },
            },
          },
        ],
        yAxis: {
          axisLine: {
            show: false, // 显示y轴
            lineStyle: {
              color: "#86909C", // 设置 Y 轴颜色
            },
          },
          show: true,
          name: "效率", // 设备y轴坐标的标题
          nameLocation: "end", // 标题位置
          splitLine: {
            // 设置坐标轴在 grid 区域中的分隔线。
            show: true, // 是否显示分隔线。默认数值轴显示，类目轴不显示。
            lineStyle: {
              type: [5],
            },
          },
        },
        series: series,
      });
    },
  },
};
</script>

<style lang="scss" scoped></style>
