<template>
  <!-- 准时率图表 -->
  <div :class="className" :style="{height:height,width:width}" />
</template>

<script>
import echarts from 'echarts'
require('echarts/theme/macarons') // echarts theme
import resize from './mixins/resize'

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
      default: '610px'
    },
    autoResize: {
      type: Boolean,
      default: true
    },
    chartData: {
      type: Array,
      required: true
    },
    xAxisData: {
      type: Array,
      required: true
    },
    currentTime: {
      type: Number,
      required: true
    },
    punctualityColor: {
      type: String,
      required: false
    }
  },
  data() {
    return {
      chart: null,
      colors: [
        '#5470c6',
        '#91cc75',
        '#fac858',
        '#ee6666',
        '#73c0de',
        '#fc8452',
        '#9a60b4',
        '#ea7ccc',
        '#5470c6',
        '#91cc75'
      ]
    }
  },
  computed: {
    timeLabel() {
      let str = ''
      if (this.currentTime === 0) str = '周'
      if (this.currentTime === 1) str = '月'
      if (this.currentTime === 2) str = '年'
      return str
    }
  },
  watch: {
    chartData: {
      deep: true,
      handler(val) {
        this.$nextTick(() => this.initChart())
      }
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.initChart()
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
    initChart() {
      this.chart = echarts.init(this.$el, 'macarons')
      this.chart.clear()
      this.setOptions()
    },
    setOptions() {
      const _that = this
      this.chart.setOption({
        title: {
          text: `${_that.timeLabel}准时率`,
          top: 5,
          textStyle: {
            color: '#333',
            fontStyle: 'normal',
            fontWeight: 'bolder'
          }
        },
        toolbox: {
          feature: {
            saveAsImage: { show: true },
            restore: { show: true },
            dataView: { show: true, readOnly: false },
            myWave: {
              title: 'ddd',
              icon: 'M891.1 580.9c-25.5 0-47.5 13.9-59.4 34.5H705.6l-99.8-199.5L529 697.5l-51.6-567.8-67.6-5.8-131 491.3H64v68.9h267.7l94.6-354.9 51.3 564.7 67.6 5.9 79.6-292 38.1 76.2h168.8c11.9 20.5 33.9 34.5 59.4 34.5 38 0 68.9-30.9 68.9-68.9 0-38-30.9-68.7-68.9-68.7z'
            },
            myBar: {
              title: 'ads',
              icon: 'M256 392.533333h85.333333c23.466667 0 42.666667 19.2 42.666667 42.666667v290.133333c0 23.466667-19.2 42.666667-42.666667 42.666667H256c-23.466667 0-42.666667-19.2-42.666667-42.666667v-290.133333c0-23.466667 19.2-42.666667 42.666667-42.666667z m0 42.666667v290.133333h85.333333v-290.133333H256zM469.333333 128h85.333334c23.466667 0 42.666667 19.2 42.666666 42.666667v554.666666c0 23.466667-19.2 42.666667-42.666666 42.666667h-85.333334c-23.466667 0-42.666667-19.2-42.666666-42.666667V170.666667c0-23.466667 19.2-42.666667 42.666666-42.666667z m0 42.666667v554.666666h85.333334V170.666667h-85.333334zM682.666667 298.666667h85.333333c23.466667 0 42.666667 19.2 42.666667 42.666666v384c0 23.466667-19.2 42.666667-42.666667 42.666667h-85.333333c-23.466667 0-42.666667-19.2-42.666667-42.666667V341.333333c0-23.466667 19.2-42.666667 42.666667-42.666666z m0 42.666666v384h85.333333V341.333333h-85.333333z M192 810.666667h640c11.946667 0 21.333333 9.386667 21.333333 21.333333s-9.386667 21.333333-21.333333 21.333333H192c-11.946667 0-21.333333-9.386667-21.333333-21.333333s9.386667-21.333333 21.333333-21.333333z'
            }
          }
        },
        grid: {
          left: 20,
          right: 20,
          bottom: 20,
          top: 100,
          containLabel: true
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          },
          padding: [5, 10]
        },
        xAxis: [
          {
            type: 'category',
            data: _that.xAxisData,
            axisTick: {
              show: true
            }
          }
        ],
        yAxis:
          {
            type: 'value',
            name: '准时率',
            axisLine: {
              show: true
            },
            axisLabel: {
              formatter: '{value}%'
            }
          },
        series: [
          {
            name: '准时率',
            type: 'bar',
            yAxisIndex: 0,
            itemStyle: {
              normal: {
                areaStyle: {
                  color: '#37a2da'
                },
                color: _that.punctualityColor ? _that.punctualityColor : '#3888fa'
              }
            },
            data: _that.chartData,
            animationDuration: 2800,
            animationEasing: 'quadraticOut'
          }
        ]
      })
    }
  }
}
</script>

<style lang='scss' scoped>
  .chart {
    ::v-deep div:last-child{
      z-index: 11;
    }
  }
</style>
