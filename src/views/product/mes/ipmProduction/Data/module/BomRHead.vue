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
      // "周一", "周二", "周三", "周四", "周五", "周六", "周日"
      xAxisData: [],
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
          switch (item.label) {
            case "计划工时利用率":
              color = "#6610F2";
              break;
            case "实际工时利用率":
              color = "#14C9C9";
              break;
            case "计划达成率":
              color = "#3774FF";
              break;
          }

          this.yAxisData.push({
            name: item.label,
            type: "line",
            smooth: true,
            symbol: "circle",
            data: Object.values(item.data),
            itemStyle: { color },
          });
        }
        this.$nextTick(() => {
          this.initChart(this.yAxisData);
        });
        // this.xAxisData = val.lastWeekYield.map((item) => item.weekDay);
        // this.LastData = val.lastWeekYield.map((item) => item.yield);
        // this.thisWeek = val.thisWeekYield.map((item) => item.yield);
        // this.$nextTick(() => {
        //   this.initChart(this.handleSeries());
        // });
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
    this.$nextTick(() => {
      this.initChart(this.handleSeries());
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
    getServerData() {},
    handleSeries() {
      const arr = [
        {
          name: "计划工时利用率",
          type: "line",
          smooth: true,
          symbol: "circle",
          data: [35, 8, 25, 37, 4, 20, 36],
          itemStyle: { color: "#6610F2" },
        },
        {
          name: "实际工时利用率",
          type: "line",
          smooth: true,
          symbol: "circle",
          data: [70, 40, 65, 100, 44, 68, 48],
          itemStyle: { color: "#14C9C9" },
        },
        {
          name: "计划达成率",
          type: "line",
          smooth: true,
          symbol: "circle",
          data: [100, 80, 95, 12, 56, 87, 24],
          itemStyle: { color: "#3774FF" },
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
        yAxis: {
          // type: "value",
          // min: 0,
          // max: 100,
          axisTick: {
            show: false, // 这里设置为false去除x轴刻度
          },
          axisLine: {
            show: false, // 显示y轴
            lineStyle: {
              color: "#86909C", // 设置 Y 轴颜色
            },
          },
          axisLabel: {
            textStyle: {
              color: "#6f6f6f", // 设置坐标轴文字颜色为白色
            },
            // formatter: "{value}%",
          },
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
