<template>
  <!-- 瓶颈热力图模块 -->
  <div class="bottleneck-block">
    <!-- 筛选框 -->
    <div class="filter">
      <el-select
        v-model="queryParams.lineId"
        placeholder="产线"
        @change="getBottleneckData"
      >
        <el-option
          v-for="item in lineOption"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        />
      </el-select>
      <!-- <el-date-picker
        v-model="queryParams.beginDate"
        type="date"
        placeholder="开始时间"
        value-format="yyyy-MM-dd"
        :clearable="false"
        @change="getBottleneckData"
      /> -->
      <el-date-picker
        v-model="timerArr"
        type="daterange"
        :picker-options="pickerOptions"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="yyyy-MM-dd"
        @change="timerChange"
      />
    </div>
    <!-- 热力图 -->
    <div v-loading="loading" class="chart" style="height:100%;width:100%;min-width:1100px" />
    <!-- 瓶颈分析详情 -->
    <detail
      :show-bottleneck-detail.sync="showBottleneckDetail"
      :detail="detail"
      :prepress="prepress"
    />

  </div>
</template>

<script>
import moment from 'moment'
import echarts from 'echarts'
import Detail from './module/detail'
import { queryAll } from '@/api/base/line'
import { getProductChoke, getDetail } from '@/api/production/product-choke'
import { debounce, parseTime } from '@/utils'
export default {
  name: 'Bottleneck',
  components: {
    Detail
  },
  data() {
    return {
      myChart: null,
      // 日期选择 限制最大只能选一个月的范围
      timerArr: [],
      pickerMinDate: null,
      pickerMaxDate: null,
      day31: 31 * 24 * 3600 * 1000,
      // 日期使用
      pickerOptions: {
        onPick: ({ maxDate, minDate }) => {
          if (minDate && this.pickerMinDate) {
            this.pickerMinDate = null
          } else if (minDate) {
            this.pickerMinDate = minDate.getTime()
          }
        },
        disabledDate: (time) => {
          if (this.pickerMinDate) {
            return (time.getTime() > (this.pickerMinDate + this.day31)) || (time.getTime() < (this.pickerMinDate - this.day31))
          }
          return false
        }
      },
      bottleneckData: [], // 总数据
      cateData: [], // 类目
      dateData: [], // 时间
      data: [], // 热力图
      max: 0, // 热力图最大值
      zoom: {
        start: 0,
        end: 0,
        num: 0, // y轴显示个数
        show: false // 是否显示滚动条
      },
      initNum: 0, // 是否第一次初始化
      totalWidth: 100, // heat-container的宽度
      itemWidth: 10, // 每个热力图的宽度
      loading: false, // 转圈圈
      queryParams: {
        lineId: '',
        beginDate: null,
        endDate: null
      },
      lineOption: [], // 产线下拉框
      detail: {}, // 瓶颈分析详情数据
      showBottleneckDetail: false, // 显隐瓶颈分析详情
      prepress: false // 是否是印前类型
    }
  },
  mounted() {
    this.getLineOption()
    window.addEventListener('resize', debounce(() => {
      if (this.myChart) {
        this.myChart.resize()
        this.initChart()
      }
    }, 1000))
  },
  created() {
    this.timerArr[0] = moment().format('YYYY-MM-DD')
    this.timerArr[1] = moment().add(7, 'day').format('YYYY-MM-DD')
    this.timerChange(this.timerArr)
  },
  methods: {
    // 日期改变
    timerChange(e) {
      if (e) {
        this.queryParams.beginDate = e[0]
        this.queryParams.endDate = e[1]
      }
      if (this.queryParams.lineId) {
        this.getBottleneckData()
      }
    },
    // 获取所有产线
    async getLineOption() {
      const res = await queryAll()
      if (res.success) {
        this.lineOption = res.data.content
        this.lineOption.length > 0 && (this.queryParams.lineId = this.lineOption[0].id)
        this.getBottleneckData()
      }
    },
    // 获取瓶颈总数据
    async getBottleneckData() {
      this.loading = true
      this.data = []
      const res = await getProductChoke(this.queryParams)
      if (res.success) {
        const { content } = res.data
        // 处理类目数据
        this.cateData = [...new Set(content.map(item => item.processType))]
        // 处理日期
        this.dateData = [...new Set(content.map(item => parseTime(item.date, '{m}/{d}')))]
        // 处理热力图
        content.forEach(item => {
          for (let i = 0; i < this.cateData.length; i++) {
            if (this.cateData[i] === item.processType) {
              for (let j = 0; j < this.dateData.length; j++) {
                if (this.dateData[j] === parseTime(item.date, '{m}/{d}')) {
                  this.data.push([
                    j, // 0x
                    i, // 1y
                    item.value, // 2label
                    {
                      id: item.processTypeId, // id
                      grounp: item.processType // 4type
                    },
                    item.value
                  ])
                  break
                }
              }
              break
            }
          }
        })
        this.data.forEach(item => {
          if (item[4] > this.max) this.max = item[4]
        })
        this.bottleneckData = content
        this.initChart()
        this.loading = false
      }
    },
    // 初始化图表
    initChart() {
      this.myChart = echarts.init(document.querySelector('.chart'))
      this.resizeCategory()
      const option = {
        tooltip: {
          position: 'top'
        },
        grid: {
          top: 50,
          left: 100,
          bottom: 70,
          right: 20
        },
        xAxis: {
          type: 'category',
          data: this.dateData,
          splitArea: {
            show: true
          }
        },
        yAxis: {
          type: 'category',
          data: this.cateData,
          max: this.zoom.num,
          inverse: true,
          splitArea: {
            show: true
          }
        },
        dataZoom: [
          {
            type: 'inside',
            id: 'insideY',
            yAxisIndex: 0,
            start: this.zoom.start,
            end: this.zoom.end,
            zoomOnMouseWheel: false,
            moveOnMouseMove: this.zoom.show,
            moveOnMouseWheel: this.zoom.show
          },
          {
            type: 'slider',
            id: 'sliderY',
            yAxisIndex: 0,
            zoomLock: true,
            width: 10,
            right: 10,
            start: this.zoom.start,
            end: this.zoom.end,
            handleSize: 0,
            showDetail: false,
            show: this.zoom.show
          }
        ],
        visualMap: [
          {
            type: 'piecewise',
            min: 0,
            max: this.max ? this.max : 1,
            calculable: true,
            orient: 'horizontal',
            left: 'center',
            bottom: 0,
            precision: 2,
            pieces: [
              { gte: 0.0, lt: 0.01, color: 'grey', opacity: 0 }, // (10, 200]
              { gte: 0.01, lt: 0.2, color: '#037d06', opacity: 1 },
              { gte: 0.2, lt: 0.4, color: '#04a108', opacity: 1 },
              { gte: 0.4, lt: 0.6, color: '#04c009', opacity: 1 },
              { gte: 0.6, lt: 0.8, color: '#05e00a', opacity: 1 },
              { gte: 0.8, lt: 1, color: '#e09f05', opacity: 1 },
              { gte: 1, lt: 2, color: '#df0504', opacity: 1 },
              { gte: 2, lt: 3, color: '#c30505', opacity: 1 },
              { gte: 3, color: '#a70101', opacity: 1 }
            ],
            formatter: function(value, value2) {
              if (!value) {
                return value
              } else if (value === 0.01) {
                return '0.1-0.2'
              } else if (value2 === Infinity) {
                return '3以上'
              } else {
                return value + '-' + value2 // 范围标签显示内容。
              }
            }
          }
        ],
        series: [{
          name: '瓶颈分析',
          type: 'heatmap',
          data: this.data,
          label: {
            show: true,
            fontSize: 12,
            formatter(param) {
              if (Number(param.value[2]) === 0) {
                return ''
              } else {
                return param.value[2]
              }
            },
            color: '#fff'
          },
          itemStyle: {
            borderColor: '#cccfd4'
          },
          encode: {
            x: [0],
            y: [1],
            tooltip: [4],
            value: [4]
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 15,
              shadowColor: 'black'
            },
            label: {
              color: '#fff'
            }
          }
        }]
      }
      this.myChart.clear()
      this.myChart.setOption(option)
      if (!this.initNum) this.chartEvent()
      this.initNum++
    },
    // 图表事件注册
    chartEvent() {
      // 热力图点击事件
      this.myChart.on('click', async param => {
        const date = param.name.split('/').join('-')
        const arr = this.bottleneckData.filter(item => item.processTypeId === param.value[3].id)
        const obj = arr.find(item => item.date.includes(date))
        const res = await getDetail(param.value[3].id, obj.date)
        this.detail = res.data.content
        this.showBottleneckDetail = true
        this.prepress = (param.value[3].grounp === '印前')
      })

      this.myChart.on('datazoom', param => {
        console.log(param, 'zoom')
      })
    },
    // 计算热力图高度
    resizeCategory() {
      // 坐标系的高度
      const girdHeight = this.myChart.getHeight() - 70
      // 通过动态监控chart的高度 通过类目轴高度/单个类目的高度= 类目的个数
      this.zoom.num = Math.round(girdHeight / 75)// 每个类目的高度定为55像素
      if (this.zoom.num >= this.cateData.length) { // 当屏幕能显示的个数大于类目轴的个数 那么直接显示屏幕能显示的的个数
        this.zoom.num = this.cateData.length - 1
        this.zoom.end = 100
        this.zoom.show = false// 禁用滚动条
      } else { // 如果类目轴的个数大于屏幕显示的个数
        this.zoom.end = Math.round((this.zoom.num / this.cateData.length) * 100)
        this.zoom.show = true
      }
    }

  }
}
</script>

