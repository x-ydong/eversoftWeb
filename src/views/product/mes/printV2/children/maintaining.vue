<template>
  <div id="executeReport" v-loading="mainLoading" class="title_select">
    <div class="color_option_head">
      <div class="left_head">
        <span>维护与保养</span>
      </div>
      <div class="rigth_head">
        <div class="title_label ml-15">
          {{ selectedMach.deptName || "印刷车间" }}
        </div>
        <el-select
          v-model="activeProcess"
          size="mini"
          placeholder="工艺"
          class="option_input ml-15 select_width"
          value-key="id"
          clearable
          @change="processChange"
        >
          <el-option
            v-for="item in processList"
            :key="item.id"
            :label="item.name"
            :value="item"
          />
        </el-select>
        <el-select
          v-model="activeMachine"
          size="mini"
          placeholder="印刷设备"
          class="option_input ml-15 select_width"
          value-key="id"
          filterable
          @change="machChange"
        >
          <el-option
            v-for="item in machineList"
            :key="item.id"
            :label="item.name"
            :value="item"
          />
        </el-select>
      </div>
    </div>
    <div class="mach_content">
      <div class="left_machine">
        <div class="header">故障监听与报修</div>
        <div class="machine_err_content">
          <div class="machine_img_top machine_err_item">
            <div class="top_machi">
              <div class="left_img">
                <el-image :src="machineDetails.image">
                  <div slot="error" class="image-slot">
                    <i class="el-icon-picture-outline" />
                  </div>
                </el-image>
              </div>
              <div ref="right_errCharts" class="right_errCharts" />
            </div>
            <div class="bot_type">
              <div class="type_item">
                <span :style="{ backgroundColor: '#5871c1' }" />xxx出现故障
              </div>
              <div class="type_item">
                <span :style="{ backgroundColor: '#8ecb85' }" />xxx出现故障
              </div>
              <div class="type_item">
                <span :style="{ backgroundColor: '#f8c85a' }" />xxx出现故障
              </div>
            </div>
          </div>
          <div class="machine_err_item">
            <div class="title">故障监听</div>
            <div class="value">{{ machineDetails.fault }}</div>
          </div>
          <div class="machine_err_item">
            <div class="title">建议方案</div>
            <div class="value" />
          </div>
          <div class="machine_err_item">
            <div class="title">故障描述</div>
            <div class="repairs_bto">
              <div class="value" />
              <div class="repairs_btn">一键报修</div>
            </div>
          </div>
        </div>
      </div>
      <div class="maintain maintenanceTask">
        <div class="header">保养任务</div>
        <div
          v-infinite-scroll="TaskLazy"
          infinite-scroll-delay="500"
          infinite-scroll-distance="200"
          infinite-scroll-immediate="false"
          class="maintain_content"
        >
          <div
            v-for="(item, index) in upkeepTaskArr"
            :key="item.id"
            class="maintain_item"
          >
            <div class="title">
              <div class="sort">{{ index + 1 }}</div>
              <div class="timer">
                {{ item.gmtCreate }}
              </div>
              <div class="people">保养人:{{ item.createPeople }}</div>
              <div class="finishBtn" @click="getMachineFinish(item)">完成</div>
            </div>
            <div class="content">
              <div class="row">
                <div class="label">检查项目</div>
                <el-tooltip class="item" effect="dark" :content="item.inspectionItem" placement="top">
                  <div class="value">{{ item.inspectionItem }}</div>
                </el-tooltip>
              </div>
              <div class="row">
                <div class="label hidden_label" />
                <div class="value" />
              </div>
              <div class="row">
                <div class="label color_label">说明</div>
                <el-tooltip class="item" effect="dark" :content="item.remarkAll" placement="top">
                  <div class="value">{{ item.remarkAll }}</div>
                </el-tooltip>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="maintain maintenanceHistory">
        <div class="header">保养历史</div>
        <div
          v-infinite-scroll="HistoryLazy"
          infinite-scroll-immediate="false"
          infinite-scroll-delay="500"
          infinite-scroll-distance="200"
          class="maintain_content"
        >
          <div
            v-for="(item, index) in upkeepHistoryArr"
            :key="item.id"
            class="maintain_item"
          >
            <div class="title">
              <div class="sort">{{ index + 1 }}</div>
              <div class="timer">
                {{ item.gmtCreate }}-{{ item.finishTime }}
              </div>
              <div class="people">
                保养人:{{ item.createPeople }}
              </div>
            </div>
            <div class="content">
              <div class="row">
                <div class="label">检查项目</div>
                <el-tooltip class="item" effect="dark" :content="item.inspectionItem" placement="top">
                  <div class="value">{{ item.inspectionItem }}</div>
                </el-tooltip>
              </div>
              <div class="row">
                <div class="label hidden_label" />
                <div class="value" />
              </div>
              <div class="row">
                <div class="label color_label">说明</div>
                <el-tooltip class="item" effect="dark" :content="item.remarkAll" placement="top">
                  <div class="value">{{ item.remarkAll }}</div>
                </el-tooltip>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
