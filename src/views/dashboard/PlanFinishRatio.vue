<template>
  <div v-loading="finishLoading">
    <!-- <div class="title">
      {{ timeLabel }}计划工时利用率/实际工时利用率/计划达成率
    </div> -->
    <div
      ref="echar1"
      :class="className"
      :style="{ height: height, width: width }"
    />
    <div
      ref="echar2"
      :class="className"
      :style="{ height: height, width: width }"
    />
    <div
      ref="echar3"
      :class="className"
      :style="{ height: height, width: width }"
    />
  </div>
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
      default: '200px'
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
    }
  },
  data() {
    return {
      chart1: null,
      chart2: null,
      chart3: null,
      finishLoading: true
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
        if (val.length === 3) {
          this.finishLoading = false
          this.$nextTick(() =>
            this.chartData.forEach(item => {
              this.initChart(this.handleSeries(item))
            })
          )
        }
      }
    },
    currentTime(val) {
      this.finishLoading = true
    }
  },
  mounted() {
    this.$nextTick(() =>
      this.chartData.forEach(item => {
        this.initChart(this.handleSeries(item))
      })
    )
  },
  beforeDestroy() {
    if (!this.chart1) {
      return
    }
    if (!this.chart2) {
      return
    }
    if (!this.chart3) {
      return
    }
    this.chart1.dispose()
    this.chart1 = null
    this.chart2.dispose()
    this.chart2 = null
    this.chart3.dispose()
    this.chart3 = null
  },
  methods: {
    finishLoadingChange(flag) {
      this.finishLoading = flag
    },
    handleSeries(chartData) {
      const arr = []
      let arr2 = []
      chartData.data.forEach(item => arr2.push(item.machName))
      const arr3 = []
      arr2 = [...new Set(arr2)]
      arr2.forEach(mach => {
        arr3.push(chartData.data.filter(item => mach === item.machName))
      })
      arr3.forEach(item => {
        const rate = []
        item.forEach(it => rate.push(it.rate))
        arr.push({
          name: `${item[0].machName}`,
          type: 'line',
          data: rate,
          animationDuration: 2800,
          animationEasing: 'quadraticOut'
        })
      })
      return { data: arr, FinishType: chartData.FinishType }
    },
    initChart(series) {
      switch (series.FinishType) {
        case '计划工时利用率':
          this.chart1 = echarts.init(this.$refs.echar1, 'macarons')
          this.chart1.clear() // echarts数据缓存问题
          this.setOptions(series, 'chart1')
          break
        case '实际工时利用率':
          this.chart2 = echarts.init(this.$refs.echar2, 'macarons')
          this.chart2.clear() // echarts数据缓存问题
          this.setOptions(series, 'chart2')
          break

        case '计划达成率':
          this.chart3 = echarts.init(this.$refs.echar3, 'macarons')
          this.chart3.clear() // echarts数据缓存问题
          this.setOptions(series, 'chart3')
          break
      }
    },
    setOptions(series, dom) {
      const _that = this
      this[dom].setOption({
        title: {
          text: `${_that.timeLabel}${series.FinishType}`,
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
              icon:
                'M891.1 580.9c-25.5 0-47.5 13.9-59.4 34.5H705.6l-99.8-199.5L529 697.5l-51.6-567.8-67.6-5.8-131 491.3H64v68.9h267.7l94.6-354.9 51.3 564.7 67.6 5.9 79.6-292 38.1 76.2h168.8c11.9 20.5 33.9 34.5 59.4 34.5 38 0 68.9-30.9 68.9-68.9 0-38-30.9-68.7-68.9-68.7z'
            },
            myBar: {
              title: 'ads',
              icon:
                'M256 392.533333h85.333333c23.466667 0 42.666667 19.2 42.666667 42.666667v290.133333c0 23.466667-19.2 42.666667-42.666667 42.666667H256c-23.466667 0-42.666667-19.2-42.666667-42.666667v-290.133333c0-23.466667 19.2-42.666667 42.666667-42.666667z m0 42.666667v290.133333h85.333333v-290.133333H256zM469.333333 128h85.333334c23.466667 0 42.666667 19.2 42.666666 42.666667v554.666666c0 23.466667-19.2 42.666667-42.666666 42.666667h-85.333334c-23.466667 0-42.666667-19.2-42.666666-42.666667V170.666667c0-23.466667 19.2-42.666667 42.666666-42.666667z m0 42.666667v554.666666h85.333334V170.666667h-85.333334zM682.666667 298.666667h85.333333c23.466667 0 42.666667 19.2 42.666667 42.666666v384c0 23.466667-19.2 42.666667-42.666667 42.666667h-85.333333c-23.466667 0-42.666667-19.2-42.666667-42.666667V341.333333c0-23.466667 19.2-42.666667 42.666667-42.666666z m0 42.666666v384h85.333333V341.333333h-85.333333z M192 810.666667h640c11.946667 0 21.333333 9.386667 21.333333 21.333333s-9.386667 21.333333-21.333333 21.333333H192c-11.946667 0-21.333333-9.386667-21.333333-21.333333s9.386667-21.333333 21.333333-21.333333z'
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
            type: 'cross'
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
        yAxis: {
          type: 'value',
          axisLine: {
            show: true
          },
          axisLabel: {
            formatter: '{value}%'
          },
          splitNumber: 2,
          min: 0,
          max: 100
        },
        series: series.data
      })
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
.title {
  color: #333;
  font-style: normal;
  font-weight: bolder;
  font-size: 20px;
  position: absolute;
  /* top:25px; */
  line-height:35px;
}
</style>
