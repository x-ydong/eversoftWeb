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
  },
  data() {
    return {
      chartData: {},
      chart: null,
      xAxisData: ["", "", "", "", "", "", "", "", "", "", ""],
      yAxisData: [35, 36, 31, 33, 13, 34, 35, 36, 31, 33, 13, 34],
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
          name: "Access From",
          type: "pie",

          width: "75%",
          radius: ["65%", "95%"],
          avoidLabelOverlap: false,
          label: {
            show: false,
            position: "center",
          },
          emphasis: {
            label: {
              show: false,
              fontSize: 40,
              fontWeight: "bold",
            },
          },
          labelLine: {
            show: false,
          },
          color: ["#165DFF", "#14C9C9", "#F7BA1E", "#722ED1", "#3491FA"],
          data: [
            { value: 1048, name: "烫金机出现气缸故障" },
            { value: 735, name: "模切机出现气缸故障" },
            { value: 580, name: "HP切纸机出现电机故障" },
            { value: 484, name: "CTP制版机出现电机故障" },
            { value: 300, name: "酒桶线出现气缸故障" },
          ],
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
          trigger: "item",
        },
        legend: {
          right: 0,
          top: "center",
          orient: "vertical",
          // 图例图标设置为圆形
          icon: "circle",
          itemWidth: 14,
          itemHeight: 14,
          itemGap: 16,
          padding: [0, 32, 0, 0],
        },

        grid: {
          right: "0%",
          top: "0%",
          left: "0",
          bottom: "0%",
          containLabel: true,
        },

        series: series,
      });
    },
  },
};
</script>

<style lang="scss" scoped></style>
