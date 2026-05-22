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
      default: "110%",
    },
    autoResize: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      chartData: {},
      chart: null,
      xAxisData: ["01", "02", "03", "04", "05", "06", "07"],
      yAxisData: [35, 36, 31, 33, 13, 34, 35, 36],
    };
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
          data: this.yAxisData,
          type: "bar",
          smooth: true,
          barWidth: "40%",
          name: "实时产量",
          itemStyle: {
            color: "#477FFF",
          },
          label: {
            show: true,
            position: "right",
          },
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
            type: "shadow",
          },
        },

        grid: {
          right: "5%",
          top: "0%",
          left: "5%",
          bottom: "0%",
          containLabel: true,
        },

        xAxis: {
          // show: false,
          type: "value",
        },

        yAxis: {
          type: "category",
          data: _that.xAxisData.sort((a, b) => b-a),
          axisTick: {
            show: false, // 这里设置为false去除x轴刻度
          },
          axisLine: {
            show: true, // 显示y轴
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

        series: series,
      });
    },
  },
};
</script>

<style lang="scss" scoped></style>
