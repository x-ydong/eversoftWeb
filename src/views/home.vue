<template>
  <div class="dashboard-container">
    <div class="dashboard-editor-container">
      <!-- 顶部时间 -->
      <div class="time-bts">
        <el-button
          :class="{ activited: currentTime === 0 }"
          @click="changeTime(0)"
        >周</el-button>
        <el-button
          :class="{ activited: currentTime === 1 }"
          @click="changeTime(1)"
        >月</el-button>
        <el-button
          :class="{ activited: currentTime === 2 }"
          @click="changeTime(2)"
        >年</el-button>
        <el-button
          :class="{ activited: inventoryshow === true }"
          style="width: 150px"
          @click="inventory"
        >低库存提醒</el-button>
        <el-button
          :class="{ activited: productEndShow === true }"
          style="width: 150px"
          @click="productEnd"
        >成品超期提醒</el-button>
      </div>

      <panel-group
        v-if="inventoryshow === false && productEndShow === false"
        :current-time="currentTime"
        :all-title="allTitle"
        @toggleChart="toggleChart"
      />

      <el-row
        v-if="inventoryshow === false && productEndShow === false"
        style="
          background: #fff;
          padding: 16px 16px 0;
          margin-bottom: 32px;
          position: relative;
        "
      >
        <div v-show="chartType !== 2 && chartType !== 4" class="business-type">
          <div
            v-for="item in businessType"
            :key="item.value"
            :class="{ 'current-type': currentType === item.value }"
            class="type-item"
            @click="clickType(item.value)"
          >
            {{ item.label }}
          </div>
        </div>
        <div v-show="chartType === 2" class="business-type2">
          <div
            v-for="item in businessType2"
            :key="item.value"
            :class="{ 'current-type2': currentType2 === item.value }"
            class="type2-item"
            @click="clickType2(item.value, item.color)"
          >
            <div :style="{ backgroundColor: item.color }" />
            {{ item.label }}
          </div>
        </div>
        <div v-show="chartType === 4" class="business-type3">
          <div
            v-for="item in prossesType"
            :key="item.value"
            :class="{ 'current-type3': currentProsses === item.value }"
            class="type3-item"
            @click="clickType3(item.value)"
          >
            <div
              :style="{
                color: currentProsses === item.value ? item.color : '',
              }"
            >
              <svg-icon icon-class="legend1" class-name="legend" />
            </div>
            {{ item.label }}
          </div>
        </div>
        <!-- 工单汇总 -->
        <product
          v-if="chartType === 1"
          :chart-data="workCollect"
          :x-axis-data="xAxisData"
          :current-time="currentTime"
        />
        <!-- 交货准时率 -->
        <ontime-rate
          v-if="chartType === 2"
          :chart-data="finishRatio"
          :punctuality-color="punctualityColor"
          :x-axis-data="xAxisData"
          :current-time="currentTime"
        />
        <!-- 计划损耗 -->
        <attrition-rate
          v-if="chartType === 3"
          :chart-data="attritionRate"
          :x-axis-data="xAxisData"
          :current-time="currentTime"
        />
        <!-- 计划达成率 -->
        <plan-finish-ratio
          v-if="chartType === 4"
          :chart-data="planFinishRatio"
          :x-axis-data="xAxisData"
          :current-time="currentTime"
        />
      </el-row>
      <!-- <el-row :gutter="32">
        <el-col :xs="24" :sm="24" :lg="8">
          <div class="chart-wrapper">
            <radar-chart />
          </div>
        </el-col>
        <el-col :xs="24" :sm="24" :lg="8">
          <div class="chart-wrapper">
            <pie-chart />
          </div>
        </el-col>
        <el-col :xs="24" :sm="24" :lg="8">
          <div class="chart-wrapper">
            <bar-chart />
          </div>
        </el-col>
      </el-row> -->
    </div>
    <div class="tableStyle">
      <AdvancedForm
        v-if="inventoryshow === true || productEndShow === true"
        ref="thisfrom"
        :configuration="configuration"
        :table-data="tableData"
        size="medium"
        :hide-page="true"
        :min-height="minHeight"
      />
      <div
        v-if="inventoryshow === true || productEndShow === true"
        class="daochu"
      >
        <el-button @click="columnConfig">编辑列</el-button>
        <el-button @click="exportExcels">导出</el-button>
      </div>
    </div>
  </div>
</template>

