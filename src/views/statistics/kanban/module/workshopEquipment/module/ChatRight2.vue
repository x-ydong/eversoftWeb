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
      xAxisData: [1, 2, 3, 4, 5, 6, 7],
      yAxisData: [
      {
          name: "OEE(设备综合效率)",
          value: [75, 78, 81, 83, 70, 64, 74],
        },
      ],
    };
  },
  watch: {
    ChartData: {
      deep: true,
      immediate: true,
      handler(val) {
        if (this.chart) {
          this.chart.dispose();
          this.chart = null;
        }
        this.xAxisData = this.ChartData.map((item) => item.day);
        let Oee = this.ChartData.map((item) => item.oeeVO.oee);
        let Ea = this.ChartData.map((item) => item.oeeVO.ea);
        this.yAxisData = [
          {
            name: "OEE(设备综合效率)",
            value: Oee,
          },
          {
            name: "EP(设备效率)",
            value: Ea,
          },
        ];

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
      const arr = [];
      this.yAxisData.forEach((item) => {
        const el = {
          name: item.name,
          type: "line",
          // stack: "Total",
          smooth: true,
          showSymbol: false,

          emphasis: {
            focus: "series",
          },
          data: item.value,
        };
        arr.push(el);
      });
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
        animation: false,
        color: ["#7cf1ff", "#f19883", "#c00069", "#bc8605", "#02a9c7"],
        tooltip: {
          backgroundColor: "#080D21", // 提示框背景色
          borderColor: "#3074DA", // 提示框边框颜色
          borderWidth: 1, // 提示框边框宽度
          textStyle: {
            color: "#e3fdfc", // 文本颜色
          },
          trigger: "axis",
          axisPointer: {
            type: "cross",
            crossStyle: {
              color: "#999",
            },
            label: {
              backgroundColor: "#6a7985",
            },
          },
          formatter: function (params) {
            var str = params[0].name + "<br>";
            for (let item of params) {
              str += item.seriesName + " : " + item.value + "%<br>";
            }
            return str;
          },
        },
        legend: {
          top: "4%",
          left: "2%",
          orient: "horizontal",
          icon: "circle",
          itemWidth: 8,
          itemHeight: 8,
          data: this.yAxisDataName,
          textStyle: {
            fontSize: 14,
            height: 10,
            rich: {
              a: {
                verticalAlign: "middle",
              },
            },
            color: "#fff",
          },
        },

        xAxis: [
          {
            type: "category",
            splitLine: {
              //网格线
              lineStyle: {
                type: "dashed", //设置网格线类型 dotted：虚线 solid:实线
                color: ["#1d2338"], //设置网格线颜色
              },
            },
            boundaryGap: false,
            data: this.xAxisData,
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
        ],
        yAxis: [
          {
            type: "value",
            splitLine: {
              //网格线
              lineStyle: {
                type: "dashed", //设置网格线类型 dotted：虚线 solid:实线
                color: ["#1d2338"], //设置网格线颜色
              },
            },
            min: 0,
            // max: 100,
            axisLabel: {
              textStyle: {
                color: "#fff",
              },
              formatter: "{value}%",
            },
            axisLine: {
              show: false,
            },
          },
        ],

        grid: {
          right: "2%",
          top: "20%",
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
