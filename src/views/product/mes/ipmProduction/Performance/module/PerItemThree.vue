<template>
  <div :class="className" :style="{ height: height, width: width }"></div>
</template>

<script>
import * as echarts from "echarts";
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
    chartData: {
      type: Array,
      required: true,
      default: () => [],
    },
  },
  watch: {
    chartData: {
      handler(val) {
        console.log("ChartData3333", val);

        // 先检查 chartData 是否有元素且第一个元素有 data 属性
        if (Array.isArray(val) && val.length > 0 && val[0].data !== undefined) {
          this.xAxisData = val[0].xdate;
          this.lineData = val[0].data;
          this.$nextTick(() => {
            this.initChart();
          });
        } else {
          // 可以选择清空图表数据或设置默认值
          this.xAxisData = [];
          this.lineData = [];
          this.$nextTick(() => {
            this.initChart();
          });
        }
      },
      deep: true,
      immediate: true,
    },
  },
  data() {
    return {
      chart: null,
      xAxisData: [],
      lineData: [],
      // areaData: [280, 380, 350, 480, 580, 530, 680, 780, 730, 880, 830, 980]
    };
  },
  mounted() {
    this.initChart();
  },
  beforeDestroy() {
    if (!this.chart) return;
    this.chart.dispose();
  },
  methods: {
    initChart() {
      this.chart = echarts.init(this.$el);
      this.chart.clear(); // echarts数据缓存问题
      this.setOptions();

      // 监听窗口大小变化，调整图表
      if (this.autoResize) {
        window.addEventListener('resize', this.resizeHandler);
      }
    },

    resizeHandler() {
      if (this.chart) {
        this.chart.resize();
      }
    },

    setOptions() {
      this.chart.setOption({
        backgroundColor: '#fff',
        tooltip: {
          trigger: 'axis',
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          borderColor: '#eee',
          borderWidth: 1,
          textStyle: { color: '#333' },
          // formatter: (params) => {
          //   const data = params[0];
          //   return `
          //     <div style="padding: 8px;">
          //       <div style="font-weight: bold; margin-bottom: 4px;">${data.name}</div>
          //       <div>产量: ${data.value}</div>
          //     </div>
          //   `;
          // },
          axisPointer: {
            type: 'cross',
            crossStyle: {
              color: '#999'
            }
          }
        },
        legend: {
          data: ['产量趋势'],
          right: 20,
          top: 10,
          textStyle: {
            color: '#666'
          }
        },
        grid: {
          left: '5%',
          right: '5%',
          top: '18%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: this.xAxisData,
          boundaryGap: false,
          axisLine: {
            lineStyle: {
              color: '#e5e5e5'
            }
          },
          axisTick: { show: false },
          axisLabel: {
            color: '#666',
            interval: 0,
            rotate: 45
          }
        },
        yAxis: {
          type: 'value',
          axisLine: { show: false },
          axisTick: { show: false },
          splitLine: {
            lineStyle: {
              type: 'dashed',
              color: '#f0f0f0'
            }
          },
          axisLabel: {
            color: '#666',
            formatter: (value) => {
              return value >= 1000 ? value / 1000 + 'k' : value;
            }
          }
        },
        series: [
          {
            name: '产量趋势',
            type: 'line',
            data: this.lineData,
            smooth: true,
            symbol: 'circle',
            symbolSize: 6,
            showSymbol: true,
            hoverAnimation: true,
            itemStyle: {
              color: '#1890FF'
            },
            lineStyle: {
              width: 3,
              color: {
                type: 'linear',
                x: 0, y: 0, x2: 1, y2: 0,
                colorStops: [
                  { offset: 0, color: '#1890FF' },
                  { offset: 1, color: '#40A9FF' }
                ]
              }
            },
            areaStyle: {
              opacity: 0.3,
              color: {
                type: 'linear',
                x: 0, y: 0, x2: 0, y2: 1,
                colorStops: [
                  { offset: 0, color: '#1890FF' },
                  { offset: 1, color: 'rgba(24, 144, 255, 0.1)' }
                ]
              }
            }
          }
        ]
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.chart {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
}
</style>