<script>
import AdvancedForm from '@/components/AdvancedForm'
import { findConfig } from '@/utils/configuration.js'
import PanelGroup from './dashboard/PanelGroup' // 面板
import Product from './dashboard/Product' // 成品总数
import OntimeRate from './dashboard/OntimeRate' // 准时率
import PlanFinishRatio from './dashboard/PlanFinishRatio' // 损耗率
import AttritionRate from './dashboard/AttritionRate' // 计划达成率
import { exportExcel } from '@/utils/index'
import ColumnConfig from '@/components/ColumnConfig'
import { defaultWindowSize, iframeLocation } from '@/utils/index.js'

import {
  getWorkCollect,
  getFinishRatio,
  getAttritionRate,
  getPlanFinishRatio,
  getTitleParam,
  billPaymentQuery,
  productEnds
} from '@/api/home'
import { queryBusinessType, queryPrintType } from '@/api/enum'

const colors = [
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

export default {
  name: 'Dashboard',
  components: {
    PanelGroup,
    Product,
    OntimeRate,
    PlanFinishRatio,
    AttritionRate,
    AdvancedForm
  },
  data() {
    return {
      emptyColumn: {
        visible: true
      },
      productEndShow: false, // 成品超期
      inventoryshow: false, // 是否现实低库存
      currentTime: 2, // 当前时间段
      chartType: 1, // 点击的当前面板
      businessType: [], // 业务类别
      currentType: '', // 当前业务类别
      businessType2: [],
      currentType2: '',
      prossesType: [], // 基础工艺
      currentProsses: 'PREPRESS', // 当前基础工艺
      workCollect: {
        // 工单总数
        workNumber: [],
        prodNumber: []
      },
      finishRatio: [], // 完成率
      attritionRate: {
        actualLossRate: [],
        planLossRate: []
      }, // 耗损率
      planFinishRatio: [], // 达成率
      // pfnColors: [], // 达成率颜色
      allTitle: {
        attrition: [0, 0],
        planFinish: 0,
        planFinishArr: [0, 0, 0],
        workCollect: '[0, 0]',
        workFinish: 0
      },
      planFinishRatioAll: [],
      // 准时率选中颜色
      punctualityColor: ''
    }
  },
  computed: {
    minHeight() {
      return window.innerHeight - 260
    },
    xAxisData() {
      let data = []
      if (this.currentTime === 0) {
        data = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
      }
      if (this.currentTime === 1) {
        const now = new Date()
        const year = now.getFullYear()
        const month = now.getMonth() + 1
        const d = new Date(year, month, 0).getDate()
        for (var i = 1; i <= d; i++) {
          data.push(i)
        }
      }
      if (this.currentTime === 2) {
        data = [
          '1月',
          '2月',
          '3月',
          '4月',
          '5月',
          '6月',
          '7月',
          '8月',
          '9月',
          '10月',
          '11月',
          '12月'
        ]
      }
      return data
    }
  },
  beforeRouteEnter(to, from, next) {
    // 如果的执行端跳转首页 页面会显示异常 在此处刷新页面
    // console.log(from.path.indexOf('/mes'))
    if (from.path.indexOf('/mes') > -1) {
      location.reload()
    } else {
      next()
    }
  },
  mounted() {
    this.getBusinessType()
    this.queryPrintType()
    this.getTitleParam(this.currentTime)
    this.toggleChart(this.chartType)
    this.hanleLayoutData()
  },
  methods: {
    // 超期数据
    async productEnd() {
      this.currentTime = null
      this.inventoryshow = false
      this.productEndShow = true
      this.getTableData()
    },
    /**
     * 获取table数据
     */
    async getTableData() {
      const params = Object.assign({}, this.formData)
      if (this.productEndShow) {
        const res = await productEnds(params)
        if (res.success) {
          res.data.content.forEach((data, index) => {
            data.sort = index + 1
          })
          this.tableData = res.data
          this.$forceUpdate()
          this.hanleLayoutData()
        }
        return
      }
      const res = await billPaymentQuery(params)
      this.hanleLayoutData()
      if (res.success) {
        this.tableData = res.data
        this.$forceUpdate()
      }
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 获取查询表单配置数据
      let searchFromConfig
      if (this.inventoryshow === true) {
        searchFromConfig = findConfig('970')
      }
      if (this.productEndShow === true) {
        searchFromConfig = findConfig('991')
      }
      if (searchFromConfig) {
        const searchFromCopy = JSON.parse(JSON.stringify(searchFromConfig))
        if (searchFromCopy.layoutDetailsDtos) {
          searchFromCopy.layoutDetailsDtos.push(this.emptyColumn)
        }
        this.configuration = searchFromCopy.layoutDetailsDtos
        this.configurationArr = [searchFromConfig]
      }
    },
    inventory() {
      this.currentTime = null
      this.inventoryshow = true
      this.productEndShow = false
      this.getTableData()
    },
    // 获取面板四项汇总
    async getTitleParam() {
      const res = await getTitleParam(this.currentTime)
      if (res.success) {
        const { attrition, planFinish, workCollect, workFinish } =
          res.data.content
        this.allTitle.attrition = attrition
          .split('/')
          .join(',')
          .replace(/\%/g, '')
          .split(',')
        this.allTitle.planFinish = planFinish.replace(/\%/g, '')
        this.allTitle.planFinishArr = planFinish.split('/')
        this.allTitle.workCollect = workCollect.split('/')
        this.allTitle.workFinish = workFinish.replace(/\%/g, '')
      }
    },
    // 获取业务类别
    async getBusinessType() {
      const res = await queryBusinessType()
      if (res.success) {
        const { data } = res
        Object.keys(data).forEach((key, idx) => {
          this.businessType.push({
            label: data[key],
            value: key
          })
          this.businessType2.push({
            label: data[key],
            value: key,
            idx,
            color: colors[idx]
          })
        })
        this.businessType.unshift({
          label: '全部',
          value: ''
        })
      }
    },
    // 查询基础工艺类型
    async queryPrintType() {
      const res = await queryPrintType()
      if (res.success) {
        this.prossesType = []
        Object.keys(res.data).forEach((key, idx) => {
          this.prossesType.push({
            label: res.data[key],
            value: key,
            idx: idx + 1,
            color: colors[idx + 1]
          })
        })
      }
    },
    // 当前点击的业务类别
    clickType(type) {
      this.currentType = type
      this.toggleChart(this.chartType)
    },
    clickType2(type, color) {
      this.punctualityColor = color
      this.currentType2 = type
      this.toggleChart(this.chartType)
    },
    // 点击工艺类别
    clickType3(type) {
      this.currentProsses = type
      this.planFinishRatio = []
      this.planFinishRatioAll.forEach((item) => {
        if (this.currentProsses === 'PREPRESS') {
          this.planFinishRatio.push(item.pre)
        }
        if (this.currentProsses === 'CUTTING') {
          this.planFinishRatio.push(item.cut)
        }
        if (this.currentProsses === 'PRINT') {
          this.planFinishRatio.push(item.print)
        }
        if (this.currentProsses === 'POSTPRINT') {
          this.planFinishRatio.push(item.post)
        }
        if (this.currentProsses === 'FORMING') {
          this.planFinishRatio.push(item.form)
        }
      })
    },
    // 图表种类切换
    toggleChart(type) {
      this.chartType = type
      if (this.chartType === 1) {
        this.getWorkCollect(this.currentType, this.currentTime)
      }
      if (this.chartType === 2) {
        this.getFinishRatio(this.currentType2, this.currentTime)
      }
      if (this.chartType === 3) {
        this.getAttritionRate(this.currentType, this.currentTime)
      }
      if (this.chartType === 4) {
        this.planFinishRatio = []
        this.getPlanFinishRatio({
          type: '',
          time: this.currentTime,
          FinishType: 0
        })
        this.getPlanFinishRatio({
          type: '',
          time: this.currentTime,
          FinishType: 1
        })
        this.getPlanFinishRatio({
          type: '',
          time: this.currentTime,
          FinishType: 2
        })
      }
    },
    // 获取工单汇总
    async getWorkCollect(type, time) {
      const res = await getWorkCollect(type, time)
      if (res.success) {
        const workNumber = []
        const prodNumber = []
        res.data.content.forEach((item) => {
          workNumber.push(item.workNumber)
          prodNumber.push((item.prodNumber / 1000).toFixed(0))
        })
        this.workCollect.workNumber = workNumber
        this.workCollect.prodNumber = prodNumber
      }
    },
    // 完工准时率
    async getFinishRatio(type, time) {
      const res = await getFinishRatio(type, time)
      if (res.success) {
        this.finishRatio = []
        res.data.content.forEach((item) =>
          this.finishRatio.push(item.deliveryRatio)
        )
      }
    },
    // 完工准时率
    async getAttritionRate(type, time) {
      const res = await getAttritionRate(type, time)
      if (res.success) {
        const actualLossRate = []
        const planLossRate = []
        res.data.content.forEach((item) => {
          actualLossRate.push(item.actualLossRate)
          planLossRate.push(item.planLossRate)
        })
        this.attritionRate.actualLossRate = actualLossRate
        this.attritionRate.planLossRate = planLossRate
      }
    },
    // 计划达成率
    async getPlanFinishRatio(data) {
      const res = await getPlanFinishRatio(data)
      if (res.success) {
        const { content } = res.data
        let FinishType
        switch (data.FinishType) {
          case 0:
            FinishType = '计划工时利用率'
            break
          case 1:
            FinishType = '实际工时利用率'
            break
          case 2:
            FinishType = '计划达成率'
            break
        }
        Object.keys(content).forEach((key) => {
          content[key] = { data: content[key], FinishType }
        })
        this.planFinishRatioAll.push(res.data.content)
        if (this.currentProsses === 'PREPRESS') {
          this.planFinishRatio.push(content.pre)
        }
        if (this.currentProsses === 'CUTTING') {
          this.planFinishRatio.push(content.cut)
        }
        if (this.currentProsses === 'PRINT') {
          this.planFinishRatio.push(content.print)
        }
        if (this.currentProsses === 'POSTPRINT') {
          this.planFinishRatio.push(content.post)
        }
        if (this.currentProsses === 'FORMING') {
          this.planFinishRatio.push(content.from)
        }
      }
    },

    // 时间改变
    changeTime(num) {
      this.inventoryshow = false
      this.productEndShow = false
      this.currentTime = num
      this.getTitleParam(num)
      this.planFinishRatioAll = []
      this.toggleChart(this.chartType)
    },
    exportExcels() {
      const tabdata = this.$refs['thisfrom'].$el
      const tableName =this.productEndShow ? '成品超期' : '低库存'
      exportExcel(tabdata, tableName)
    },
    /**
     * 编辑列/表单
     */
    columnConfig() {
      this.$layer.iframe({
        content: {
          content: ColumnConfig,
          parent: this,
          data: {
            formData: this.configurationArr
          }
        },
        area: ['1026px', '650px'],
        title: '栏目设置',
        shade: true,
        shadeClose: false,
        offset: iframeLocation(900, 650),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
        end: () => {
        }
      })
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.type-item{
  font-size: 16px !important;
}
.dashboard-editor-container {
  padding: 32px;
  background-color: rgb(240, 242, 245);
  position: relative;

  .time-bts {
    .el-button {
      width: 80px;
      border-radius: 0;
      border: none;
      color: #beb8b8;
      font-size: 18px;
      font-weight: bold;
      &:hover {
        background-color: #f8d36b;
        color: #fff;
      }
      &.activited {
        background-color: #ffb900;
        color: #fff;
      }
    }
  }

  .business-type {
    position: absolute;
    left: 117px;
    top: 26px;
    z-index: 8;
    display: flex;
    align-items: center;
    .type-item {
      margin-left: 10px;
      cursor: pointer;
      &.current-type {
        font-weight: bold;
        color: #66b1ff;
      }
    }
  }
  .business-type2 {
    position: absolute;
    left: 50%;
    top: 26px;
    transform: translateX(-50%);
    z-index: 8;
    display: flex;
    align-items: center;
    font-size: 14px;
    .type2-item {
      display: flex;
      align-items: center;
      margin-left: 10px;
      cursor: pointer;
      div:first-child {
        width: 30px;
        height: 16px;
        margin-right: 5px;
        border-radius: 2px;
      }
      &.current-type2 {
        box-shadow: 4px 4px 5px 1px #ccc;
      }
    }
  }
  .business-type3 {
    position: absolute;
    left: 50%;
    top: 26px;
    transform: translateX(-50%);
    z-index: 8;
    display: flex;
    align-items: center;
    font-size: 14px;
    .type3-item {
      display: flex;
      align-items: center;
      padding-right: 3px;
      margin-left: 10px;
      cursor: pointer;
      div:first-child {
        margin-right: 5px;
        .legend {
          font-size: 22px;
          font-weight: bold;
        }
      }
      &.current-type3 {
        box-shadow: 4px 4px 5px 1px #ccc;
      }
    }
  }
  .chart-wrapper {
    background: #fff;
    padding: 16px 16px 0;
    margin-bottom: 32px;
  }
}

@media (max-width: 1024px) {
  .chart-wrapper {
    padding: 8px;
  }
}

.tableStyle {
  margin-top: -24px;
  padding: 0 32px 32px 32px;
  background-color: rgb(240, 242, 245);
}
::v-deep .table-th .el-table thead th {
  background-color: #ffffff !important;
  color: #606266 !important;
}
::v-deep.app-main {
  background: rgb(240, 242, 245) !important;
}
.daochu {
  position: absolute;
  bottom: 50px;
  right: 50px;
}
</style>
