<template>
  <div style="position:relative;width:100%;height:100%">
    <div v-loading="loading" :class="className" :style="{ height: height, width: width }" />
    <!-- 日期选择 -->
    <div class="date_picker">
      <el-date-picker
        v-model="nowDate"
        :disabled="dateEnable"
        size="mini"
        prefix-icon="null"
        :clearable="false"
        type="daterange"
        style="width:210px"
        :picker-options="pickerOptions"
        @change="dateChange"
      />
    </div>

    <div v-show="showBox" class="conten_box flex">
      <div class="left_con flex_column">
        <div class="item">
          <div class="tit_label">
            物料
          </div>
          <div class="val_box" />
        </div>
        <div class="item">
          <div class="tit_label">
            外协
          </div>
          <div class="val_box" />
        </div>
        <div class="item">
          <div class="tit_label">
            模具
          </div>
          <div class="val_box" />
        </div>
      </div>
      <div class="btn_con flex">
        <el-button round type="primary" style="width: 50%;">
          同步ERP
        </el-button>
      </div>
    </div>
  </div>

</template>

<script>
import echarts from 'echarts'
import { initData } from '@/api/data'

// require('echarts/theme/macarons') // echarts 主题
import { debounce, formatDate, parseTime } from '@/utils'
import planMethods from '@/api/production/plan'
import { queryMachNum } from '@/api/base/machine'
export default {
  props: {
    className: {
      type: String,
      default: 'chart2'
    },
    width: {
      type: String,
      default: '100%'
    },
    height: {
      type: String,
      default: '100%'
    },
    postData: {
      type: Object,
      default: () => {
        return {}
      }
    },
    machId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      showBox: false,
      value1: '',
      value2: '',
      value3: '',
      loading: false,
      machineNum: 100,
      nowDate: [
        formatDate(new Date()) + ' ' + '00:00:00',
        formatDate(new Date()) + ' ' + '23:59:59'
      ],
      chart: null,
      planData: null,
      cateData: [],
      cateRander: [],
      gantaData: [],
      // 产线id
      lineId: null,
      markLineTime: null,
      timer: null,
      colorCount: 1, // 呼吸灯初始颜色
      colorDirection: false, // 呼吸灯颜色值累加方向
      // 工单号系列
      urgentIds: [],
      oeeW: [],
      oeeM: [],
      oeeY: [],
      dateVal: [new Date(), new Date()],
      pickerOptions: {
        onPick: time => {
          // 当第一时间选中才设置禁用
          if (time.minDate && !time.maxDate) {
            this.timeOptionRange = time.minDate
          }
          if (time.maxDate) {
            this.timeOptionRange = null
          }
        },
        disabledDate: time => {
          const timeOptionRange = this.timeOptionRange
          const secondNum = 60 * 60 * 24 * 6 * 1000
          if (timeOptionRange) {
            return (
              time.getTime() > timeOptionRange.getTime() + secondNum ||
              time.getTime() < timeOptionRange.getTime() - secondNum
            )
          }
        }
      },
      dateEnable: false,
      detail: {},
      init: false
    }
  },
  watch: {
    postData: {
      handler(obj) {
        if (obj.ganteFlag) {
          this.showBox = true
          this.height = 'calc(100% - 180px)'
          this.nowDate = obj.dateVal
          this.dateEnable = true
        }
        setTimeout(() => {
          this.getMachNum()
          this.getPlanData(obj.data)
        }, 1000)
      },
      deep: true,
      immediate: true
    }
  },

  created() {
    var _this = this
    _this.timer = setInterval(() => {
      _this.updateMarkLine()
    }, 5 * 60 * 1000)
  },
  mounted() {
    this.__resizeHandler = debounce(() => {
      if (this.chart) {
        this.chart.resize()
        this.resizeCategory()
      }
    }, 100)
    window.addEventListener('resize', this.__resizeHandler)
  },
  beforeDestroy() {
    if (!this.chart) {
      return
    }
    if (this.timer) {
      clearInterval(this.timer)
    }
    window.removeEventListener('resize', this.__resizeHandler)
    this.chart.dispose()
    this.chart = null
  },
  methods: {
    dateChange(e) {
      const list = e.map(ele => {
        return formatDate(ele)
      })
      list[0] = list[0] + ' ' + '00:00:00'
      list[1] = list[1] + ' ' + '23:59:59'
      this.nowDate = list
      this.fetchData(list)
    },

    async fetchData(date) {
      const url = '/mes/work-plan/machinePlan'
      const params = {
        current: 1,
        size: 100000,
        machPlanDate: date,
        lineId: undefined,
        workGroup: undefined,
        machId: this.machId
      }
      this.loading = true
      const res = await initData(url, params)
      if (res.success) {
        this.loading = false
        this.getPlanData(res.data.content)
      } else {
        this.loading = false
      }
    },

    getCurrentDate(list) {
      this.nowDate = list
      this.getPlanData()
    },

    // 时间线
    updateMarkLine() {
      this.chart.setOption(
        {
          series: [
            {
              id: 'timeline',
              markLine: {
                data: [
                  {
                    tooltip: {
                      trigger: 'item',
                      formatter: function(data) {
                        const res = '当前时间:' + data.value
                        return res
                      }
                    },
                    xAxis: parseTime(new Date())
                  }
                ]
              }
            }
          ]
        },
        {
          replaceMerge: ['timeline']
        }
      )
    },

    initChart() {
      // echarts挂载
      this.chart = echarts.init(document.querySelector('.chart2'))
      this.chart.clear()
      // 配置项
      this.chart.setOption(
        {
          animation: false,
          tooltip: {},
          // 底层背景
          backgroundColor: '#11408e',
          dataZoom: [
            // 顶部横轴滚动条
            {
              xAxisIndex: 0,
              id: 'topScroll',
              type: 'slider',
              filterMode: 'weakFilter',
              showDataShadow: false,
              fillerColor: 'rgb(109,138,186)',
              top: 6,
              // width: '100%',
              left: 300,
              right: 100,
              height: 18,
              borderColor: 'rgb(60,105,180)',
              backgroundColor: 'rgb(31,77,154)',
              handleSize: 20,
              handleStyle: {
                color: '#fff'
              },
              labelFormatter: function(value, index) {
                return parseTime(value, '{m}-{d} {h}:{i}')
              },
              showDetail: true,
              // 文字颜色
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
            },
            {
              type: 'slider',
              yAxisIndex: 0,
              zoomLock: true,
              width: 10,
              right: 10,
              top: 47,
              bottom: 8,
              start: 0,
              end: ((20 / this.machineNum) * 100) > 99 ? 99 : Math.floor(((20 / this.machineNum) * 100)),
              handleSize: 0,
              showDetail: false
            },
            {
              type: 'inside',
              id: 'insideY',
              yAxisIndex: 0,
              start: 0,
              end: ((20 / this.machineNum) * 100) > 99 ? 99 : Math.floor(((20 / this.machineNum) * 100)),
              zoomOnMouseWheel: false,
              moveOnMouseMove: true,
              moveOnMouseWheel: true
            }
          ],
          // 图表底板
          grid: {
            height: 'auto',
            width: 'auto',
            left: 168,
            right: 15,
            top: 34,
            bottom: 8,
            show: false,
            // 背景色生效必须show:true
            // backgroundColor: 'rgb(186,205,237)',
            containLabel: true
          },
          xAxis: [
            {
              position: 'top',
              // x轴类型为时间轴
              type: 'time',
              minInterval: 3600 * 0.5 * 1000,
              maxInterval: 3600 * 12 * 1000,
              min: new Date(this.nowDate[0]),
              max: new Date(this.nowDate[1]),
              axisLabel: {
                // 强制显示所有标签
                // interval: 0,
                color: '#fff',
                fontSize: 12,
                fontWeight: 'bold',
                fontFamily: 'TimesNewRomanPSMT',
                margin: 7,
                align: 'center',
                formatter: function(value, index) {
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
              // type: 'category',
              data: this.cateData,
              // y轴
              inverse: true,
              /* 最小刻度和最大刻度即y轴显示的类目数量 */
              min: 20,
              max:
                this.machineNum <= 20
                  ? 20
                  : this.cateData.length - 1,
              axisLabel: {
                show: false
              },
              // 坐标轴轴线
              axisLine: {
                show: false
              },
              //  坐标轴在 grid 区域中的分隔区域
              splitArea: {
                show: true,
                areaStyle: {
                  color: 'rgb(164,193,241)'
                }
              },
              // 横向分割线
              splitLine: {
                show: true,
                lineStyle: {
                  width: 6,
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
          ],
          // 坐标轴指示器
          axisPointer: {
            show: true,
            type: 'line',
            triggerTooltip: false,
            link: { xAxisIndex: 'all' },
            label: {
              backgroundColor: '#777'
              // formatter(params) {
              //   return <div style='{color:red}'>{params.value}</div>
              // }

            }
          },
          series: [
            {
              type: 'line',
              id: 'timeline',
              markLine: {
                lineStyle: {
                  normal: {
                    // 实线
                    type: 'solid',
                    color: '#fff',
                    width: 1,
                    shadowColor: 'rgba(0, 0, 0, 0.3)',
                    shadowOffsetX: 1
                  }
                },
                symbol: ['circle', 'circle'],
                symbolSize: 8,
                silent: false,
                label: {
                  show: false
                },
                emphasis: {
                  label: {
                    show: false
                  }
                },
                data: [
                  {
                    tooltip: {
                      trigger: 'item',
                      formatter: function(data) {
                        const res = '当前时间:' + data.value
                        return res
                      }
                    },
                    xAxis: parseTime(new Date())
                  }
                ]
              }
            },
            ...this.gantaData,
            {
              id: 'y2',
              tooltip: {
                trigger: 'item',
                formatter: function(data) {
                  return `设备名：${data.name}<br/>
                  设备型号：${data.value[1]}<br/>
                  任务数：${data.value[3]}/${data.value[7]}<br/>
                  状态：${data.value[5]}
                  `
                }
              },
              type: 'custom',
              renderItem: this.renderAxisLabelItem,
              name: '设备',
              encode: {
                x: -1,
                y: 0,
                tooltip: [3]
              },
              data: echarts.util.map(this.cateRander, (item, index) => {
                return [index].concat(item)
              })
            },
            {
              id: 'y1',
              tooltip: {
                trigger: 'item',
                formatter: function(data) {}
              },
              type: 'custom',
              renderItem: this.renderAxisLabelItem2,
              encode: {
                x: -1,
                y: 0,
                tooltip: [3, 4]
              },
              data: echarts.util.map(this.cateRander, (item, index) => {
                return [index].concat(item)
              })
            }
          ]
        },
        true)
      // this.chartClick()
      if (!this.init) {
        this.init = true
        this.chartEvents()
      }
      this.resizeCategory()
    },

    chartClick() {
    /*   this.chart.off('click')
      this.chart.on('click', params => {
        if (params.seriesName === '设备') {
          this.dialogVisible = true
          this.getOEEdata(params.data[8], formatDate(new Date()))
        }
      }) */
    },

    // 获取OEE
    getOEEdata(muchId, date) {
      planMethods.queryOee(muchId, date).then(res => {
        if (res.success) {
          // 解析电池图数据
          const wol = []; const mol = []; const yol = []
          for (const index in res.data.content.weekOee) {
            wol.push(res.data.content.weekOee[index])
          }
          for (const index in res.data.content.monthOee) {
            mol.push(res.data.content.monthOee[index])
          }
          for (const index in res.data.content.yearOee) {
            yol.push(res.data.content.yearOee[index])
          }
          wol.forEach(item => {
            item = Math.round(item)
          })
          mol.forEach(item => {
            item = Math.round(item)
          })
          yol.forEach(item => {
            item = Math.round(item)
          })
          this.oeeW = wol
          this.oeeM = mol
          this.oeeY = yol
          this.$refs.woc.showPage()
          this.$refs.moc.showPage()
          this.$refs.yoc.showPage()
        }
      })
    },

    async getMachNum(groupType) {
      const res = await queryMachNum(groupType)
      if (res.success) {
        this.machineNum = res.data.content
      }
    },

    // 获取图表数据
    async getPlanData(data) {
      this.chart = echarts.init(document.querySelector('.chart2'))
      this.chart.clear()
      this.gantaData = []
      // const planData = data.filter(item => item.workPlanList.length > 0)
      const planData = data
      this.planData = planData
      if (planData) {
        this.cateData = planData.map(item => {
          return {
            model: item.model,
            // value用于图形数据映射
            value: item.machName
          }
        })
        const preidx = planData.findIndex(ele => ele.groupType === 'PREPRESS')
        const cutidx = planData.findIndex(ele => ele.groupType === 'CUTTING')
        const printidx = planData.findIndex(ele => ele.groupType === 'PRINT')
        const postidx = planData.findIndex(ele => ele.groupType === 'POSTPRINT')
        const formidx = planData.findIndex(ele => ele.groupType === 'FORMING')
        this.cateRander = planData.map((item, index) => {
          let errorState = '正常'
          if (item.errorState && item.errorState instanceof Array) { errorState = item.errorState.join() }

          const list = [
            item.model || null,
            item.machName,
            item.planNumber || 0,
            '',
            errorState,
            '',
            item.planTotal,
            item.machId
          ]
          return list
        })
        if (this.cateRander.length > 0) {
          preidx !== -1 ? (this.cateRander[preidx][3] = 'PREPRESS') : ''
          cutidx !== -1 ? (this.cateRander[cutidx][3] = 'CUTTING') : ''
          printidx !== -1 ? (this.cateRander[printidx][3] = 'PRINT') : ''
          postidx !== -1 ? (this.cateRander[postidx][3] = 'POSTPRINT') : ''
          formidx !== -1 ? (this.cateRander[formidx][3] = 'FORMING') : ''
        }
        // 甘特图形数据筛选
        for (const item of planData) {
          if (item.workPlanList !== null && item.workPlanList.length > 0) {
            this.gantaData = this.gantaData.concat(
              item.workPlanList.map((ele, index) => {
                let eleColor = '#2b6edd'
                if (ele.isCache) eleColor = '#D2B42C'
                if (!ele.isCache && ele.overTime) eleColor = '#f53b57'
                if (ele.produceState === 'HALF' || ele.produceState === 'START') eleColor = '#fa7f00'
                if (ele.produceState === 'FINISH') eleColor = '#7a7374'
                return {
                  name: ele.id,
                  value: [
                    item.machName, // 0.机台名称-对应纵轴类目
                    ele.start, // 1.开始时间
                    ele.end, // 2.结束时间
                    ele.workCode, // 3.工单号
                    ele.number, // 4.任务数
                    eleColor, // 5.颜色
                    ele.title, // 6.用于提示的信息
                    ele.id, // 7.任务id
                    ele.locked, // 8.锁定标识
                    ele.finishedNumber, // 9.完成数
                    ele.overTime, // 10.是否超期标识
                    item.groupType, // 11.groupType
                    ele.lossTime, // 12.耗时
                    ele.isCache, // 13.isCache
                    ele.uuid, // 14 uuid
                    ele.deliveryTime, // 15交货日期
                    ele.prodName, // 16产品名
                    ele.workId, // 17工单号
                    ele.emergState, // 18 加急
                    ele.emergRemark, // 19 加急原因
                    ele.free // 20是否空闲
                  ]
                }
              })
            )
          }
        }
        // 筛选出工单 不同的工单号就是不同的系列
        let workidArr = []
        // 加急的数组清空
        this.urgentIds = []
        const allGantaSeries = []
        this.gantaData.forEach(item => {
          workidArr.push(item.value[17])
          if (item.value[18] === 'URGENT') this.urgentIds.push(item.value[17])
        })
        this.urgentIds = [...new Set(this.urgentIds)]
        workidArr = [...new Set(workidArr)]
        workidArr.forEach(id => {
          const arr = []
          this.gantaData.forEach(item => {
            if (id === item.value[17]) arr.push(item)
          })
          allGantaSeries.push({
            tooltip: {
              trigger: 'item',
              formatter: (data) => {
                const str = data.value[18] === 'STOP' ? `挂起原因:${data.value[19]}<br/>` : data.value[18] === 'URGENT' ? `加急原因:${data.value[19]} <br/>` : ''
                return `设备名:${this.detail.machName}<br/>工单号: ${data.value[3]}<br/>成品名:  ${data.value[16]}<br/>${this.detail.title} <br/>开始时间:  ${this.detail.start} <br/>结束时间:  ${this.detail.end} <br/>交货时间:  ${this.detail.deliveryTime} <br/>耗时:  ${this.detail.lossTime} min <br/>${str}`
              },
              extraCssText: 'width:300px; white-space:pre-wrap '
            },
            // 超出坐标系裁切图形
            clip: true,
            type: 'custom',
            // 使用自定义的图形元素
            renderItem: this.renderItem,
            name: id + '甘特图',
            itemStyle: {
              color: '#3FA7DC',
              borderColor: '#bacded',
              borderWidth: 0.5
            },
            encode: {
              x: [1, 2],
              y: 0,
              tooltip: ['startTime', 'endTime', 'tipMsg']
            },
            dimensions: [
              'machName', // 0.机台名称-对应纵轴类目
              'startTime', // 1.开始时间
              'endTime', // 2.结束时间
              'sheetCode', // 3.工单号
              'taskNum', // 4.任务数
              'taskColor', // 5.颜色
              'tipMsg', // 6.用于提示的信息
              'taskId', // 7.任务id
              'lockFlag', // 8.锁定标识
              'finishNum', // 9.完成数
              'overDueFlag', // 10.是否超期标识
              'groupType', // 11.groupType
              'lossTime' // 12.耗时
            ],
            data: arr
          })
        })
        this.gantaData = allGantaSeries
      }
      // 更新数据后自动更新图表
      this.initChart()
    },

    // 渲染纵轴图形
    renderAxisLabelItem(params, api) {
      const y = api.coord([0, api.value(0)])[1]
      if (y < params.coordSys.y + 5) {
        return
      }
      const height = api.size([0, 1])[1] * 0.8
      return {
        type: 'group',
        // 自定义渲染纵轴图形位置
        position: [66, y],
        children: [
          // 最底层白色底边
          {
            type: 'rect',
            shape: {
              x: 2,
              y: 0.5 * -height + 1,
              width: 98,
              height: height,
              r: [0, 0, 5, 8]
            },
            style: api.style({
              fill: '#bdceea'
            })
          },
          // 主要文字容器
          {
            type: 'rect',

            shape: {
              x: 0,
              y: 0.5 * -height,
              width: 100,
              height: height,
              r: [3, 3, 3, 3],
              layout: 'cover'
            },
            style: api.style({
              fill: '#3963a7'
              // 以下可代替最底层白色底边
              /* shadowColor: '#bdceea',
              shadowOffsetX: 0.5,
              shadowOffsetY: 1.5 */
              // 描边
              // stroke: '#bdceea'
            })
          },
          // 任务数容器
          {
            type: 'rect',
            shape: {
              x: 66,
              y: 0.4 * height < 12 ? 0.5 * -height + 2 : 0.5 * -height + 1,
              width: 32,
              height: 0.4 * height < 12 ? 12 : 14,
              r: [8, 8, 8, 8]
            },
            style: api.style({
              fill: api.value(5) === '正常' ? '#bdceea' : `rgb(225,${this.colorCount},${this.colorCount})`,
              text: `${api.value(3)}`,
              truncate: {
                ellipsis: '...',
                outerWidth: 32,
                outerHeight: 0.4 * height < 12 ? 12 : 14
              },
              textOffset: [0, 1],
              textFill: api.value(5) === '正常' ? '#11408e' : `rgb(${255 - this.colorCount}, ${255 - this.colorCount}, ${255 - this.colorCount})`
            })
          },
          // 设备型号渲染
          {
            type: 'text',
            style: {
              x: 5,
              y: 0.5 * -height + 8,
              truncate: {
                ellipsis: '..',
                outerWidth: 66,
                outerHeight: 0.8 * height
              },
              //  文字内边距
              // textPadding:0,
              text: api.value(1),
              fontSize: 11,
              textVerticalAlign: 'center',
              textAlign: 'left',
              textFill: '#e7e5e4'
            }
          },
          // 设备名称渲染
          {
            type: 'text',
            style: {
              x: 5,
              y: 0.3 * height,
              truncate: {
                ellipsis: '..',
                outerWidth: 66,
                outerHeight: 0.5 * height
              },
              text: api.value(2),
              fontSize: 11,
              textVerticalAlign: 'center',
              textAlign: 'left',
              textFill: '#e7e5e4'
            }
          }
        ]
      }
    },

    // 渲染纵次轴印刷类型文字
    renderAxisLabelItem2(params, api) {
      const y = api.coord([0, api.value(0)])[1]
      if (y < params.coordSys.y + 5) {
        return
      }
      return {
        position: [10, y],
        type: 'text',
        style: {
          x: 5,
          y: -5,
          truncate: {
            ellipsis: '..',
            outerWidth: 66
          },
          text:
            api.value(4) === 'PREPRESS'
              ? '印前'
              : api.value(4) === 'CUTTING'
                ? '裁切'
                : api.value(4) === 'PRINT'
                  ? '印刷'
                  : api.value(4) === 'POSTPRINT'
                    ? '印后'
                    : api.value(4) === 'FORMING'
                      ? '成型'
                      : '',
          fontSize: 18,
          fontWeight: 'bold',
          fontFamily: 'SimSun',
          textVerticalAlign: 'center',
          textAlign: 'left',
          textFill: '#bdceea'
        }
      }
    },

    // 在渲染时，data中的每个数据项都会调用这个方法
    renderItem(params, api) {
      const categoryIndex = api.value(0) // 取出data中数据项的第一个维度的值
      // 计划开始日期(在屏幕上的像素值)
      const planStartDate = api.coord([api.value(1), categoryIndex]) // 将数据项中的数值对应的坐标系上的点，转换为屏幕上的像素值
      // 坐标系上的点：是数据项映射到坐标系的x轴和y轴后，对应的位置
      // 屏幕上的像素值：是坐标系上的点，在屏幕上的位置
      // 计划结束日期(在屏幕上的像素值)
      const planEndDate = api.coord([api.value(2), categoryIndex])
      // 由于data.value中维度1和维度2的数据会被映射到x轴，而x轴的type为time，即时间轴，
      // 设置图形的高度
      const height = api.size([0, 1])[1] * 0.8
      // const width = planEndDate[0] - planStartDate[0]
      const textSize = Math.floor((height * 0.9) / 2)
      // 使用graphic图形元素组件，绘制矩形
      const rectShape1 = echarts.graphic.clipRectByRect(
        {
          // 矩形的位置
          x: planStartDate[0],
          y: planStartDate[1] - height / 2,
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
      const text = api.value(3) + '\n' + api.value(4)
      // 设置绘制的矩形的元素定义
      return (
        rectShape1 && {
          type: 'group',
          children: [
            {
              // 类型为矩形
              type: 'rect',
              // invisible: api.value(20),
              silent: api.value(20),
              // 具体形状
              shape: rectShape1,
              // 鼠标悬浮时图形表现出来的样式
              styleEmphasis: {
                // 填充
                fill: '#ab86c0'
                // 描边
                // stroke: 'red'
              },
              // 是否渐进式渲染。当图形元素过多时才使用，用大于 0 的数字表示渲染顺序
              progressive: 1,
              // 样式
              style: api.style({
                lineWidth: 1,
                stroke: api.value(18) === 'URGENT' ? `rgb(255,${this.colorCount},${this.colorCount})` : api.value(20) ? '#a4c1f1' : '#bacded',
                fill: api.value(20) ? '#9fbceb' : api.value(5),
                shadowColor: api.value(18) === 'URGENT' ? `rgb(255,${this.colorCount},${this.colorCount})` : 'rgba(255,255,255,0)',
                shadowBlur: 3
              })
            },
            // 内部主要文字
            {
              type: 'text',
              clip: true,
              invisible: api.value(20),
              silent: true,
              style: {
                x: planStartDate[0] + (planEndDate[0] - planStartDate[0]) / 2,
                y: planStartDate[1],
                text: text,
                fontSize: textSize,
                fontWeight: 'bold',
                fontFamily: 'SimSun',
                textVerticalAlign: 'center',
                textAlign: 'center',
                textFill: '#fff',
                truncate: {
                  ellipsis: '..',
                  outerWidth: (planEndDate[0] - planStartDate[0]) * 0.9,
                  outerHeight: height
                }
              }
            }

          ]
        }
      )
    },
    chartEvents() {
      this.chart.on('mouseover', async param => {
        if (param.seriesName && param.seriesName.includes('甘特图')) {
          const val = param.value
          const res = await planMethods.queryTask({ group: val[11], id: val[7], isCache: false })
          if (res.success) {
            this.detail = res.data.content
          }
        }
      })
    },
    // 屏幕变化动态计算甘特图的显示行高度
    resizeCategory() {
      // 坐标系的高度
      const girdHeight = this.chart.getHeight()
      // 通过动态监控chart的高度 通过类目轴高度/单个类目的高度= 类目的个数
      let count = Math.floor(girdHeight / 40)
      let end = ''
      let yMax = ''
      let showSliderY = true
      if (count <= this.cateData.length) {
        count -= 1// 实际显示的类目个数总是要多一个 坐标系在换算end的值的时候应该是向上取整的 所以这里要多减一个
        if (count <= 5) count -= 1 // 且在小于五的时候这个向上取整导致的偏差更大 所以再减一个
        yMax = this.cateData.length
        end = Math.floor((count / this.cateData.length) * 100)
      } else {
        showSliderY = false
        count += 1
        if (this.cateData.length <= 5) count += 1
        yMax = count
        end = 99
      }

      this.chart.setOption({
        dataZoom: [
          {
            xAxisIndex: 0,
            id: 'topScroll',
            type: 'slider',
            filterMode: 'weakFilter',
            showDataShadow: false,
            fillerColor: 'rgb(109,138,186)',
            top: 6,
            // width: '100%',
            left: 300,
            right: 100,
            height: 18,
            borderColor: 'rgb(60,105,180)',
            backgroundColor: 'rgb(31,77,154)',
            handleSize: 20,
            handleStyle: {
              color: '#fff'
            },
            labelFormatter: function(value, index) {
              return parseTime(value, '{m}-{d} {h}:{i}')
            },
            showDetail: true,
            // 文字颜色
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
          },
          {
            type: 'slider',
            yAxisIndex: 0,
            show: showSliderY,
            zoomLock: true,
            width: 10,
            right: 10,
            top: 47,
            bottom: 8,
            start: 0,
            end,
            handleSize: 0,
            showDetail: false
          },
          {
            type: 'inside',
            id: 'insideY',
            yAxisIndex: 0,
            start: 0,
            end,
            zoomOnMouseWheel: false,
            moveOnMouseMove: showSliderY,
            moveOnMouseWheel: showSliderY
          }
        ],
        yAxis: [
          {
            show: true,
            // type: 'category',
            data: this.cateData,
            // y轴
            inverse: true,
            /* 最小刻度和最大刻度即y轴显示的类目数量 */
            min: 20,
            // max:
            //     this.cateData.length <= 20
            //       ? 20
            //       : this.cateData.length - 1,
            max: yMax,
            axisLabel: {
              show: false
            },
            // 坐标轴轴线
            axisLine: {
              show: false
            },
            //  坐标轴在 grid 区域中的分隔区域
            splitArea: {
              show: true,
              areaStyle: {
                color: 'rgb(164,193,241)'
              }
            },
            // 横向分割线
            splitLine: {
              show: true,
              lineStyle: {
                width: 6,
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

      })
    }
  }
}
</script>
<style lang="scss" scoped>
  .date_picker {
      position: absolute;
      z-index: 999 !important;
      top: 4px;
      left: 12px;
    }

.conten_box{
  width: 100%;
  height: 180px;
  .left_con{
    width:80%;
    justify-content: space-around;
    .item{
      height: 56px;
      width: 100%;
      display: flex;
      .tit_label{
        width:100px;
        text-align: center;
        font-size: 16px;
        font-weight: 500;
        color: #666;
        line-height: 50px;
      }
      .val_box{
        width:100%;
        border:1px solid #e2e2e2;
        border-radius: 2px;
      }
    }
  }
  .btn_con{
    width: 20%;
    justify-content: center;
    flex-direction:column ;
   align-items: center;
  }
}

</style>

<style rel="stylesheet/scss" lang="scss">
.date_picker {
    .el-range-editor--mini .el-range-input {
      background: transparent;
      color: #22509a;
      font-family: Impact;
      font-size: 14px;
    }
    .el-range-editor--mini.el-input__inner {
      height: 22px;
    }
    .el-range-editor--mini .el-range-separator {
      line-height: 13px;
    }
    .el-input__inner {
      background-color: #a4c1f1;
      border-radius: 15px;
      font-size: 16px;
      font-family: Impact;
      border: 2px solid #6692da;
      color: #22509a;
    }
    .el-input--suffix .el-input__inner {
      padding-right: 25px;
    }
  }

</style>
