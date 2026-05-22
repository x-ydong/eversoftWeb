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
      type: Object,
      required: true,
    },
    ChartOpts: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      chartData: {},
      chart: null,
      xAxisData: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
      LastData: [],
      thisWeek: [],
    };
  },
  watch: {
    ChartData: {
      handler(val) {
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
      const arr = this.ChartData.series;

      return arr;
    },
    initChart(series) {
      this.chart = echarts.init(this.$el);
      this.chart.clear(); // echarts数据缓存问题
      this.setOptions(series);
    },
    setOptions(series) {
      const _that = this;
      let options = Object.assign({}, this.ChartOpts, { series: series });
      this.chart.setOption(options);
    },
  },
};
</script>
  
  <style lang="scss" scoped></style>
  