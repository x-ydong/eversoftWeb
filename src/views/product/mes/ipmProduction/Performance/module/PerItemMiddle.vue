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
    },
  },
  data() {
    return {
      thisName:'',
      lastName:'',
      xDate:[],
      chartData: {
        xAxisData:[],
        xAxis: {},
        xDate: [],
        yAxis: {
          axisTick: {
            show: false,
            values: [],
          },
          axisLabel: {
            formatter: function (value) {
              return value;
            },
            show: true, // 显示 Y 轴的数据标签

          },
          splitLine: {
            show: true,
            lineStyle: {
              type: "dashed", // 将分割线设置为虚线
            },
          },

          // axisTick: {
          //   show: false, // 隐藏 Y 轴的刻度线
          // },
          // axisLabel: {
          // },
        },
        series: [
          {
            name: "本周",
            type: "bar",
            data: this.thisWeek,
            itemStyle: {
              color: "#1890ff",
            },
          },
          {
            name: "上周",
            type: "bar",
            data: this.LastData,
            itemStyle: {
              color: "#0FC6C2",
            },
          },
        ],
      },
      chart: null,
      xAxisData: this.xDate,
      LastData: this.LastData,
      thisWeek: this.thisWeek,
    };
  },
  watch: {
    ChartData: {
      handler(val) {
        console.log("ChartData3333", val);

        // 先检查 chartData 是否有元素且第一个元素有 data 属性
        if (Array.isArray(val) && val.length > 0 && val[0].data !== undefined) {
          this.LastData = val[1].data;
          this.thisWeek = val[0].data;
          this.lastName = val[1].name
          this.thisName = val[0].name
          this.xDate = val[0].xdate
          this.chartData.xAxisData = val[0].xdate

          this.$nextTick(() => {
            this.initChart(this.handleSeries());
          });
        } else {
          // 可以选择清空图表数据或设置默认值
          this.chartData.xAxisData = [];
          this.LastData = [];
          this.thisWeek = [];
          this.$nextTick(() => {
            this.initChart(this.handleSeries());
          });
        }
      },
      deep: true,
      immediate: true,
    },
  }
  ,
  created() {
    // this.getServerData();
    this.handleSeries()
  }
  ,
  mounted() {
    if (this.chart) {
      this.chart.dispose();
      this.chart = null;
    }
    this.$nextTick(() => {
      this.initChart(this.handleSeries());
    });
  }
  ,
  beforeDestroy() {
    if (!this.chart) {
      return;
    }
    this.chart.dispose();
    this.chart = null;
  }
  ,
  methods: {
    getServerData() {
    }
    ,
    handleSeries() {
      const arr = [
        {
          data: this.thisWeek,
          type: "bar",
          smooth: true,
          name: this.thisName,
          itemStyle: {
            color: "#165DFF",
          },
        },
        {
          data: this.LastData,
          type: "bar",
          smooth: true,
          name: this.lastName,
          itemStyle: {
            color: "#0FC6C2",
          },
        },
      ];

      return arr;
    }
    ,
    initChart(series) {
      this.chart = echarts.init(this.$el);
      this.chart.clear(); // echarts数据缓存问题
      this.setOptions(series);
    }
    ,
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
        legend: {
          data: [this.thisName, this.lastName],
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
          right: "0%",
          top: "8%",
          left: "0%",
          bottom: "0%",
          containLabel: true,
        },

        xAxis: [
          {
            type: "category",
            show: true,
            data: _that.xDate,
            axisTick: {
              show: false, // 这里设置为false去除x轴刻度
            },
            axisLabel: {
              show: true, // 显示 Y 轴的数据标签
            },
          },
        ],
        yAxis: {
          show: true,
          nameLocation: "end", // 标题位置
          splitLine: {
            show: true,
            lineStyle: {
              type: "dashed", // 将分割线设置为虚线
            },
          },
          axisLine: {
            show: false, // 隐藏 Y 轴的轴线
          },
          axisTick: {
            show: false, // 隐藏 Y 轴的刻度线
          },
          axisLabel: {
            show: true, // 显示 Y 轴的数据标签
          },
        },
        series: series,
      });
    }
    ,
  }
  ,
}
;
</script>

<style lang="scss" scoped></style>
