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
      chartData: {},
      chart: null,
      xAxisData: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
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
          if (item.type === 0) {
            color = "#477FFF";
          }

          if (item.type === 1) {
            color = "#14C9C9";
          }
          // 这里任务数目前取值是印刷报工v2，生产产量里的生产面积
          this.yAxisData.push({
            name: item.type === 0 ? "产量" : "任务数",
            type: item.type === 0 ? "bar" : "line",
            smooth: item.type === 0 ? true : false,
            symbol: "circle",
            data: Object.values(item.data),
            itemStyle: { color },
          });
        }
        this.$nextTick(() => {
          this.initChart(this.yAxisData);
        });
      },
      deep: true,
    },
  },
  created() {
    // this.getServerData();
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
    getServerData() {},
    handleSeries() {
      const arr = [
        {
          name: "产量",
          type: "bar",
          smooth: true,
          symbol: "circle",
          data: [40, 79, 55, 110, 98, 58, 60],
          itemStyle: { color: "#477FFF" },
        },
        {
          name: "任务数",
          type: "line",
          smooth: false,
          symbol: "circle",
          data: [678, 564, 123, 564, 345, 160, 360],
          yAxisIndex: 1,
          itemStyle: { color: "#14C9C9" },
        },
      ];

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
          //   icon: "circle",
          x: "center",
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
          right: "4%",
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
            boundaryGap: true,
            axisTick: {
              show: false, // 这里设置为false去除x轴刻度
            },
            axisLine: {
              lineStyle: {
                color: "#e0e0e0", // 设置 Y 轴颜色
              },
            },
            axisLabel: {
              textStyle: {
                color: "#6f6f6f", // 设置坐标轴文字颜色为白色
              },
            },
          },
        ],
        yAxis: [
          {
            name: "件",
            type: "value",
            axisTick: {
              show: false, // 这里设置为false去除x轴刻度
            },
            alignTicks: true,
            axisLine: {
              show: false, // 显示y轴
              lineStyle: {
                color: "#86909C", // 设置 Y 轴颜色
              },
            },
            axisLabel: {
              textStyle: {
                color: "#86909C", // 设置坐标轴文字颜色为白色
              },
            },
            splitLine: {
              // 设置坐标轴在 grid 区域中的分隔线。
              show: false, // 是否显示分隔线。默认数值轴显示，类目轴不显示。
              lineStyle: {
                type: [5],
              },
            },
          },
          {
            name: "件",
            type: "value",
            axisTick: {
              show: false, // 这里设置为false去除x轴刻度
            },
            alignTicks: true,

            axisLine: {
              show: false, // 显示y轴
              lineStyle: {
                color: "#86909C", // 设置 Y 轴颜色
              },
            },
            axisLabel: {
              textStyle: {
                color: "#86909C", // 设置坐标轴文字颜色为白色
              },
            },
            splitLine: {
              // 设置坐标轴在 grid 区域中的分隔线。
              show: true, // 是否显示分隔线。默认数值轴显示，类目轴不显示。
              lineStyle: {
                type: [5],
              },
            },
          },
        ],
        series: series,
      });
    },
  },
};
</script>

<style lang="scss" scoped></style>
