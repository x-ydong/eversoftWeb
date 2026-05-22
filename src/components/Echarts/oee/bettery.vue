<template>
  <div :class="className" :style="{ height: height, width: width }" />
</template>

<script>
import echarts from 'echarts'
import { debounce, formatDate, parseTime } from '@/utils'
export default {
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
    chartData: {
      require: true,
      type: Array,
      default: function() {
        return []
      }
    },
    chartTitle: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      chart: null
    }
  },
  mounted() {
    this.initChart()
    this.__resizeHandler = debounce(() => {
      if (this.chart) {
        this.chart.resize()
      }
    }, 100)
    window.addEventListener('resize', this.__resizeHandler)
  },
  beforeDestroy() {
    if (!this.chart) {
      return
    }
    window.removeEventListener('resize', this.__resizeHandler)
    this.chart.dispose()
    this.chart = null
  },
  methods: {
    showPage() {
      setTimeout(() => {
        this.chart.resize()
        this.initChart()
      }, 100)
    },

    initChart() {
      this.chart = echarts.init(this.$el)
      this.chart.setOption({
        title: {
          text: this.chartTitle,
          textStyle: {
            color: '#fff',
            fontSize: 14,
            fontWeight: 'normal'
          },
          bottom: 4,
          left: 20
        },
        tooltip: {},
        // 图表底板
        grid: {
          height: 'auto',
          width: 'auto',
          left: 20,
          right: 20,
          top: 34,
          bottom: 8,
          show: false,
          containLabel: true
        },
        xAxis: {
          data: [
            'OEE',
            'EA',
            'EP',
            'QP',
            'TEEP'
          ],
          axisLine: {
            show: false
          },
          axisTick: {
            show: true,
            alignWithLabel: true,
            lineStyle: {
              width: 4,
              color: '#f5f3f3',
              type: 'dotted'
            }
          },
          axisLabel: {
            interval: 0,
            show: true,
            margin: 14,
            fontSize: 14,
            textStyle: {
              color: '#ffffff'
            }
          }
        },
        yAxis: [{
          type: 'value',
          gridIndex: 0,
          min: 0,
          max: 100,
          interval: 20,
          // splitNumber: 4,
          splitLine: {
            show: false
          },
          axisTick: {
            show: true,
            alignWithLabel: true,
            lineStyle: {
              width: 4,
              color: '#f5f3f3',
              type: 'dotted'
            }
          },
          axisLine: {
            show: false
          },
          axisLabel: {
            show: true,
            fontSize: 14,
            textStyle: {
              color: '#ffffff'
            }

          }
        }],
        series: [
          {
            // name: '',
            tooltip: {
              formatter: function(value) {
                return value.name + ':' + value.data + '%'
              }
            },
            type: 'bar',
            barWidth: 25,
            itemStyle: {
              normal: {
                label: {
                  formatter: function(value) {
                    if (value.data !== 0) {
                      return value.data.toFixed(1) + '%'
                    } else {
                      return value.data + '%'
                    }
                  },
                  show: true, // 开启显示
                  position: 'top', // 在上方显示
                  textStyle: { // 数值样式
                    color: '#fff'
                  }
                },
                color: new echarts.graphic.LinearGradient(0, 1, 0, 0, [{
                  offset: 0,
                  color: '#fff'
                },
                {
                  offset: 0.5,
                  color: '#fff'
                },
                {
                  offset: 0.6,
                  color: 'yellow'
                },
                {
                  offset: 1,
                  color: 'red'
                }
                ])
                // color: '#10bffc'
              }
            },
            data: this.chartData,
            z: 10,
            zlevel: 0
          },
          {
            // 分隔
            tooltip: {
              show: false
            },
            type: 'pictorialBar',
            itemStyle: {
              normal: {
                color: '#9ebbec'
              }
            },
            symbolRepeat: 'fixed',
            symbolMargin: 2,
            symbol: 'rect',
            symbolClip: true,
            symbolSize: [25, 3],
            symbolPosition: 'start',
            symbolOffset: [0, -1],
            data: this.chartData,
            width: '100%',
            z: 0,
            zlevel: 1
          }
        ]

      })
    }

  }
}
</script>
<style lang="scss" scoped>

</style>
