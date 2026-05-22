<template>
  <!-- 速度图表 -->
  <div
    id="KGDEcharts"
    :class="className"
    :style="{ height: height, width: width }"
  />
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
      speedVOdata: [],
      speedVOStatus: [],
      onOffVOList: [],
      onOffVOStatus: [],
      List: [],
      nowOptions: {
        title: {
          text: '开关机待机折线图',
          show: false
        },
        grid: {
          right: '0%',
          top: '10%',
          left: '0%',
          bottom: '5%',
          containLabel: true
        },
        xAxis: {
          show: true,
          type: 'category',
          splitLine: {
            show: false
          },
          axisLabel: {
            show: true // 不显示坐标轴上的文字
          },
          axisTick: {
            show: false // 不显示坐标轴刻度线
          },
          triggerEvent: true
        },
        yAxis: {
          type: 'category',
          boundaryGap: false,
          data: ['关机', '运行', '待机'],
          splitLine: {
            show: true,
            lineStyle: {
              type: 'dashed' // 将分割线设置为虚线
            }
          },
          axisLine: {
    show: false // 隐藏 Y 轴的轴线
  },
  axisTick: {
    show: false // 隐藏 Y 轴的刻度线
  },
  axisLabel: {
    show: true // 显示 Y 轴的数据标签
  },
        },
        series: [
          {
            type: 'line',
            step: 'start',
            showSymbol: false,
            data: [],
            lineStyle: {
              color: '#1890ff'
            },

            itemStyle: {
              normal: {
                color: '#d8ebfd'
              }
            },
            symbol: 'emptyCircle', // 几何圆
            symbolSize: 8
          }
        ]
      },
      oneDay: 1000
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

        // this.$nextTick(() => {
        this.speedVOdata = val.onOffVOList

        //   this.nowChart();
        //   this.initChart(this.handleSeries());
        // });
      }
    }
  },
  mounted() {
    if (this.chart) {
      this.chart.dispose()
      this.chart = null
    }

    this.$nextTick(() => {
      //   this.initChart(this.handleSeries());
      this.nowChart()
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
    nowChart() {
      const that = this
      var data = []
      var now = new Date()

      var value = this.speedVOdata ? this.speedVOdata : '待机'

      for (var i = 0; i < 60; i++) {
        now = new Date(+now + this.oneDay)

        data.push(this.randomData(now, value))
      }
      // 基于准备好的dom，初始化echarts实例
      var myChart = echarts.init(document.getElementById('KGDEcharts'))

      // 绘制图表
      var temp = 59
      const options = Object.assign(that.nowOptions, {})
      options.series.forEach((item) => {
        item.data = data

        item.markPoint = {
          data: [
            [
              {
                symbol: 'none',
                x: '95%'
              },
              {
                symbol: 'circle',
                name: '实时数据',
                value: data[temp].value[1],
                xAxis: data[temp].value[0]
              }
            ]
          ]
        }
      })
      myChart.setOption(options)
      // 1秒定时器
      setInterval(() => {
        for (var i = 0; i < 1; i++) {
          data.shift()
          now = new Date(+now + this.oneDay)
          data.push(this.randomData(now, value))
        }
        myChart.setOption(options)
        myChart.resize()
        window.addEventListener('resize', myChart.resize)
      }, 1000)
      console.log(data, '12313')
    },
    randomData(now, value) {
      value = this.speedVOdata ? this.speedVOdata : '待机'
      var valueName =
        now.getFullYear() +
        '/' +
        (now.getMonth() + 1) +
        '/' +
        now.getDate() +
        ' ' +
        (now.getHours() >= 10 ? now.getHours() : '0' + now.getHours()) +
        ':' +
        (now.getMinutes() >= 10 ? now.getMinutes() : '0' + now.getMinutes()) +
        ':' +
        (now.getSeconds() >= 10 ? now.getSeconds() : '0' + now.getSeconds())
      return {
        name: now.toString(),
        value: [valueName, value]
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.chart {
  ::v-deep div:last-child {
    z-index: 11;
  }
}
</style>