// 引用项目内5版本
import * as echarts from 'echarts5'
import mesMethods from '@/api/production/mes-print'
export default {
  props: {
    // 设备下拉框
    machineList: {
      required: true,
      type: Array
    },
    selectedMach: {
      required: true,
      type: Object
    },
    // 工艺下拉框
    processList: {
      required: true,
      type: Array
    },
    // 选中的工艺
    selectedProcess: {
      required: true,
      type: Object
    }
  },
  data() {
    return {
      // 选中的设备,如果需要用到选中设备使用selectedMach,emit中会修改父组件传值,activeMachine只是为了不直接修改父组件
      activeMachine: {},
      // 选中的工艺,如果需要用到选中设备使用selectedMach,emit中会修改父组件传值,activeMachine只是为了不直接修改父组件
      activeProcess: {},
      mainLoading: false,
      // 当前设备任务信息
      task: {
        afterRemark: '',
        beginModified: null,
        colorStr: '',
        colors: null,
        customerName: '',
        deputyPeoples: null,
        dieId: null,
        end: '',
        finish: null,
        finishTotal: null,
        formRemark: null,
        loss: null,
        lossTotal: null,
        machId: '',
        materialSpec: '',
        paper: '',
        parentUsedTime: null,
        partId: '',
        partName: '',
        peoples: [],
        planPrintId: '',
        planFinishNumber: null,
        planLossNumber: null,
        processDesc: '',
        processId: '',
        processName: '',
        prodId: '',
        prodName: '',
        prodSpec: '',
        setNo: null,
        start: '',
        state: null,
        title: '',
        usedTime: null,
        usedTimeTotal: null,
        workAfterId: '',
        workCode: '',
        workFormId: null,
        workId: '',
        overLossReasonIds: '',
        machReadyEvents: '',
        readyModified: ''
      },
      taskCopy: {
        afterRemark: '',
        beginModified: null,
        colorStr: '',
        colors: null,
        customerName: '',
        deputyPeoples: null,
        dieId: null,
        end: '',
        finish: null,
        finishTotal: null,
        formRemark: null,
        loss: null,
        lossTotal: null,
        machId: '',
        materialSpec: '',
        paper: '',
        parentUsedTime: null,
        partId: '',
        partName: '',
        peoples: [],
        planPrintId: '',
        planFinishNumber: null,
        planLossNumber: null,
        processDesc: '',
        processId: '',
        processName: '',
        prodId: '',
        prodName: '',
        prodSpec: '',
        setNo: null,
        start: '',
        state: null,
        title: '',
        usedTime: null,
        usedTimeTotal: null,
        workAfterId: '',
        workCode: '',
        workFormId: null,
        workId: '',
        overLossReasonIds: '',
        machReadyEvents: '',
        readyModified: ''
      },
      // 设备信息
      machineDetails: {
        image: '',
        deviceStatus: 6,
        load: 0,
        speed: 0,
        printingAll: { label: '', value: '' },
        stateArr: [],
        fault: ''
      },
      // 设备信息定时器
      getKanChineTimer: null,
      taskCurrent: 1,
      taskTotal: 0,
      historyCurrent: 1,
      hihistoryTotal: 0,
      // 保养任务
      upkeepTaskArr: [],
      // 保养历史
      upkeepHistoryArr: [],
      errCharts: null
    }
  },
  watch: {
    // 工艺选择改变时
    selectedProcess: {
      handler(val) {
        if (val) {
          this.activeProcess = { ...this.selectedProcess }
        }
      },
      deep: true
    },
    // selectedMach选中设备改变时
    selectedMach: {
      handler(val) {
        if (val) {
          this.activeMachine = { ...this.selectedMach }
          this.upkeepTaskArr = []
          this.upkeepHistoryArr = []
          this.taskCurrent = 1
          this.historyCurrent = 1
          this.getTask()
        }
      },
      deep: true
    }
  },
  mounted() {
    // tabs切换显示时
    // 赋值父组件传过来的选中工艺
    if (this.selectedProcess.id) {
      this.activeProcess = { ...this.selectedProcess }
    }
    // 赋值父组件传过来的选中设备
    if (this.selectedMach.id) {
      this.activeMachine = { ...this.selectedMach }
      this.upkeepTaskArr = []
      this.upkeepHistoryArr = []
      this.taskCurrent = 1
      this.historyCurrent = 1
      this.getTask()
    }
    this.errCharts = echarts.init(this.$refs.right_errCharts)
    const option = {
      tooltip: {
        trigger: 'item'
      },
      series: [
        {
          type: 'pie',
          radius: ['60%', '95%'],
          avoidLabelOverlap: false,
          label: {
            show: false
          },
          emphasis: {
            label: {
              show: true,
              fontSize: '40',
              fontWeight: 'bold'
            }
          },
          labelLine: {
            show: false
          },
          data: [
            { value: '10', itemStyle: { color: '#5871c1' }},
            { value: '10', itemStyle: { color: '#8ecb85' }},
            { value: '10', itemStyle: { color: '#f8c85a' }}
          ]
        }
      ]
    }
    this.errCharts.setOption(option)
    window.addEventListener('resize', () => {
      this.errCharts.resize()
    })
  },
  beforeDestroy() {
    clearInterval(this.getKanChineTimer)
  },
  methods: {
    // 工艺改变
    processChange(e) {
      this.$emit('selectProcessChange', e)
    },
    // 设备改变通知父组件修改
    machChange(e) {
      this.$emit('selectedMachChange', e)
    },
    // 获取设备任务信息
    async getTask() {
      this.mainLoading = true
      const res = await mesMethods.detail(this.selectedMach.id)
      if (res.success) {
        if (res.data.content) {
          this.task = res.data.content
        } else {
          this.task = { ...this.taskCopy }
        }
        this.getChine()
        this.getKanChine()
        // 获取提交状态待完成的设备
        this.getMachineUpkeep()
        // 获取保养历史
        this.getMachineUpkeepHistory()
        // this.getKanChineTimer = setInterval(() => {
        //   this.getKanChine()
        // }, 6000)
        this.mainLoading = false
      } else {
        this.mainLoading = false
      }
    },
    /* 获取设备图片等信息 */
    async getChine() {
      const res = await mesMethods.getChine(this.selectedMach.id)
      if (res.success) {
        Object.assign(this.machineDetails, res.data.content)
      }
    },
    // 获取设备各种状态信息
    async getKanChine() {
      let res = null
      // 如果有任务id携带任务id
      if (this.task.planPrintId && this.task.state === 2) {
        res = await mesMethods.getKanChineTask(
          this.selectedMach.id,
          this.task.planPrintId
        )
      } else {
        res = await mesMethods.getKanChine(this.selectedMach.id)
      }
      if (res.success) {
        const machindeStates = []
        let str = ''
        res.data.content.forEach((item, index) => {
          if (item.mold === 1) {
            if (item.value > 0) {
              str += item.label + ':' + item.value + ','
            }
          } else if (item.label === '负载') {
            this.$set(this.machineDetails, 'load', item.value || 0)
          } else if (
            item.mold !== 1 &&
            item.value &&
            item.label !== '设备状态'
          ) {
            machindeStates.push(item)
          }
        })
        this.$set(this.machineDetails, 'fault', str)
        this.$set(this.machineDetails, 'machindeStates', machindeStates)
      }
    },
    // 设备保养人物滚动事件
    TaskLazy() {
      if (this.upkeepTaskArr.length < this.taskTotal) {
        this.taskCurrent++
        this.getMachineUpkeep()
      }
    },
    // 获取设备保养任务
    async getMachineUpkeep() {
      const params = {
        current: this.taskCurrent,
        size: 10,
        states: 'REVIEWED',
        machineId: this.selectedMach.id
      }
      const res = await mesMethods.getMachineUpkeep(params)
      if (res.success) {
        this.taskTotal = res.data.totalElements
        res.data.content.forEach((item) => {
          const inspectionItem = []
          const remarkAll = []
          item.upkeepDetailsDtoList.forEach((el) => {
            if (el.project.replace(/\s*/g, '')) {
              inspectionItem.push(el.project)
            }
            if (el.remark.replace(/\s*/g, '')) {
              remarkAll.push(el.remark)
            }
          })
          this.$set(item, 'inspectionItem', inspectionItem.join(','))
          this.$set(item, 'remarkAll', remarkAll.join(','))
        })
        this.upkeepTaskArr = [...this.upkeepTaskArr, ...res.data.content]
      }
    },
    // 设备保养历史滚动事件
    HistoryLazy() {
      if (this.upkeepHistoryArr.length < this.hihistoryTotal) {
        this.historyCurrent++
        this.getMachineUpkeepHistory()
      }
    },
    // 获取设备保养历史
    async getMachineUpkeepHistory() {
      const params = {
        current: this.historyCurrent,
        size: 10,
        states: 'FINISHED',
        machineId: this.selectedMach.id
      }
      const res = await mesMethods.getMachineUpkeep(params)
      if (res.success) {
        this.hihistoryTotal = res.data.totalElements
        res.data.content.forEach((item) => {
          const inspectionItem = []
          const remarkAll = []
          item.upkeepDetailsDtoList.forEach((el) => {
            if (el.project.replace(/\s*/g, '')) {
              inspectionItem.push(el.project)
            }
            if (el.remark.replace(/\s*/g, '')) {
              remarkAll.push(el.remark)
            }
          })
          this.$set(item, 'inspectionItem', inspectionItem.join(','))
          this.$set(item, 'remarkAll', remarkAll.join(','))
        })
        this.upkeepHistoryArr = [...this.upkeepHistoryArr, ...res.data.content]
      }
    },
    // 设备保养完成
    async getMachineFinish(row) {
      console.log(row)
      this.mainLoading = true
      const res = await mesMethods.getMachineFinish(row.id)
      if (res.success) {
        // 刷新数据
        this.upkeepTaskArr = []
        this.upkeepHistoryArr = []
        this.taskCurrent = 1
        this.historyCurrent = 1
        this.getMachineUpkeep()
        this.getMachineUpkeepHistory()
        this.mainLoading = false
      } else {
        this.mainLoading = false
      }
    }
  }
}
</script>

