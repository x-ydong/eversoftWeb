<template>
  <div :class="className" :style="{ height: height, width: width }" />
</template>

<script>
import echarts from "echarts";
require("echarts/theme/macarons"); // echarts theme
import { debounce } from "@/utils";

export default {
  props: {
    className: {
      type: String,
      default: "chart"
    },
    width: {
      type: String,
      default: "100%"
    },
    height: {
      type: String,
      default: "250px"
    },
    propData: {
      default: () => {
        return {};
      }
    }
  },
  data() {
    return {
      chart: null
    };
  },
  mounted() {
    this.initChart();
    this.__resizeHandler = debounce(() => {
      if (this.chart) {
        this.chart.resize();
      }
    }, 100);
    window.addEventListener("resize", this.__resizeHandler);
  },
  beforeDestroy() {
    if (!this.chart) {
      return;
    }
    window.removeEventListener("resize", this.__resizeHandler);
    this.chart.dispose();
    this.chart = null;
  },
  methods: {
    initChart() {
      this.chart = echarts.init(this.$el, "macarons");
      this.chart.setOption({
        tooltip: {
          trigger: "item",
          formatter: "{a} <br/>{b} : {c} ({d}%)"
        },
        calculable: true,
        series: [
          {
            name: "费用统计",
            type: "pie",
            radius: [15, 95],
            center: ["50%", "50%"],
            data: [
              { value: this.propData.business, name: "业务费" },
              { value: this.propData.matPrice, name: "用料费" },
              { value: this.propData.prosPrice, name: "工费" },
              { value: this.propData.other, name: "其他费" },
              { value: this.propData.transport, name: "物流费" },
              { value: this.propData.packaging, name: "包装费" },
              { value: this.propData.mould, name: "模具费" },
              { value: this.propData.rate, name: "税费" },
              { value: this.propData.consumables, name: "耗材费" },
              { value: this.propData.depreciation, name: "折旧费" },
              { value: this.propData.management, name: "管理费" },
              { value: this.propData.installed, name: "装版费" }
            ],
            animationEasing: "cubicInOut",
            animationDuration: 2600
          }
        ]
      });
    }
  }
};
</script>
