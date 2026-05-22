<template>
  <div class="chart-block">
    <div :class="className" :style="{ height: height, width: width }" />
    <div class="toolbox-block">
      <el-tooltip class="item" effect="dark" content="拖拽选项" placement="top-start">
        <el-select v-model="selectPanel.value" :disabled="dynamicFlag" placeholder="请选择" @change="selectedChange">
          <el-option
            v-for="item in selectPanel.option"
            :key="item.value"
            :label="item.label"
            :value="item.value"
            :disabled="item.disabled"
          />
        </el-select>
      </el-tooltip>
      <el-tooltip class="item" effect="dark" content="实时监控" placement="top-start">
        <el-switch
          v-model="switchValue"
          active-color="#13ce66"
          inactive-color="#ff4949"
        />
      </el-tooltip>
    </div>
    <!-- 甘特图任务信息悬浮框 -->
    <div v-show="tooltipData.show" ref="ganttTooltip" class="gantt-tooltip">
      <div class="item">
        <div class="label">设备名：</div>
        <div class="content">{{ tooltipData.data.machName }}</div>
      </div>
      <div class="item">
        <div class="label">工单号：</div>
        <div class="content">{{ tooltipData.data.workCode }}</div>
      </div>
      <div class="item">
        <div class="label">成品名：</div>
        <div class="content">{{ tooltipData.data.prodName }}</div>
      </div>
      <div class="item">
        <div class="label">工艺：</div>
        <div class="content">{{ tooltipData.data.title }}</div>
      </div>
      <div class="item">
        <div class="label">开始时间：</div>
        <div class="content">{{ tooltipData.data.start }}</div>
      </div>
      <div class="item">
        <div class="label">结束时间：</div>
        <div class="content">{{ tooltipData.data.end }}</div>
      </div>
      <div class="item">
        <div class="label">交货时间：</div>
        <div class="content">{{ tooltipData.data.deliveryTime }}</div>
      </div>
      <div class="item">
        <div class="label">悖论时间：</div>
        <div class="content">{{ tooltipData.data.paradoxDesc }}</div>
      </div>
      <div class="item">
        <div class="label">延误时间：</div>
        <div class="content">{{ tooltipData.data.limitDifference }}</div>
      </div>
      <div class="item">
        <div class="label">耗时：</div>
        <div class="content">{{ tooltipData.data.lossTime }}min{{ tooltipData.data.free ? `(${tooltipData.data.lossTime - tooltipData.data.free}+${tooltipData.data.free})` : '' }}</div>
      </div>
      <div class="item">
        <div class="label">任务数：</div>
        <div class="content">{{ tooltipData.data.number }}</div>
      </div>
      <div class="item">
        <div class="label">
          {{ tooltipData.data.emergState === 'STOP' ?'挂起原因：' : tooltipData.data.emergState === 'URGENT' ? '加急原因：' : '正常' }}
        </div>
        <div class="content">{{ tooltipData.data.emergRemark }}</div>
      </div>
    </div>
  </div>
</template>