<style lang="scss" scoped>
@import "@/assets/styles/pageStyle/mes-main-header.scss";
// *::-webkit-scrollbar {
//   width: 20px;
//   height: 20px;
// }
// *::-webkit-scrollbar-button {
//   width: 0px;
//   height: 0px;
//   display: none;
// }
// *::-webkit-scrollbar-corner {
//   background-color: transparent;
// }
// *::-webkit-scrollbar-thumb {
//   border: 4px solid rgba(0, 0, 0, 0);
//   height: 6px;
//   border-radius: 25px;
//   background-clip: padding-box;
//   background-color: rgba(0, 0, 0, 0.3);
// }
// 提示框图表大小
.el-message--warning {
  font-size: 14px;
}
.peoples-select {
  min-width: 100px !important;
}
.mach_content {
  min-height: 7.57rem;
  height: calc(100% - 0.36rem);
  padding: 0.1rem;
  display: flex;
  justify-content: space-between;
  font-size: 0.16rem;
  > div {
    height: 100%;
    .header {
      height: 5%;
      background-color: #a39fa0;
      color: #ffffff;
      padding: 0 0.4rem;
      font-size: 0.16rem;
      display: flex;
      align-items: center;
      margin-bottom: 0.03rem;
    }
  }
  .left_machine {
    flex: 0 0 31%;
    width: 31%;
    .machine_err_content {
      border-radius: 4px;
      height: calc(95% - 0.03rem);
      background-color: #c5c5c5;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 0.05rem;
      .machine_err_item {
        width: 100%;
        height: 22.5%;
        background-color: #ededed;
        border: 1px solid #b7b7b7;
        padding: 0.25rem;
        color: #565656;
        .title {
          font-size: 0.22rem;
        }
        .value {
          font-size: 0.18rem;
          margin-top: 0.1rem;
          width: 100%;
          overflow: hidden;
        }
        .repairs_bto {
          height: 65%;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          .repairs_btn {
            margin-top: 0.1rem;
            margin-left: 0.1rem;
            flex: 0 0 22%;
            height: 95%;
            display: flex;
            border-radius: 5px;
            align-items: center;
            justify-content: center;
            font-size: 0.2rem;
            color: #ffffff;
            background-color: #c7c7c7;
            cursor: pointer;
          }
        }
      }
      .machine_img_top {
        width: 100%;
        height: 30%;
        .top_machi {
          flex: 0 0 100%;
          width: 100%;
          height: 80%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          .left_img {
            width: 70%;
            height: 100%;
            flex: 0 0 70%;
            max-height: 100%;
            overflow: hidden;
            ::v-deep.el-image {
              height: 100%;
              img {
                width: auto;
                height: 100%;
              }
            }
          }
          .right_errCharts {
            width: 30%;
            flex: 0 0 30%;
            height: 100%;
          }
        }
        .bot_type {
          display: flex;
          align-items: center;
          justify-content: space-around;
          margin-top: 3%;
          .type_item {
            display: flex;
            align-items: center;
            span {
              display: inline-block;
              width: 0.22rem;
              height: 0.14rem;
              background-color: red;
              margin-right: 0.05rem;
              border-radius: 3px;
            }
          }
        }
      }
    }
  }
  .maintain {
    flex: 0 0 34%;
    width: 34%;
    height: 100%;
    .maintain_content {
      height: calc(95% - 0.03rem);
      overflow: auto;
      .maintain_item {
        background-color: #eeeeee;
        height: 24.2%;
        margin-bottom: 1%;
        padding: 0.1rem;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        .title {
          height: 30%;
          display: flex;
          justify-content: space-between;
          background-color: #eceeed;
          align-items: center;
          font-size: 0.18rem;
          .sort {
            padding: 0.02rem 0.05rem;
            background-color: #626463;
            color: #ffffff;
            border-radius: 4px;
            font-weight: bold;
            margin-right: 0.05rem;
          }
          .timer {
            width: 55%;
            flex: 0 0 55%;
          }
          .people {
            min-width: 25%;
          }
          .finishBtn {
            border-radius: 5px;
            padding: 0.12rem 0.2rem;
            font-size: 0.18rem;
            color: #ffffff;
            background-color: #c9cbca;
            cursor: pointer;
          }
        }
        .content {
          height: 68%;
          background-color: #ffffff;
          padding: 0.1rem;
          .row {
            height: 33%;
            box-sizing: border-box;
            display: flex;
            align-items: center;
            justify-content: space-between;
            .label {
              min-width: 14%;
              padding: 0.02rem 0.04rem;
              text-align: center;
              background-color: #e79d18;
              color: #ffffff;
            }
            .hidden_label {
              background-color: #ffffff;
              color: #ffffff;
            }
            .color_label {
              background-color: #acacac;
            }
            .value {
              width: 84%;
              min-height: 0.35rem;
              box-sizing: border-box;
              margin-left: 0.1rem;
              padding: 0.08rem 0.12rem;
              border-bottom: 1px solid #efefef;
              white-space: nowrap;
              text-overflow: ellipsis;
              overflow: hidden;
            }
          }
        }
      }
    }
  }
}
</style>
