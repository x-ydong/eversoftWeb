<template>
  <!-- 本周服务&工程师任务图表 -->
  <div :class="className" :style="{ height: height, width: width }" />
</template>

<script>
import * as echarts from 'echarts'
require('echarts/theme/macarons') // echarts theme
import resize from '@/components/mixins/resize'

export default {
  mixins: [resize],
  props: {
    className: {
      type: String,
      default: 'chart'
    },
    width: {
      type: String,
      default: '100%'
    },
    height: {
      type: String,
      default: '100%'
    },
    autoResize: {
      type: Boolean,
      default: true
    },
    chartData: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      chart: null,
      xAxisData: [],
      yAxisData: [
        { value: 4, name: '理论负载' },
        { value: 6, name: '实际负载' }
      ]
    }
  },
  watch: {
    ChartData: {
      deep: true,
      handler(val) {
        if (this.chart) {
          this.chart.dispose()
          this.chart = null
        }
        this.$nextTick(() => this.initChart(this.handleSeries()))
      }
    }
  },
  mounted() {
    if (this.chart) {
      this.chart.dispose()
      this.chart = null
    }
    this.$nextTick(() => {
      this.initChart(this.handleSeries())
    })
  },
  beforeDestroy() {
    if (!this.chart) {
      return
    }
    this.chart.dispose()
    this.chart = null
  },
  methods: {
    handleSeries() {
      const arr = [
        {
          name: '设备负载',
          type: 'pie',
          radius: ['60%', '80%'],
          center: ['70%', '50%'], // 调整饼图位置
          avoidLabelOverlap: false,
          // label: {
          //   show: false,
          //   position: "center",
          // },
          label: {
            // normal: {
            show: true,
            position: 'center',

            color: '#4c4a4a',
            formatter: `{active|${'60'}%}`,
            rich: {
              total: {
                fontSize: 14,
                fontFamily: '微软雅黑',
                color: '#73767A',
                lineHeight: 30
              },
              active: {
                fontFamily: '微软雅黑',
                fontSize: 27,
                // color: "#409EFF",
                lineHeight: 60
              }
            }

            // },
          },

          emphasis: {
            show: true
          },
          labelLine: {
            show: false
          },

          data: this.yAxisData
        }
      ]

      return arr
    },
    initChart(series) {
      this.chart = echarts.init(this.$el, 'shine')
      this.chart.clear() // echarts数据缓存问题
      this.setOptions(series)
    },
    setOptions(series) {
      const _that = this
      this.chart.setOption({
        color: ['#14C9C9', '#477FFF'],
        tooltip: {
          trigger: 'item'
        },
        legend: {
          icon: 'circle',
          orient: 'vertical',
          //   bottom: "bottom",
          left: 'left',
          align: 'auto',
          textStyle: {
            fontSize: 14,
            lineHeight: 14,
            rich: {
              a: {
                verticalAlign: 'middle'
              }
            }
          },
          padding: [
            110, // 上
            0, // 右
            0, // 下
            70 // 左
          ]
        },

        series: series
      })
    }
  }
}
</script>

  <style lang='scss' scoped>
.chart {
  ::v-deep div:last-child {
    z-index: 11;
  }
}
</style>