<style lang='scss' scoped>
.bottleneck-block {
    height: calc(100vh - 180px);
    padding: 60px 30px 0;
    position: relative;
    overflow-x: scroll;
    .filter {
      position: absolute;
      left: 20px;
      top: 30px;
      color: rgb(114, 108, 108);
    }
    .heatmap-container {
      width: 90%;
      min-width: 900px;
      height: 85%;
      margin: 50px auto 0;
      position: relative;
      padding-bottom: 50px;
      background-color: rgb(124, 124, 148);
      .heatmap {
        position: relative;
        display: flex;
        overflow: scroll;
        padding-left: 100px;
        height: 400px;
        width: 100%;
        background-color: skyblue;
        &::-webkit-scrollbar
        {
          width: 2px;
          height: 0;
          background-color: red;
        }

        .cate-Y {
          position: absolute;
          left: 0;
          top: 0;
          width: 100px;
          .cate-item {
           height: 200px;
          }
        }
        .map {
          .map-item {
            height: 200px;
            background-color: #d3766b;
          }
        }
      }
        .time-X {
          position: absolute;
          bottom: 0;
          left: 100px;
          display: flex;
          align-items: center;
          border-top: 1px solid #ccc;
          .time-item {
            position: relative;
            width: 55px;
            height: 25px;
            display: flex;
            align-items: center;
            justify-content: center;
            background-color: rgb(176, 228, 176);
            font-size: 12px;
            &::before {
              content: '';
              position: absolute;
              top: 0;
              left: 0;
              height: 4px;
              width: 1px;
              background-color: #ccc;
            }
          }
        }
    }
}
</style>
