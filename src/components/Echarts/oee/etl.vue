<template>
  <div :class="className" :style="{ height: height, width: width }" />
</template>

<script>
import echarts from 'echarts'
import { debounce, formatDate, parseTime } from '@/utils'
import { queryTask } from '@/api/production/plan'
import moment from 'moment'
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
    }
  },
  data() {
    return {
      chart: null,
      nowDate: [
        formatDate(new Date()) + ' ' + '00:00:00',
        formatDate(new Date()) + ' ' + '23:59:59'
      ],
      chartData: [],
      dateCategory: [],
      cateRander: [],
      selectDate: [formatDate(new Date()) + ' ' + '00:00:00',
        formatDate(new Date()) + ' ' + '23:59:59'],
      detail: {},
      init: false // 用来计算是否第一次给chart对象注册事件 因为只要没有销毁chart实例 每次初始化chart数据的时候就会注册一次事件 反复注册了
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
    showPage(data, date) {
      if (data && data.length > 0) {
        data.forEach(ele => {
          const sarr = ele.value[2].split(' ')
          const earr = ele.value[3].split(' ')
          sarr[0] = date
          earr[0] = date
          const str = sarr.join(' ')
          const etr = earr.join(' ')
          ele.value[2] = str
          ele.value[3] = etr
        })
        this.chartData = data
      }
      // 查询的当天日期
      const currentDate = date
      this.nowDate = [
        date + ' ' + '00:00:00',
        date + ' ' + '23:59:59'
      ]
      const cList = []
      cList.push(currentDate)
      cList.push(moment(currentDate).add(1, 'day').format('YYYY-MM-DD'))
      cList.push(moment(currentDate).add(2, 'day').format('YYYY-MM-DD'))
      this.dateCategory = cList
      const rlist = cList.map(item => {
        const list = [item]
        return list
      })
      this.cateRander = rlist
      setTimeout(() => {
        this.chart.resize()
        this.initChart()
      }, 500)
    },

    initChart() {
      const that = this
      const startDateM = +new Date(this.nowDate[0])
      const endDateM = +new Date(this.nowDate[1])
      this.chart = echarts.init(this.$el)
      this.chart.clear()
      this.chart.setOption({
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
        dataZoom: [
          {
            xAxisIndex: 0,
            id: 'topScroll',
            type: 'slider',
            filterMode: 'weakFilter',
            showDataShadow: false,
            fillerColor: 'rgb(244 244 246 / 61%)',
            top: 6,
            // width: '100%',
            left: 40,
            right: 40,
            height: 18,
            borderColor: 'rgb(60,105,180)',
            backgroundColor: 'rgb(31,77,154)',
            handleSize: 20,
            handleStyle: {
              color: '#fff'
            },
            labelFormatter: function(value) {
              return parseTime(value, '{h}:{i}')
            },
            showDetail: true,
            minSpan: 5,
            textStyle: {
              color: '#ddd',
              fontSize: '12'
            }
          },
          {
            type: 'inside',
            id: 'insideX',
            xAxisIndex: 0,
            filterMode: 'weakFilter',
            start: 0,
            end: 26,
            zoomOnMouseWheel: false,
            moveOnMouseMove: true
          }

        ],
        series: [
          {// 超出坐标系裁切图形
            clip: true,
            type: 'custom',
            zlevel: 1,
            // 使用自定义的图形元素
            renderItem: this.renderItem,
            name: '任务排程',
            tooltip: {
              trigger: 'item',
              formatter: function(data) {
                return `设备名:${that.detail.machName} <br/>
                          工单号:  ${data.value[1]} <br/>
                          成品名:  ${data.value[4]}  <br/>
                          ${that.detail.title} <br/>
                          开始时间:  ${that.detail.start} <br/>
                          结束时间:  ${that.detail.end} <br/>
                          交货时间:  ${that.detail.deliveryTime} <br/>
                          耗时:  ${that.detail.lossTime} min <br/>`
              }
            },
            itemStyle: {
              color: '#3FA7DC',
              borderColor: '#bacded',
              borderWidth: 0.5
            },
            dimensions: ['date', 'workCode', 'start', 'end', 'prodName', 'partName', 'number', 'lossTime', 'color', 'finishedNumber'],
            encode: {
              x: [2, 3],
              y: 0
            },
            data: this.chartData
          },
          {
            silent: true,
            type: 'custom',
            renderItem: this.renderAxisLabelItem,
            name: '日期',
            encode: {
              x: -1,
              y: 0
            },
            data: echarts.util.map(this.cateRander, (item, index) => {
              return [index].concat(item)
            })
          }

        ],
        xAxis: [
          {
            position: 'top',
            type: 'time',
            minInterval: 3600 * 0.5 * 1000,
            maxInterval: 3600 * 2 * 1000,
            min: startDateM,
            max: endDateM,
            axisLabel: {
              color: '#fff',
              fontSize: 12,
              fontWeight: 'bold',
              fontFamily: 'TimesNewRomanPSMT',
              margin: 7,
              align: 'center',
              formatter: function(value) {
                return parseTime(value, '{h}:{i}')
              }

            },
            splitLine: {
              show: false
            },
            axisTick: {
              show: false
            },
            axisLine: {
              show: false
            }
          },
          {
            position: 'top',
            offset: 15,
            axisLine: {
              show: true,
              lineStyle: {
                width: 17,
                color: 'rgba(102,146,218)'
              }
            }
          }
        ],
        yAxis: [
          {
            show: true,
            data: this.dateCategory,
            // y轴
            inverse: true,
            /* 最小刻度和最大刻度即y轴显示的类目数量 */
            axisLabel: {
              show: false
            },
            // 坐标轴轴线
            axisLine: {
              show: false
            },
            //  坐标轴在 grid 区域中的分隔区域
            splitArea: {
              show: false,
              areaStyle: {
                color: 'rgb(164,193,241)'
              }
            },
            // 横向分割线
            splitLine: {
              show: true,
              lineStyle: {
                width: 8,
                color: 'rgb(186,205,237)'
              }
            },
            // 刻度
            axisTick: {
              show: false,
              // inside:true,
              boundaryGap: true,
              alignWithLabel: false, // 保证刻度线和标签对齐，当boundaryGap为true的时候有效，不过boundaryGap默认就是true
              lineStyle: {
                color: '#fff'
              }
            }
          }
        ]
      }, true)
      if (!this.init) {
        this.init = true
        this.hoverEvent()
      }
    },

    hoverEvent() {
      this.chart.on('mouseover', async param => {
        if (param.seriesIndex === 0) {
          const val = param.value
          const res = await queryTask({ group: val[14], id: val[13], isCache: false })
          if (res.success) {
            this.detail = res.data.content
          }
        }
      })
    },

    renderAxisLabelItem(params, api) {
      const y = api.coord([0, api.value(0)])[1]
      if (y < params.coordSys.y + 5) {
        return
      }
      const height = api.size([0, 1])[1] * 0.18
      const textSize = Math.floor(height / 1.5)
      return {
        type: 'group',
        // 自定义渲染纵轴图形位置
        position: [0, y],
        children: [
          // 日期容器
          {
            type: 'rect',
            shape: {
              x: 20,
              y: -2.3 * height,
              width: (5 * height) < 100 ? 100 : (5 * height) > 120 ? 120 : (5 * height),
              height: height,
              r: 15,
              layout: 'cover'
            },
            style: api.style({
              fill: '#a4c1f1',
              stroke: '#6692da',
              lineWidth: 3
            })
          },
          {
            type: 'text',
            style: {
              x: 42,
              y: -1.8 * height,
              fontWeight: 'normal',
              fontFamily: 'Impact',
              truncate: {
                ellipsis: '..',
                outerWidth: 5 * height,
                outerHeight: height
              },
              text: api.value(1),
              fontSize: textSize > 16 ? 16 : textSize < 12 ? 12 : textSize,
              textVerticalAlign: 'center',
              textAlign: 'left',
              textFill: '#11408e'
            }
          }

        ]
      }
    },

    renderItem(params, api) {
      const categoryIndex = api.value(0) // 取出data中数据项的第一个维度的值
      // 计划开始日期(在屏幕上的像素值)
      const planStartDate = api.coord([api.value(2), categoryIndex])
      // 计划结束日期(在屏幕上的像素值)
      const planEndDate = api.coord([api.value(3), categoryIndex])
      // 设置图形的高度
      const height = api.size([0, 1])[1] * 0.6
      // const textSize = Math.floor((height * 0.9) / 2)
      // 使用graphic图形元素组件，绘制矩形
      const rectShape1 = echarts.graphic.clipRectByRect(
        {
          // 矩形的位置
          x: planStartDate[0],
          y: planStartDate[1] - height / 4.6,
          // 矩形的宽高
          width: planEndDate[0] - planStartDate[0],
          height: height
        },
        {
          x: params.coordSys.x,
          y: params.coordSys.y,
          width: params.coordSys.width,
          height: params.coordSys.height
        }
      )
      const text = api.value(1) + '\n' + api.value(4) + api.value(5) + '\n' + api.value(6) + '\n' + api.value(7) + 'min'
      const fillColor = api.value(8) ? api.value(8) : '#2b6edd'
      // 设置绘制的矩形的元素定义
      return (
        rectShape1 && {
          type: 'group',
          children: [
            {
              // 类型为矩形
              type: 'rect',
              // 具体形状
              shape: rectShape1,
              // 鼠标悬浮时图形表现出来的样式
              styleEmphasis: {
                // 填充
                // fill: '#ab86c0'
                // 描边
                // stroke: 'red'
              },
              // 是否渐进式渲染。当图形元素过多时才使用，用大于 0 的数字表示渲染顺序
              progressive: 1,
              // 样式
              style: api.style({
                lineWidth: 1,
                // stroke: api.value(10) ? 'red' : '#bacded',
                fill: fillColor
              })
            },
            // 内部主要文字
            {
              type: 'text',
              clip: true,
              silent: true,
              style: {
                x: planStartDate[0] + 3,
                y: planStartDate[1] + 12,
                textPadding: [1, 4, 1, 1],
                text: text,
                fontSize: 12,
                fontWeight: 'normal',
                fontFamily: 'SimSun',
                textVerticalAlign: 'center',
                textAlign: 'left',
                textFill: '#e7eef9',
                truncate: {
                  ellipsis: '..',
                  outerWidth: (planEndDate[0] - planStartDate[0]) * 1,
                  outerHeight: height
                }
              }
            },
            // 进度条
            {
              type: 'rect',
              clip: true,
              shape: {
                x: planStartDate[0],
                y: planStartDate[1] + height * 0.8,
                width:
                  (planEndDate[0] - planStartDate[0]) *
                  (api.value(9) / api.value(6)),
                height: 0.08 * height,
                r: [1, 1, 1, 1],
                layout: 'cover'
              },
              style: api.style({
                fill: '#28f82a',
                opacity: 0.8
              })
            }

          ]
        }
      )
    }
  }
}
</script>
<style lang="scss" scoped>

</style>