<script>
import echarts from 'echarts'
// require('echarts/theme/macarons') // echarts 主题
import { debounce, formatDate, parseTime } from '@/utils'
import { queryMachNum } from '@/api/base/machine'
import planMethods from '@/api/production/plan'
let chart = null
let planData = []
let cateData = []
let cateRander = []
let gantaData = []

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
    rightMenuVisible: {
      type: Boolean,
      required: true
    },
    dynamicFlag: {
      type: Boolean,
      required: true
    },
    shiftDown: {
      type: Boolean,
      required: true
    },
    shiftIds: {
      type: Array,
      required: true
    },
    noMore: {
      type: Boolean,
      required: true
    },
    loading: {
      type: Boolean
    }

  },
  data() {
    return {
      machineNum: 100,
      nowDate: [
        formatDate(new Date()) + ' ' + '00:00:00',
        formatDate(new Date()) + ' ' + '23:59:59'
      ],
      // 产线id
      lineId: null,
      markLineTime: null,
      timer: null,
      // 开始拖拽的数据
      dragInfo: {},
      // 拖拽的元素
      draggingEl: null,
      // 元素的生产时间
      draggingTimeLength: '',
      // 鼠标点击拖拽的偏移值
      draggingCursorOffset: [],
      // 拖拽时的阴影
      dropShadow: {},
      autoDataZoomAnimator: '',
      cartesianXBounds: [],
      cartesianYBounds: [],
      /* 拖拽功能中的事件绑定会重复绑定
        所以增加一个判断是否第一次初始化拖拽
        如果不是就禁止初始化拖拽
      */
      initDragCount: 0,
      preSeriesName: '', // 高亮的系列名
      colorCount: 1, // 呼吸灯初始颜色
      colorDirection: false, // 呼吸灯颜色值累加方向
      // 工单号系列
      urgentIds: [],
      // 拖拽选择面板
      selectPanel: {
        option: [
          {
            label: '禁止拖拽',
            value: 0,
            disabled: false
          },
          {
            label: '工序拖拽',
            value: 1,
            disabled: false
          },
          {
            label: '整单拖拽',
            value: 2,
            disabled: true
          }
        ],
        value: 0
      },
      // 悬浮框数据
      tooltipData: {
        show: false,
        data: {
          limitDifference: '',
          paradoxDesc: ''
        }
      },
      // 滚动条数据
      dataZoom: {
        start: 0, // 百分比 甘特图会优先使用百分比 所以设置了百分比的话设置数值就无效了
        end: 99,
        startVal: 0, // 数值
        endVal: 12,
        num: 13,
        show: true, // 数据不能铺满屏幕的情况下
        loading: false
      },
      /* 用于记录上次拖拽的百分比 */
      dataZoomStart: 0,
      dataZoomStartEnd: 99
    }
  },
  computed: {
    switchValue: {
      get() {
        return this.dynamicFlag
      },
      set(val) {
        this.$emit('update:dynamicFlag', val)
      }
    },
    isShift: {
      get() {
        return this.shiftDown
      },
      set(val) {
        this.$emit('update:shiftDown', val)
      }
    },
    myShiftIds: {
      get() {
        return this.shiftIds
      },
      set(val) {
        this.$emit('update:shiftIds', val)
      }
    }
  },
  watch: {
    dynamicFlag(val) {
      if (val) this.selectPanel.value = 0
      chart.setOption({
        dataZoom: [
          {
            id: 'insideX',
            disabled: val
          },
          {
            id: 'insideY',
            disabled: val
          }
        ]
      })
    }
  },
  created() {
    var _this = this
    _this.timer = setInterval(() => {
      _this.updateMarkLine()
    }, 1000)
    // 60 * 1000--一分钟更新还是秒更新？
    this.timer2 = setInterval(() => {
      if (chart && !this.loading) {
        this.breathing()
      }
    }, 150)
    document.onkeydown = e => {
      if (e && e.keyCode === 16) {
        this.isShift = true
      }
    }
    document.onkeyup = e => { if (e && e.keyCode === 16) this.isShift = false }
  },
  mounted() {
    this.getMachNum()
    this.__resizeHandler = debounce(() => {
      if (chart) {
        chart.resize()
        this.resizeCategory()
      }
    }, 100)
    window.addEventListener('resize', this.__resizeHandler)
  },
  beforeDestroy() {
    if (!chart) {
      return
    }
    if (this.timer) {
      clearInterval(this.timer)
      clearInterval(this.timer2)
    }
    window.removeEventListener('resize', this.__resizeHandler)
    chart.dispose()
    chart = null
  },
  methods: {
    getCurrentDate(list) {
      this.nowDate = list
    },

    // 时间线暂时不知道有没有bug
    updateMarkLine() {
      if (!chart || this.loading) {
        return
      }
      chart.setOption(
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
          replaceMerge: ['series']
        }
      )
    },
    breathing() {
      if (this.colorCount <= 11) this.colorDirection = true
      if (this.colorDirection) this.colorCount += 10
      if (this.colorCount >= 245) this.colorDirection = false
      if (!this.colorDirection) this.colorCount -= 10
      chart.setOption(
        {
          series: [
            ...gantaData
          ]
        },
      )
    },
    initChart() {
      // 配置项
      chart.setOption(
        {
          animation: false,
          tooltip: {},
          // 底层背景
          backgroundColor: '#11408e',
          // 图表底板
          grid: {
            height: 'auto',
            width: 'auto',
            left: 168,
            right: 15,
            top: 34,
            bottom: 8,
            show: false,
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
              data: cateData,
              // y轴
              inverse: true,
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
            {
              id: 'y2',
              tooltip: {
                trigger: 'item',
                formatter: function(data) {
                  return `设备名：${data.name}<br/>
                  设备型号：${data.value[1] || ''}<br/>
                  当前任务/总任务：${data.value[3]}/${data.value[7]}<br/>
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
              data: echarts.util.map(cateRander, (item, index) => {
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
              data: echarts.util.map(cateRander, (item, index) => {
                return [index].concat(item)
              })
            },
            ...gantaData
          ]
        },
        true
      )
      this.resizeCategory()
      this.$emit('changeZoomLoading')
    },

    async getMachNum(groupType) {
      const res = await queryMachNum(groupType)
      if (res.success) {
        this.machineNum = res.data.content
      }
    },

    // 右键菜单相关设置
    contentMenuConfig(param) {
      // echarts右键方法配置
      if (param.seriesName.search('甘特图') !== -1) {
        document.oncontextmenu = () => false
        // 筛选出当前类型当前机台以外的机器
        const list = planData
          .filter(item => {
            return item.groupType === param.value[11]
          })
          .filter(ele => ele.machName !== param.value[0])
          .map(item => {
            return {
              errorState: item.errorState,
              machId: item.machId,
              machName: item.machName
            }
          })
        const obj = {
          id: param.value[7],
          group: param.value[11],
          lockFlag: param.value[8],
          machineList: list,
          uuid: param.value[14],
          isCache: param.value[13],
          workId: param.value[17]
        }

        const _that = this
        this.$emit('showmenu', true, obj)// 显示右键菜单
        document.addEventListener('click', function documentFn(param) {
          _that.$emit('showmenu', false)// 关闭右键菜单
          if (!_that.rightMenuVisible) {
            // 恢复默认右键
            document.oncontextmenu = () => true
            // 删除绑定的事件
            document.removeEventListener('click', documentFn, false, obj)
          }
        }, false)

        // 注意组件层级
        const menu = this.$parent.$parent.$parent.$refs.rightMenu.$el
        const tabVal = this.$parent.$parent.$parent.tabVal
        if (
          document.body.offsetWidth - param.event.event.clientX < 120 &&
          document.body.offsetWidth - param.event.event.clientX > 30
        ) {
          menu.style.left = param.event.offsetX - 90 + 'px'
        } else {
          menu.style.left = param.event.offsetX + 'px'
        }
        if (param.event.offsetY > 250) {
          menu.style.top = tabVal === 'sheetList' ? param.event.offsetY - 212 + 'px' : param.event.offsetY - 90 + 'px'
        } else {
          menu.style.top = param.event.offsetY + 'px'
        }
        menu.style.position = 'absolute'
        menu.style.width = 120 + 'px'
        menu.style.zIndex = '999999999'
      }
    },

    // 获取甘特图数据
    async getPlanData(data, type) { // type :0刷新，1懒加载，2只请求当前页
      if (type === 0) {
        this.dataZoom.startVal = 0
        this.dataZoom.endVal = this.dataZoom.num - 1 + this.dataZoom.startVal
        this.dataZoom.zoomLock = true
        this.dataZoom.loading = false
      }
      chart = echarts.init(document.querySelector('.chart'))
      chart.clear()
      // 清除旧数据
      gantaData = []
      this.gantaDataCopy = []

      planData = data
      if (planData.length > 0) {
        planData.forEach(item => {
          if (item.workPlanList && item.workPlanList.length > 0) {
            this.gantaDataCopy = this.gantaDataCopy.concat(
              item.workPlanList.map(it => it)
            )
          }
        })
        // y轴数据
        cateData = planData.map(item => {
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
        // y轴自定义数据
        cateRander = planData.map((item, index) => {
          let errorState = '正常'
          if (item.errorState && item.errorState instanceof Array) { errorState = item.errorState.join() }

          const list = [
            item.model || null,
            item.machName,
            item.planNumber || 0,
            '',
            errorState,
            '',
            item.planTotal
          ]
          return list
        })
        if (cateRander.length > 0) {
          preidx !== -1 ? (cateRander[preidx][3] = 'PREPRESS') : ''
          cutidx !== -1 ? (cateRander[cutidx][3] = 'CUTTING') : ''
          printidx !== -1 ? (cateRander[printidx][3] = 'PRINT') : ''
          postidx !== -1 ? (cateRander[postidx][3] = 'POSTPRINT') : ''
          formidx !== -1 ? (cateRander[formidx][3] = 'FORMING') : ''
        }
        // 甘特图形数据筛选
        for (const item of planData) {
          if (item.workPlanList !== null && item.workPlanList.length > 0) {
            gantaData = gantaData.concat(
              item.workPlanList.map((ele, index) => {
                let eleColor = '#2b6edd'
                if (ele.isCache) eleColor = '#D2B42C'
                if (!ele.isCache && ele.overTime) eleColor = '#f53b57'
                if (ele.produceState === 'HALF' || ele.produceState === 'START') eleColor = '#fa7f00'
                if (ele.produceState === 'FINISH') eleColor = '#7a7374'
                if (ele.unsure) eleColor = '#01cbe3'
                return {
                  name: ele.uuid, // 以uuid作为每个数据项的名字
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
                    ele.isFree, // 20是否空闲
                    ele.limitDifference, // 21极限时间
                    ele.paradoxDesc, // 22悖论时间
                    ele.machId, // 23机器id
                    ele.produceState, // 24生产状态
                    ele.free// 25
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
        gantaData.forEach(item => {
          workidArr.push(item.value[17])
          if (item.value[18] === 'URGENT') this.urgentIds.push(item.value[17])
        })
        this.urgentIds = [...new Set(this.urgentIds)]
        workidArr = [...new Set(workidArr)]
        workidArr.forEach(id => {
          const arr = []
          gantaData.forEach(item => {
            if (id === item.value[17]) arr.push(item)
          })

          allGantaSeries.push({
            tooltip: {
              show: false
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
        gantaData = allGantaSeries
        // 初始化拖拽
        this.initDrag()
      } else {
        cateData = []
        cateRander = []
        gantaData = []
        this.breathing
      }
      // 更新数据后自动更新图表
      this.initChart()
      this.dataZoom.loading = false
    },
    // 渲染纵轴图形 y轴左2
    renderAxisLabelItem(params, api) {
      // api.value(0)获取的是每个数据项第一个维度的值:下标
      // api.coord()将数值在当前坐标系中转换成为屏幕上的点的像素值
      const y = api.coord([0, api.value(0)])[1]
      if (y < params.coordSys.y + 5) {
        return
      }
      // 这里使用 api.size(...) 获得 Y 轴上数值范围为 1（两个类目之间的间隔） 的一段所对应的像素长度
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
              x: 2, // 这里x，y是相对group的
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
              text: api.value(1) || '',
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

    // 渲染纵次轴印刷类型文字 y轴左1
    renderAxisLabelItem2(params, api) {
      const y = api.coord([0, api.value(0)])[1]
      if (y < params.coordSys.y + 5) {
        return
      }
      return {
        position: [9, y],
        type: 'text',
        style: {
          x: -1,
          y: 0,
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
          fontSize: 25,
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
      const coordSys = params.coordSys
      this.cartesianXBounds[0] = coordSys.x // 坐标系的startX
      this.cartesianXBounds[1] = coordSys.x + coordSys.width // 坐标系的endX
      this.cartesianYBounds[0] = coordSys.y //
      this.cartesianYBounds[1] = coordSys.y + coordSys.height

      const categoryIndex = api.value(0) // 取出data中数据项的第一个维度的值
      // 计划开始日期(在屏幕上的像素值)
      const planStartDate = api.coord([api.value(1), categoryIndex]) // 将数据项中的数值对应的坐标系上的点，转换为屏幕上的像素值
      // 坐标系上的点：是数据项映射到坐标系的x轴和y轴后，对应的位置
      // 屏幕上的像素值：是坐标系上的点，在屏幕上的位置
      // 计划结束日期(在屏幕上的像素值)
      const planEndDate = api.coord([api.value(2), categoryIndex])
      // 由于data.value中维度1和维度2的数据会被映射到x轴，而x轴的type为time，即时间轴，
      // 设置图形的高度
      const height = api.size([0, 1])[1] * 0.9
      const width = planEndDate[0] - planStartDate[0]
      const textSize = Math.floor((height * 0.9) / 4)
      // 使用graphic图形元素组件，绘制矩形和矩形的包围盒 且如果矩形超出了当前坐标系的包围盒，则剪裁这个矩形
      // const rectShape1 = echarts.graphic.clipRectByRect(
      //   {
      //     // 矩形的位置
      //     x: planStartDate[0],
      //     y: planStartDate[1] - height / 2,
      //     // 矩形的宽高
      //     width: planEndDate[0] - planStartDate[0],
      //     height: height
      //   },
      //   {// 包围盒的配置
      //     x: params.coordSys.x,
      //     y: params.coordSys.y,
      //     width: params.coordSys.width,
      //     height: params.coordSys.height
      //   }
      // )
      // 如果有包围盒 边框圆角不生效
      const rectShape1 = {
        // 矩形的位置
        x: planStartDate[0],
        y: planStartDate[1] - height / 2,
        // 矩形的宽高
        width: planEndDate[0] - planStartDate[0],
        height: height,
        r: 4
      }
      // 极限时间颜色
      let limitColor = ''
      let strokeColor = ''
      if (api.value(21).slice(0, 1) === '-') {
        limitColor = '#7c1823'
        strokeColor = '#f53b57'
      } else {
        limitColor = 'rgb(112, 240, 112)'
      }
      // 悖论时间颜色
      let paradColor = ''
      if (api.value(22).slice(0, 1) === '-') {
        paradColor = '#7c1823'
      } else {
        paradColor = 'rgb(112, 240, 112)'
      }
      // 图形下面的文字
      const text = api.value(3) + '\n' + api.value(4)
      // 设置绘制的矩形的元素定义
      return (
        rectShape1 && {
          type: 'group',
          children: [
            {
              type: 'rect',
              // invisible: api.value(20),
              // ignore: width <= 13,
              silent: api.value(20),
              // 具体形状
              shape: rectShape1,
              // 鼠标悬浮时图形表现出来的样式
              styleEmphasis: {
                // 填充
                fill: '#ab86c0',
                // 描边
                stroke: 'red'
              },
              // 是否渐进式渲染。当图形元素过多时才使用，用大于 0 的数字表示渲染顺序
              progressive: 1,
              // 样式
              style: api.style({
                lineWidth: 1,
                // stroke: api.value(18) === 'URGENT' ? `rgb(255,${this.colorCount},${this.colorCount})` : api.value(20) ? '#a4c1f1' : '#bacded',
                stroke: strokeColor || (api.value(18) === 'URGENT' ? `rgb(255,${this.colorCount},${this.colorCount})` : api.value(20) ? '#a4c1f1' : '#bacded'),
                fill: api.value(5),
                shadowColor: api.value(18) === 'URGENT' ? `rgb(255,${this.colorCount},${this.colorCount})` : 'rgba(255,255,255,0)',
                shadowBlur: 3
              })
            },
            {// 上左文字
              type: 'rect',
              invisible: width <= 23,
              silent: width <= 23,
              ignore: width <= 23,
              // 具体形状
              shape: echarts.graphic.clipRectByRect(
                {
                  // 矩形的位置
                  x: planStartDate[0],
                  y: planStartDate[1] - height / 2,
                  // 矩形的宽高
                  width: (planEndDate[0] - planStartDate[0]) / 2 - 2,
                  height: height / 2 - 2
                },
                {// 包围盒的配置 配置了包围盒 包围盒里面的东西不会超出包围盒的位置
                  x: planStartDate[0],
                  y: (planStartDate[1] - height / 2),
                  width: (planEndDate[0] - planStartDate[0]) / 2,
                  height: height / 2
                }
              ),
              // 样式
              style: api.style({
                textPosition: 'inside',
                text: api.value(21),
                fontSize: 12,
                fontWeight: 'bold',
                fontFamily: 'SimSun',
                textVerticalAlign: 'center',
                textAlign: 'center',
                textFill: limitColor,
                truncate: {
                  ellipsis: '..',
                  outerWidth: (planEndDate[0] - planStartDate[0]) / 2,
                  outerHeight: height / 2
                },
                lineWidth: 0,
                fill: 'rgba(1,1,1,0)'
              })
            },
            { // 中间竖线
              type: 'rect',
              invisible: width <= 23,
              silent: width <= 23,
              ignore: width <= 23,
              // 具体形状
              shape: echarts.graphic.clipRectByRect(
                {
                  // 矩形的位置
                  x: planStartDate[0] + (planEndDate[0] - planStartDate[0]) / 2,
                  y: planStartDate[1] - height / 2 + 1,
                  // 矩形的宽高
                  width: 1,
                  height: height / 2 - 3
                },
                {// 包围盒的配置
                  x: planStartDate[0] + (planEndDate[0] - planStartDate[0]) / 2,
                  y: planStartDate[1] - height / 2 + 1,
                  width: 1,
                  height: height / 2 - 3
                }
              ),
              // 样式
              style: api.style({
                fill: '#fff',
                lineWidth: 0
              })
            },
            {// 上右文字
              type: 'rect',
              silent: width <= 23,
              invisible: width <= 23,
              ignore: width <= 23,
              // 具体形状
              shape: echarts.graphic.clipRectByRect(
                {
                  // 矩形的位置
                  x: planStartDate[0] + ((planEndDate[0] - planStartDate[0]) / 2),
                  y: planStartDate[1] - height / 2,
                  // 矩形的宽高
                  width: (planEndDate[0] - planStartDate[0]) / 2 - 2,
                  height: height / 2 - 2
                },
                {// 包围盒的配置
                  x: planStartDate[0] + ((planEndDate[0] - planStartDate[0]) / 2),
                  y: planStartDate[1] - height / 2,
                  width: (planEndDate[0] - planStartDate[0]) / 2 - 2,
                  height: height / 2 - 2
                }
              ),
              // 样式
              style: api.style({
                textPosition: 'inside',
                text: api.value(22),
                fontSize: 12,
                fontWeight: 'bold',
                fontFamily: 'SimSun',
                textVerticalAlign: 'center',
                textAlign: 'center',
                textFill: paradColor,
                truncate: {
                  ellipsis: '..',
                  outerWidth: (planEndDate[0] - planStartDate[0]) / 2,
                  outerHeight: height / 2
                },
                lineWidth: 0,
                fill: 'rgba(1,1,1,0)'
              })
            },
            {// 中间横线
              type: 'rect',
              silent: width <= 23,
              invisible: width <= 23,
              ignore: width <= 15,
              // 具体形状
              shape: echarts.graphic.clipRectByRect(
                {
                  // 矩形的位置
                  x: planStartDate[0] + 1,
                  y: planStartDate[1] - 3,
                  // 矩形的宽高
                  width: planEndDate[0] - planStartDate[0] - 2,
                  height: 1
                },
                {// 包围盒的配置
                  x: planStartDate[0] + 1,
                  y: planStartDate[1] - 3,
                  width: planEndDate[0] - planStartDate[0] - 2,
                  height: 1
                }
              ),
              // 样式
              style: api.style({
                lineWidth: 0,
                fill: '#fff'
              })
            },
            {// 下面文字
              type: 'rect',
              ignore: width <= 23,
              clip: true,
              silent: width <= 23,
              invisible: width <= 23 || api.value(20),
              // 具体形状
              shape: echarts.graphic.clipRectByRect(
                {
                  // 矩形的位置
                  x: planStartDate[0],
                  y: planStartDate[1],
                  // 矩形的宽高
                  width: (planEndDate[0] - planStartDate[0]),
                  height: height / 2
                },
                {// 包围盒的配置 配置了包围盒 包围盒里面的东西不会超出包围盒的位置
                  x: planStartDate[0],
                  y: planStartDate[1],
                  width: (planEndDate[0] - planStartDate[0]),
                  height: height / 2
                }
              ),
              // 样式
              style: api.style({
                textPosition: 'inside',
                text: text,
                fontSize: textSize,
                fontWeight: 'bold',
                fontFamily: 'SimSun',
                textVerticalAlign: 'center',
                textAlign: 'center',
                textFill: '#fff',
                truncate: {
                  ellipsis: '..',
                  outerWidth: (planEndDate[0] - planStartDate[0]),
                  outerHeight: height / 2
                },
                lineWidth: 0,
                fill: 'rgba(1,1,1,0)'
              })
            },
            {// 进度条
              type: 'rect',
              ignore: width <= 23,
              clip: true,
              invisible: width <= 23 || api.value(20),
              silent: width <= 23,
              shape: {
                x: planStartDate[0] + 1,
                y: planStartDate[1] + height * 0.4,
                width:
                  (planEndDate[0] - planStartDate[0] - 1) *
                  (api.value(9) / api.value(4)),
                height: 0.1 * height,
                r: [1, 1, 1, 1],
                layout: 'cover'
              },
              style: api.style({
                fill: '#43b244',
                opacity: 0.8
              })
            },
            {// 锁型符号
              type: 'text',
              ignore: width <= 23,
              clip: true,
              silent: width <= 23,
              invisible: width <= 23 || api.value(20) || !api.value(8) || height < 12,
              style: {
                x: planStartDate[0],
                y: planStartDate[1] - 0.3 * height,
                text: '🔒',
                fontSize: height < 12 ? 6 : 12,
                fontWeight: 'bold',
                fontFamily: 'SimSun',
                textVerticalAlign: 'center',
                textAlign: 'left',
                textFill: '#bdceea'
              }
            },
            {// 挂起符号
              type: 'text',
              clip: true,
              ignore: width <= 23,
              silent: width <= 23,
              invisible: api.value(20) || api.value(18) !== 'STOP' || height < 12 || width < 20,
              style: {
                x: planStartDate[0],
                y: planStartDate[1] + 0.3 * height,
                text: '||',
                fontSize: width < 30 ? 6 : 10,
                fontWeight: 'bold',
                fontFamily: 'SimSun',
                textVerticalAlign: 'center',
                textAlign: 'left',
                textFill: 'black'
              }
            },
            {// 是否有空闲时段
              type: 'text',
              ignore: width <= 23,
              clip: true,
              silent: width <= 23,
              invisible: !api.value(25),
              style: {
                x: planStartDate[0] + width - 8,
                y: planStartDate[1] - height / 2 + 4,
                text: '⚪',
                fontSize: 6,
                fontWeight: 'bold',
                fontFamily: 'SimSun',
                textVerticalAlign: 'center',
                textAlign: 'left',
                textFill: '#f2f2f2'
              }
            }
          ]
        }
      )
    },
    // 点击拖拽
    selectedChange(val) {
      // 取消高亮
      chart.dispatchAction({
        type: 'downplay',
        seriesName: this.preSeriesName
      })

      if (val) {
        this.$message('拖拽功能已开启，不允许其他操作')
        this.$emit('showmenu', false)
      }
      chart.setOption({
        dataZoom: [
          {
            id: 'insideX',
            disabled: this.selectPanel.value
          },
          {
            id: 'insideY',
            disabled: false
            // disabled: this.selectPanel.value
          }
        ]
      })
    },
    // 开启/取消高亮
    handleHighlight(params, flag = false) {
      chart.dispatchAction({
        type: 'downplay',
        seriesName: this.preSeriesName
      })
      if (params.seriesName === this.preSeriesName) {
        if (!flag) {
          this.$emit('changeWorkId', '')
          this.preSeriesName = ''
        } else { // 逻辑暂时这样
          this.$emit('changeWorkId', params.seriesName.replace('甘特图', ''))
          chart.dispatchAction({
            type: 'highlight',
            seriesName: params.seriesName
          })
          this.preSeriesName = params.seriesName
        }
      } else {
        this.$emit('changeWorkId', params.seriesName.replace('甘特图', ''))
        chart.dispatchAction({
          type: 'highlight',
          seriesName: params.seriesName
        })
        this.preSeriesName = params.seriesName
      }
    },
    // 拖拽以及更多的鼠标事件
    initDrag() {
      const _that = this
      if (this.initDragCount) return // 组件是否第一次渲染 如果不是 就不反复注册这些事件
      this.initDragCount++
      this.autoDataZoomAnimator = makeAnimator(dispatchDataZoom)
      // 图表滚动事件
      chart.on('datazoom', e => {
        // 因为滚动事件有多种触发方式 鼠标拖拽 滚轮 拖拽滚动条 这三种方式返回的事件对象不同 所以要分开判断
        if (e.batch) {
          const scrollObj = e.batch.find(item => item.dataZoomId === 'sliderY') || e.batch.find(item => item.dataZoomId === 'insideY')
          // 这里的start和end是在开启定时任务的时候用
          if (scrollObj) {
            this.dataZoom.startVal = Math.round((scrollObj.start / 100) * cateData.length) - 1
            this.dataZoom.endVal = this.dataZoom.startVal + this.dataZoom.num - 1
          }
          // 滚动条的start按百分比来显示类目轴个数的开始位置的 且四舍五入个-1会成为类目轴的下标
          if (scrollObj && scrollObj.end > 90) {
            if (scrollObj.end > 99.9 && this.noMore) {
              this.$message('已经到底了')
            }

            if (!this.dataZoom.loading && !this.noMore) {
              this.dataZoom.loading = true
              this.dataZoom.startVal = Math.round((scrollObj.start / 100) * cateData.length) - 1
              this.dataZoom.endVal = this.dataZoom.startVal + this.dataZoom.num - 1
              this.$emit('queryPlanData', 1)
            }
          }
        }
        if (e.dataZoomId === 'sliderY' || e.dataZoomId === 'insideY') {
          if (e.end > 99.9 && this.noMore) {
            this.$message('已经到底了')
          }
          // 这里的start和end是在开启定时任务的时候用
          this.dataZoom.startVal = Math.round((e.start / 100) * cateData.length) - 1
          this.dataZoom.endVal = this.dataZoom.startVal + this.dataZoom.num - 1
          if (e.end > 90 && !this.noMore) {
            if (!this.dataZoom.loading) {
              this.dataZoom.loading = true
              this.dataZoom.startVal = Math.round((e.start / 100) * cateData.length) - 1
              this.dataZoom.endVal = this.dataZoom.startVal + this.dataZoom.num - 1
              this.$emit('queryPlanData', 1)
            }
          }
        }

        // 顶部拖拽
        if (e.dataZoomId === 'topScroll') {
          /* 把之前拖拽的数据保存下来 */
          this.dataZoomStart = e.start
          this.dataZoomEnd = e.end
        }
      })
      // 监听重绘完毕
      chart.on('rendered', () => {
        if (this.preSeriesName) {
          chart.dispatchAction({
            type: 'highlight',
            seriesName: this.preSeriesName
          })
        }
      })
      // 鼠标移入甘特图任务懒加载tooltip信息
      chart.on('mouseover', async param => {
        if (param.seriesName && param.seriesName.includes('甘特图')) {
          // 下发的就用id 没下发的就用uuid
          const res = await planMethods.getWorkPlanById(param.value[13] ? param.value[14] : param.value[7], param.value[11], param.value[13])
          if (res.success) {
            this.tooltipData.data = res.data.content
            this.tooltipData.data.limitDifference = param.value[21]
            this.tooltipData.data.paradoxDesc = param.value[22]
            this.tooltipData.show = true
            this.$nextTick(() => {
              const eleHeight = this.$refs.ganttTooltip.offsetHeight
              const eleWidth = this.$refs.ganttTooltip.offsetWidth
              if (param.event.offsetY > eleHeight) {
                this.$refs.ganttTooltip.style.top = (param.event.offsetY - eleHeight) + 'px'
              } else {
                this.$refs.ganttTooltip.style.top = param.event.offsetY + 'px'
              }
              if (param.event.offsetX > eleWidth) {
                this.$refs.ganttTooltip.style.left = param.event.offsetX - eleWidth + 'px'
              } else {
                this.$refs.ganttTooltip.style.left = param.event.offsetX + 'px'
              }
            })
          }
        }
      })
      // 鼠标移出隐藏甘特图任务tooltip
      chart.on('mouseout', () => {
        this.tooltipData.show = false
      })
      chart.on('mousedown', param => {
        // 单击拖拽
        if (param.event.event.buttons === 1 && this.selectPanel.value) {
          if (
            !param ||
            param.value[8] ||
            param.seriesIndex == null
          ) {
            return
          }

          // 锁定的/进行中/已完成的任务不能拖拽
          if (param.seriesName.includes('甘特图') && param.value[24] === 'FINISH') {
            return this.$message({
              message: '已完成任务不能移动',
              type: 'warning'
            })
          }

          if (param.seriesName.includes('甘特图') && param.value[24] !== 'NO') {
            return this.$message({
              message: '正在生产的任务不能移动',
              type: 'warning'
            })
          }
          // 开始拖拽时
          this.dragInfo = {
            dataIndex: param.dataIndex,
            id: param.value[14],
            categoryIndex: param.value[0],
            startTime: new Date(param.value[1]),
            endTime: new Date(param.value[2])
          }
          var style = {
            lineWidth: 2,
            fill: 'rgba(255,0,0,0.1)',
            stroke: 'rgba(255,0,0,0.8)',
            lineDash: [6, 3]
          }

          this.draggingEl = addOrUpdateBar(
            this.draggingEl,
            this.dragInfo,
            style,
            100
          )

          this.draggingCursorOffset = [
            this.draggingEl.position[0] - param.event.offsetX,
            this.draggingEl.position[1]
          ]
          this.draggingTimeLength =
            this.dragInfo.endTime - this.dragInfo.startTime
        }
        // 任务拆分驳回单击高亮
        if (param.event.event.buttons === 1 && this.isShift && param.seriesName.includes('甘特图')) {
          if (param.value[18] === 'STOP') {
            this.$message({
              message: '该任务已挂起 不允许拆分或者驳回',
              type: 'error',
              duration: 2000
            })
            return
          }

          if (param.value[13]) {
            this.$message({
              message: '未下发的任务不允许拆分或者驳回',
              type: 'error',
              duration: 2000
            })
            return
          }
          if (new Date(param.value[1]).getTime() < Date.parse(new Date())) {
            this.$message({
              message: '该任务已过期 不允许拆分或者驳回',
              type: 'error',
              duration: 2000
            })
            return
          }
          const idx = this.myShiftIds.findIndex(id => id === param.name)
          if (idx !== -1) {
            chart.dispatchAction({
              type: 'downplay',
              name: param.name
            })
            this.myShiftIds.splice(idx, 1)
          } else {
            this.myShiftIds.push(param.name)
            chart.dispatchAction({
              type: 'highlight',
              name: param.name
            })
          }
        }
        // 右键显示框
        if (param.event.event.buttons === 2 && !this.selectPanel.value) this.contentMenuConfig(param)
        // 单击高亮整单高亮
        if (!this.selectPanel.value && param && !this.isShift && param.event.event.buttons === 1) {
          // 取消拆分任务的高亮
          chart.dispatchAction({
            type: 'downplay',
            name: this.myShiftIds
          })
          this.myShiftIds = []

          this.handleHighlight(param)
        }
      })

      // 根据点击的元素生成移动时的图形
      function addOrUpdateBar(el, itemData, style, z) {
        var pointArrival = chart.convertToPixel('grid', [
          itemData.startTime,
          itemData.categoryIndex
        ])
        var pointDeparture = chart.convertToPixel('grid', [
          itemData.endTime,
          itemData.categoryIndex
        ])
        var barLength = pointDeparture[0] - pointArrival[0]
        var barHeight =
          Math.abs(
            chart.convertToPixel('grid', [0, 0])[1] -
              chart.convertToPixel('grid', [0, 1])[1]
          ) * 0.8
        if (!el) {
          el = new echarts.graphic.Rect({
            shape: { x: 0, y: 0, width: 0, height: 0 },
            style: style,
            z: z
          })
          chart.getZr().add(el)
        }
        el.attr({
          shape: { x: 0, y: 0, width: barLength, height: barHeight },
          position: [pointArrival[0], pointArrival[1] - barHeight / 2]
        })
        return el
      }
      // 拖拽中
      chart.getZr().on('mousemove', event => {
        if (!event.target) this.tooltipData.show = false
        if (!this.draggingEl) {
          return
        }
        var cursorX = event.offsetX
        var cursorY = event.offsetY
        // 根据鼠标的移动获取鼠标的位置 然后赋值给元素
        this.draggingEl.attr('position', [
          this.draggingCursorOffset[0] + cursorX,
          this.draggingCursorOffset[1]
        ])

        prepareDrop()

        autoDataZoomWhenDraggingOutside(cursorX, cursorY)
      })

      chart.getZr().on('mouseup', () => {
        if (this.draggingEl && this.dropRecord) {
          const obj = this.gantaDataCopy.find(
            item => this.dragInfo.id === item.uuid
          )
          // if (this.dropRecord.startTime < Date.parse(new Date())) {
          //   return this.$message({
          //     message: '任务的开始时间不能在当前时间之前',
          //     type: 'error'
          //   })
          // } else {
          //   }
          obj.start = parseTime(this.dropRecord.startTime)
          obj.end = parseTime(this.dropRecord.endTime)
          // 找到任务所在的机器
          const machOfGantt = planData.find(item => item.id === obj.machId)
          // 根据移动的时间来重新排序
          machOfGantt.workPlanList.sort((a, b) => (new Date(a.start).getTime()) - (new Date(b.start).getTime()))

          this.$parent.$parent.$parent.loading = true
          planMethods
            .movePlan(machOfGantt.workPlanList)
            .then(res => {
              if (res.success) {
                this.$emit('queryPlanData', 2, this.dataZoom.startVal)
              } else {
                this.$emit('queryPlanData', 2, this.dataZoom.startVal)
              }
            })
        }
        dragRelease()
      })
      // 鼠标超出了图表范围
      chart.getZr().on('globalout', dragRelease)

      function dragRelease() {
        _that.autoDataZoomAnimator.stop()

        if (_that.draggingEl) {
          chart.getZr().remove(_that.draggingEl)
          _that.draggingEl = null
        }
        if (_that.dropShadow) {
          chart.getZr().remove(_that.dropShadow)
          _that.dropShadow = null
        }
        _that.dropRecord = _that.dragInfo = null
      }

      function prepareDrop() {
        // Check droppable place.
        var xPixel = _that.draggingEl.shape.x + _that.draggingEl.position[0]
        var yPixel = _that.draggingEl.shape.y + _that.draggingEl.position[1]
        var cursorData = chart.convertFromPixel('grid', [xPixel, yPixel])
        if (cursorData) {
          // Make drop shadow and _dropRecord
          _that.dropRecord = {
            categoryIndex: Math.floor(cursorData[1]),
            startTime: cursorData[0],
            endTime: cursorData[0] + _that.draggingTimeLength
          }
          var style = { fill: 'rgba(0,0,0,0.4)' }
          _that.dropShadow = addOrUpdateBar(
            _that.dropShadow,
            _that.dropRecord,
            style,
            99
          )
        }
      }
      function updateRawData() {
        // var flightData = _that.gantaData
        // var movingItem = flightData[_that.dragInfo.dataIndex]

        // Check conflict
        // for (var i = 0; i < flightData.length; i++) {
        //   var dataItem = flightData[i]
        //   if (
        //     dataItem !== movingItem &&
        //     _that.dropRecord.categoryIndex === dataItem.value[0] &&
        //     _that.dropRecord.startTime < dataItem.value[2] &&
        //     _that.dropRecord.endTime > dataItem.value[1]
        //   ) {
        //     alert('Conflict! Find a free space to settle the bar!')
        //     return
        //   }
        // }

        // No conflict.
        // movingItem[0] = _that.dropRecord.categoryIndex
        // movingItem[1] = new Date(_that.dropRecord.startTime)
        // movingItem[2] = _that.dropRecord.endTime

        return true
      }
      // 当移动的元素超出图的范围 那么图要跟着移动
      function autoDataZoomWhenDraggingOutside(cursorX, cursorY) {
        var cursorDistX = getCursorCartesianDist(
          cursorX,
          _that.cartesianXBounds
        )
        var cursorDistY = getCursorCartesianDist(
          cursorY,
          _that.cartesianYBounds
        )

        if (cursorDistX !== 0 || cursorDistY !== 0) {
          _that.autoDataZoomAnimator.start({
            cursorDistX: cursorDistX,
            cursorDistY: cursorDistY
          })
        } else {
          _that.autoDataZoomAnimator.stop()
        }
      }
      function dispatchDataZoom(params) {
        var option = chart.getOption()
        var optionInsideX = option.dataZoom[1]
        // var optionInsideY = option.dataZoom[3]
        var batch = []

        prepareBatch(
          batch,
          'insideX',
          optionInsideX.start,
          optionInsideX.end,
          params.cursorDistX
        )
        // prepareBatch(
        //   batch,
        //   'insideY',
        //   optionInsideY.start,
        //   optionInsideY.end,
        //   -params.cursorDistY
        // )

        batch.length &&
          chart.dispatchAction({
            type: 'dataZoom',
            batch: batch
          })

        function prepareBatch(batch, id, start, end, cursorDist) {
          if (cursorDist === 0) {
            return
          }
          var sign = cursorDist / Math.abs(cursorDist)
          var size = end - start
          var delta = 0.2 * sign

          start += delta
          end += delta

          if (end > 100) {
            end = 100
            start = end - size
          }
          if (start < 0) {
            start = 0
            end = start + size
          }
          batch.push({
            dataZoomId: id,
            start: start,
            end: end
          })
        }
      }
      function getCursorCartesianDist(cursorXY, bounds) {
        var dist0 = cursorXY - (bounds[0] + 30)
        var dist1 = cursorXY - (bounds[1] - 30)
        return dist0 * dist1 <= 0
          ? 0 // cursor is in cartesian
          : dist0 < 0
            ? dist0 // cursor is at left/top of cartesian
            : dist1 // cursor is at right/bottom of cartesian
      }

      function makeAnimator(callback) {
        var requestId
        var callbackParams
        // Use throttle to prevent from calling dispatchAction frequently.
        callback = echarts.throttle(callback, 30)

        function onFrame() {
          callback(callbackParams)
          requestId = requestAnimationFrame(onFrame)
        }

        return {
          start: function(params) {
            callbackParams = params
            if (requestId == null) {
              onFrame()
            }
          },
          stop: function() {
            if (requestId != null) {
              cancelAnimationFrame(requestId)
            }
            requestId = callbackParams = null
          }
        }
      }
    },
    // 屏幕变化动态计算甘特图的显示行高度
    resizeCategory() {
      // 坐标系的高度
      const girdHeight = chart.getHeight()
      // 通过动态监控chart的高度 通过类目轴高度/单个类目的高度= 类目的个数
      this.dataZoom.num = Math.round(girdHeight / 55)// 每个类目的高度定为55像素
      if (this.dataZoom.num >= cateData.length) { // 当屏幕能显示的个数大于类目轴的个数 那么直接显示屏幕能显示的的个数
        this.dataZoom.end = 100 - ((1 / this.dataZoom.num) * 100)
        this.dataZoom.show = false// 禁用滚动条
      } else { // 如果类目轴的个数大于屏幕显示的个数
        this.dataZoom.end = null
        this.dataZoom.endVal = this.dataZoom.startVal + this.dataZoom.num - 1
      }
      const obj = {
        type: 'inside',
        id: 'insideY',
        yAxisIndex: 0,
        startValue: this.dataZoom.startVal,
        endValue: this.dataZoom.endVal,
        zoomOnMouseWheel: false,
        moveOnMouseMove: this.dataZoom.show,
        moveOnMouseWheel: this.dataZoom.show,
        disabled: this.selectPanel.value
      }

      if (!this.dataZoom.show) {
        delete obj.endVal
        delete obj.startVal
        obj.start = 0
        obj.end = this.dataZoom.end
      }
      const yAxis = [
        {
          show: true,
          data: cateData,
          min: this.dataZoom.num,
          max: this.dataZoom.num, // 如果datzoom设置的是百分比 那么y轴就要设置范围个数
          inverse: true,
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
      // 如果cate类目超过屏幕高度 删除y轴配置max min
      if (this.dataZoom.show) {
        delete yAxis[0].max
        delete yAxis[0].min
      }
      chart.setOption({
        dataZoom: [
          {
            xAxisIndex: 0,
            id: 'topScroll',
            type: 'slider',
            /* 如果之前拖拽过此处替换为之前拖拽的比例 */
            start: this.dataZoomStart || 0,
            end: this.dataZoomEnd || 100,
            filterMode: 'weakFilter',
            showDataShadow: false,
            fillerColor: 'rgb(109,138,186)',
            top: 6,
            // width: '100%',
            left: 300,
            right: 230,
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
            end: 100,
            zoomOnMouseWheel: false,
            moveOnMouseMove: true,
            disabled: this.selectPanel.value
          },
          obj
        ],
        yAxis

      })
    }
  }
}
</script>
<style lang="scss" scoped>
  .chart-block {
    height: 100%;
    position: relative;
    .toolbox-block {
      position: absolute;
      right: 5px;
      top: 2px;
      z-index: 10;
      .el-select {
        width: 100px;
        ::v-deep .el-input__inner {
          height: 27px;
          background-color:#11408e;
          color: #fff;
          border: none;
        }
        ::v-deep .el-input__suffix {
          top: 1px;
        }
      }
      .el-switch{
        ::v-deep .el-switch__core {
          height: 18px;
          &::after {
            height: 14px;
          }
        }
      }
    }
    .gantt-tooltip {
      position: absolute;
      left: 0;
      top: 0;
      padding: 5px 10px;
      background-color: #6e6a6a;
      color: #fff;
      border-radius: 5px;
      z-index: 9;
      .item {
        display: flex;
        align-items: center;
        padding: 2px 0;
        .label {
          width: 90px;
        }
        .content {
          max-width: 350px;
        }
      }
    }
  }
</style>
