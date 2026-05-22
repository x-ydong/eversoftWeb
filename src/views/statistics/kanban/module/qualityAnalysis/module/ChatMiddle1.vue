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
        { value: 15, name: "制程异常" },
        { value: 15, name: "来料异常" },
        { value: 15, name: "客诉异常" },
      ],
      dayRunRate: 0,
      NodayRunRate: 0,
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
        // this.dayRunRate = val[0].dayRunRate;
        // this.NodayRunRate = 100 - val[0].dayRunRate;
        // (this.yAxisData = [
        //   { value: val[0].dayRunRate, name: "开机率" },
        //   { value: this.NodayRunRate, name: "未开机率" },
        //   { value: this.NodayRunRate, name: "未开机率" },
        //   { value: this.NodayRunRate, name: "未开机率" },

        // ]),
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
          name: "质检异常占比",
          type: "pie",
          radius: ["70%", "90%"],
          center: ["40%", "50%"],
          avoidLabelOverlap: false,
          // label: {
          //   show: false,
          //   position: "center",
          // },
          label: {
            // normal: {
            show: false,
            position: "center",
            color: "#4c4a4a",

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
          show: true,
          icon: "rect",  
          itemWidth: 14, // 方块宽度
          itemHeight: 14, // 方块高度
          type: "scroll",
          orient: "vertical",
          right: "10%",
          top: "7%",
          itemGap: 16,
          textStyle: {
            fontSize: 14,
            color: "#fff",
            lineHeight: 20,
            rich: {
              name: {
                fontSize: 14,
                padding: [0, 0, 21, 0], // 下边距
              },
              count: {
                fontSize: 18,
                padding: [0, 0, 26, 0], // 上边距
              },
            },
          },
          formatter: (name) => {
            // 在series数据中查找匹配的项
            const matchedItem = this.yAxisData.find(
              (item) => item.name === name
            );
            // 如果有匹配项则显示次数，否则不显示
            return matchedItem
              ? `{name|${name}}\n{count|${matchedItem.value}次}`
              : name;
          },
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
