<template>
  <!-- 准时率图表 -->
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
      applicationY: [
        {
          name: "理论产能",
          type: "bar",
          data: [450000, 500000, 550000, 600000, 650000, 700000, 750000],
        },
        {
          name: "实际产能",
          type: "bar",
          data: [450000, 500000, 550000, 600000, 650000, 700000, 750000],
        },
      ],
      BotmX: ["1", "2", "3", "4", "5", "6", "7"],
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
        // this.BotmX = this.ChartData.map((item) => item.monthAndDay);

        // this.applicationY = this.ChartData.map((item) => item.planFinishRate);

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
          name: "实际产能",
          data: [420000, 450000, 500000, 560000, 610000, 680000, 710000],
          type: "bar",
          // smooth: true,
          barWidth: 15,
          lineStyle: {
            width: 1,
            color: "rgba(24, 144, 255, 1)",
          },
          showSymbol: false,

          itemStyle: {
            color: "#477FFF",
          },
        },
        {
          name: "理论产能",
          data: [450000, 500000, 550000, 600000, 650000, 700000, 750000],
          type: "bar",
          // smooth: true,
          barWidth: 15,
          lineStyle: {
            width: 1,
            color: "rgba(24, 144, 255, 1)",
          },
          showSymbol: false,

          itemStyle: {
            color: "#00c27d",
          },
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
        animation: true, // 是否开启动画
        tooltip: {
          backgroundColor: "#080D21", // 提示框背景色
          borderColor: "#3074DA", // 提示框边框颜色
          borderWidth: 1, // 提示框边框宽度
          textStyle: {
            color: "#e3fdfc", // 文本颜色
          },
          trigger: "axis",

          axisPointer: {
            // 坐标轴指示器，坐标轴触发有效
            type: "shadow", // 默认为直线，可选为：'line' | 'shadow'
          },
        },
        legend: {
          show: true,
          right: "0",
          icon: "circle",
          itemWidth: 14, // 宽度
          itemHeight: 14, // 高度
          textStyle: {
            color: "#fff",
            padding: [2, 10, 0, 0],
          },
        },
        xAxis: {
          type: "category",
          // boundaryGap: false,
          boundaryGap: true,

          data: _that.BotmX,
          axisTick: {
            show: false,
          },
          axisLabel: {
            textStyle: {
              color: "#fff",
            },
          },
          axisLine: {
            lineStyle: {
              color: "#1d2338", // 坐标轴线线的颜色
              type: "dashed", // 坐标轴线线的类型（solid实线类型；dashed虚线类型；dotted点状类型）
            },
          },
        },
        yAxis: {
          type: "value",
          splitLine: {
            show: true,
            //网格线
            lineStyle: {
              type: "dashed", //设置网格线类型 dotted：虚线 solid:实线
              color: ["#1d2338"], //设置网格线颜色
            },
          },
          axisLabel: {
            textStyle: {
              color: "#fff",
            },
          },
        },
        label: {
          show: false,
          position: "top",
        },
        grid: {
          right: "2%",
          top: "9%",
          left: "2%",
          bottom: "3%",
          containLabel: true,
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
