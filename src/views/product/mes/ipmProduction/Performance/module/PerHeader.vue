<template>
  <div class="TaskOneTop">
    <!-- 左边标题 -->
    <div class="TaskOneTop_title">绩效中心</div>
    <div class="header_right">
      <el-select
        v-model="dateType"
        placeholder="请选择日期"
        style="width: 1.2rem"
        @change="getAllEcharts('dateType', dateType)"
      >
        <el-option
          v-for="item in [
            { label: '周', value: 'WEEK' },
            { label: '月', value: 'MONTH' },
            { label: '年', value: 'YEAR' },
          ]"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>

      <el-select
        v-model="groupType"
        placeholder="请选择工艺类型"
        style="width: 1.2rem"
        @change="getMachineList"
      >
        <el-option
          v-for="item in groupTypeList"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>

      <el-select
        v-model="machineData"
        placeholder="请选择设备"
        value-key="id"
        style="width: 2.1rem"
        @change="getAllEcharts"
      >
        <el-option
          v-for="item in machineList"
          :key="item.id"
          :label="item.name"
          :value="item"
        />
      </el-select>
      <img
        src="@/assets/images/ipmProduction/set.png"
        alt=""
      >
    </div>
  </div>
</template>

<script>
import mesMethods from '@/api/production/mes-print'
import DataDialog from '../../Data/module/DataDialog.vue'
import * as HomeApi from '@/api/ipmProduction/home.js'
import {buttonDataPermission} from "@/utils/permission";
import bus from "@/utils/bus";

export default {
  components: {},
  data() {
    return {
      dateRange: [],
      machineList: [],
      single: '',
      // 选中日期
      dateType: 'WEEK',
      // 选中工艺类型
      groupType: '',
      // 选择设备
      machineData: {},
      // 工艺类型
      groupTypeList: [
        {
          label: '印前',
          value: 'PREPRESS',
          permissions: 'planpre:begin'
        },
        {
          label: '切纸',
          value: 'CUTTING',
          permissions: 'plancut:begin'
        },
        {
          label: '印刷',
          value: 'PRINT',
          permissions: 'planprint:begin'
        },
        {
          label: '印后',
          value: 'POSTPRINT',
          permissions: 'planafter:begin'
        },
        {
          label: '成型',
          value: 'FORMING',
          permissions: 'molding:begin'
        }
      ]
    }
  },
  watch:{
    "machineData.id": {
      handler(val) {
        if (val) {
          bus.$emit("MachineBox", this.machineData);
        }
      },
      immediate: true,
      deep: true,
    },
  },
  created() {
    this.initGroup()
  },
  methods: {
    async getAllEcharts() {
      console.log('当前选中设备:', this.machineData)
      console.log('当前选中日期:', this.dateType)
      console.log('当前选中工艺类型:', this.groupType)
        this.dateRange = this.getDateRange(this.dateType)
      // this.planAchievementRate = []
      // for (const item of this.planFinishType) {
      //   this.getEchartsPlanFinishRatio(item)
      // }
      //
      // this.centMiddleTopData = []
      // for (const item of this.oeeType) {
      //   this.getEchartsWorkpieceRatio(item)
      // }
      //
      // this.productionOutput = []
      // for (const item of this.productionState) {
      //   this.getEchartsYield(item)
      // }
      // }
      this.$emit('getMachineId', this.machineData,this.dateRange,this.dateType)
    },
    async getEchartsYield(yieldType) {
      const res = await mesMethods.getEchartsYield(
        this.dateType,
        this.machineData.id,
        yieldType
      )
      this.productionOutput.push({
        type: yieldType,
        data: res.data.content
      })
    },
    getDateRange(dateType, currentDate = new Date()) {
      const start = new Date(currentDate);
      const end = new Date(currentDate);
      switch (dateType) {
        case 'day':
          start.setHours(0, 0, 0, 0);
          end.setHours(23, 59, 59, 999);
          break;
        case 'WEEK':
          const day = currentDate.getDay();
          const diff = currentDate.getDate() - day + (day === 0 ? -6 : 1);
          start.setDate(diff);
          start.setHours(0, 0, 0, 0);
          end.setDate(diff + 6);
          end.setHours(23, 59, 59, 999);
          break;
        case 'MONTH':
          start.setDate(1);
          start.setHours(0, 0, 0, 0);
          end.setMonth(end.getMonth() + 1);
          end.setDate(0);
          end.setHours(23, 59, 59, 999);
          break;
        case 'YEAR':
          start.setMonth(0, 1);
          start.setHours(0, 0, 0, 0);
          end.setFullYear(end.getFullYear() + 1, 0, 0);
          end.setHours(23, 59, 59, 999);
          break;
        default:
          throw new Error("Invalid dateType. Allowed values are 'day', 'week', 'month', 'year'");
      }

      // 自定义格式化函数，移除T并处理时区
      function formatDate(date) {
        const offset = date.getTimezoneOffset();
        const adjustedDate = new Date(date.getTime() - offset * 60 * 1000);
        return adjustedDate.toISOString().slice(0, 19).replace('T', ' ');
      }

      return [
        formatDate(start),
        formatDate(end)
      ];
    },
    // 计划达成率
    async getEchartsPlanFinishRatio(planFinishType) {
      const res = await mesMethods.getEchartsPlanFinishRatio(
        this.dateType,
        this.machineData.id,
        planFinishType.value,
        'PRINT'
      )
      this.planAchievementRate.push({
        label: planFinishType.label,
        data: res.data.content
      })
    },

    // 效率指数
    async getEchartsWorkpieceRatio(oeeType) {
      const res = await mesMethods.getEchartsWorkpieceRatio(
        this.dateType,
        this.machineData.id,
        oeeType
      )
      this.centMiddleTopData.push({
        oeeType,
        data: res.data.content
      })
    },

    HandDialog() {
      this.layerId = this.$layer.iframe({
        content: {
          content: DataDialog,
          parent: this,
          data: {
            layerId: this.layerId,
            ActiveCharts: this.activeChart
          }
        },
        area: ['1100px', '650px'],
        title: '图表选择',
        shade: true,
        shadeClose: false,
        offset: iframeLocation(1100, 650),
        offset: 'auto',
        resize: false,
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
        end: () => {
          const Data = JSON.parse(localStorage.getItem('ChartsList'))
          if (Data) {
            this.activeChart = Data
          } else {
            this.activeChart = this.activeChartCopy
          }
          window.location.reload()
        }
      })
    },

    // 根据权限过滤工艺类型,获取默认选中设备
    initGroup() {
      this.groupTypeList = buttonDataPermission(
        this.groupTypeList,
        'permissions'
      )
      if (this.groupTypeList.length) {
        const activeGroup = localStorage.getItem(`checkGroup`)
        const row = this.groupTypeList.find(
          (item) => item.value == activeGroup
        )
        if (activeGroup && row) {
          this.groupType = row.value
          this.getMachineList()
        } else {
          this.groupType = this.groupTypeList[0].value
          this.getMachineList()
        }
      }
    },
    // 根据工艺类型获取设备
    async getMachineList() {
      const res = await HomeApi.getGroupMachine(this.groupType)
      if (res.success) {
        this.machineList = res.data.content
        if (this.machineList.length) {
          const defaultMach = localStorage.getItem(`checkMachId`)
          const row = this.machineList.find((item) => item.id == defaultMach)
          if (row) {
            this.machineData = row
          } else if (res.data.content.length) {
            this.machineData = res.data.content[0]
          }
          // this.emit('getMachineId', this.machineData)
        }
      }
      await this.getAllEcharts()
    }
  }
}
</script>

