<template>
  <!--  -->
  <div :class="className" :style="{ height: height, width: width }" />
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
    },
  },
  data() {
    return {
      chart: null,
      xAxisData: [],
      yAxisData: [
        { value: 10, name: "开机率" },
        { value: 90, name: "未开机率" },
      ],
      monthRunRate: 0,
      NoMonthRunRate: 0,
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
        this.monthRunRate = val[0].monthRunRate;
        this.NoMonthRunRate = 100 - val[0].monthRunRate;
        (this.yAxisData = [
          { value: val[0].monthRunRate, name: "开机率" },
          { value: this.NoMonthRunRate, name: "未开机率" },
        ]),
          this.$nextTick(() => this.initChart(this.handleSeries()));
      },
    },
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
    handleSeries() {
      const arr = [
        {
          name: "开机时间",
          type: "pie",
          radius: ["70%", "90%"],
          avoidLabelOverlap: false,
          // label: {
          //   show: false,
          //   position: "center",
          // },
          label: {
            // normal: {
            show: true,
            position: "center",
            color: "#4c4a4a",
            formatter: `{active|${
              this.monthRunRate
            }%}\n\r{total|${"负载率(月)"}}`,
            rich: {
              total: {
                fontSize: 12,
                fontFamily: "微软雅黑",
                color: "#fff",
                lineHeight: 0,
              },
              active: {
                fontFamily: "微软雅黑",
                fontSize: 28,
                color: "#fff",
                lineHeight: 40,
              },
            },
            // },
          },
          emphasis: {
            show: true,
          },
          labelLine: {
            show: false,
          },

          data: this.yAxisData,
        },
      ];

      return arr;
    },
    initChart(series) {
      this.chart = echarts.init(this.$el, "shine");
      this.chart.clear(); // echarts数据缓存问题
      this.setOptions(series);
    },
    setOptions(series) {
      const _that = this;
      this.chart.setOption({
        color: ["#f8c170", "#08bafd"],
        tooltip: {
          trigger: "item",
          backgroundColor: "#080D21", // 提示框背景色
          borderColor: "#3074DA", // 提示框边框颜色
          borderWidth: 1, // 提示框边框宽度
          textStyle: {
            color: "#e3fdfc", // 文本颜色
          },
        },
        legend: {
          show: false,
        },
        series: series,
      });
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