<style lang="scss" scoped>
.TaskOneTop {
  width: 100%;
  display: flex;
  background: #fff;
  justify-content: space-between;
  align-items: center;
  padding: 0.06rem 0.3rem;
  box-sizing: border-box;
  margin-bottom: 0.15rem;

  .TaskOneTop_title {
    font-size: 0.3rem;
    font-weight: bold;
    color: #1d2129;
  }

  .TaskOneTopR {
    display: flex;

    .TaskOneTopBut {
      font-size: 0.22rem;
      font-weight: bold;
      color: #1d2129;
      padding: 0 !important;
      box-sizing: border-box;
      border-radius: 0.5rem;
      background: #e8eef4;
      margin-left: 0.35rem;
      display: flex;
      justify-content: center;
      align-items: center;
    }
  }

  .header_right {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 0 0.2rem;

    ::v-deep.el-input__inner {
      height: 0.47rem;
      padding: 0 0.2rem;
      border-radius: 0.3rem;
      font-weight: bold;
      font-size: 0.22rem;
      color: #1d2129;
      background: #ebeef4;
    }

    .el-input {
      ::v-deep.el-input__inner {
        padding: 0 0.2rem 0 0.4rem;
      }
    }

    .el-select {
      ::v-deep.el-input__inner {
        padding: 0 0.4rem 0 0.3rem;
      }

      ::v-deep.el-select__caret {
        font-size: 0.3rem;
        line-height: 0.4rem;
      }
    }

    img {
      width: 0.47rem;
      height: 0.47rem;
      cursor: pointer;
    }
  }
}
</style>
