<template>
  <div class="production_container">
    <header>
      <div
        class="logo_box"
        :style="'background-image:url(' + headerLogo + ');'"
      />
      <div class="option_btn">
        <div class="tabs">
          <div
            v-for="item in tabsArr"
            :key="item.label"
            :class="
              tabs_itemActive === item.value
                ? 'tabs_item tabs_itemActive'
                : 'tabs_item'
            "
            @click="tabsChange(item.value)"
          >
            {{ item.label }}
          </div>
        </div>
        <div class="statis_data">
          <el-popover placement="bottom" width="220" trigger="click">
            <div style="display:flex;flex-direction: column;align-items: end;">
              <el-select
                filterable
                v-model="idlingReasonIds"
                multiple
                clearable
                placeholder="请选择"
              >
                <el-option
                  v-for="item in reasons"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
              <div style=" margin-top: 5px;">
                <el-button size="mini" type="primary" @click="idling"
                  >确定</el-button
                >
              </div>
            </div>
            <div
              slot="reference"
              v-show="tabs_itemActive === 1"
              class="statis_item"
            >
              空转
            </div>
          </el-popover>

          <el-popover placement="bottom" width="220" trigger="click">
            <div style="display:flex;flex-direction: column;align-items: end;">
              <el-select
                v-model="haltReasonIds"
                multiple
                clearable
                filterable
                placeholder="请选择"
              >
                <el-option
                  v-for="item in reasons"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
              <div style="margin-top: 5px;">
                <el-button size="mini" type="primary" @click="halt"
                  >确定</el-button
                >
              </div>
            </div>
            <div
              v-show="tabs_itemActive === 1"
              class="statis_item"
              slot="reference"
            >
              停机
            </div>
          </el-popover>

          <div class="statis_item" @click="supaper">补纸</div>
          <div class="statis_item" @click="supple">补版</div>
          <div
            v-for="(item, index) in headerData"
            :key="index"
            class="statis_item"
            :class="{ error_state: item.state }"
            @click="changeMachineState(item)"
          >
            {{
              item.title === "离岗"
                ? item.state
                  ? "离岗"
                  : "到岗"
                : item.title
            }}
          </div>
        </div>
        <div class="time_box">
          <div
            class="environment"
            v-for="(key, val) in temperatureData"
            :key="val"
          >
            {{ val }}:
            <span> {{ key }}</span>
          </div>

          <div class="date">
            <div class="time">
              {{ time }}
            </div>
            <div class="date_week">
              <div class="week">
                {{ week }}
              </div>
              <div class="rq">
                {{ nowDate }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
    <div class="main_container">
      <template v-if="tabs_itemActive === 0">
        <taskList
          ref="taskList"
          :tooltip-disabled="tooltipDisabled"
          :tabs-active="tabs_itemActive"
          :model-api="ModelApi"
          :machine-list="machineList"
          :selected-mach="selectedMach"
          :process-list="processList"
          :selected-process="selectedProcess"
          @workRecord="workRecord"
          @activeListItemChange="activeListItemChange"
          @selectedMachChange="selectedMachChange"
          @selectProcessChange="selectProcessChange"
          @sopDialog="sopDialog"
          @tabsChange="tabsChange"
        />
      </template>
      <template v-else-if="tabs_itemActive === 1">
        <executeReport
          :tooltip-disabled="tooltipDisabled"
          :model-api="ModelApi"
          :machine-list="machineList"
          :selected-mach="selectedMach"
          :process-list="processList"
          :selected-process="selectedProcess"
          @workRecord="workRecord"
          @selectedMachChange="selectedMachChange"
          @selectProcessChange="selectProcessChange"
          @sopDialog="sopDialog"
        />
      </template>
      <template v-else-if="tabs_itemActive === 2">
        <wisdomFacility
          :machine-list="machineList"
          :selected-mach="selectedMach"
          :process-list="processList"
          :selected-process="selectedProcess"
          @selectedMachChange="selectedMachChange"
          @selectProcessChange="selectProcessChange"
          ref="wisdomFacility"
        />
      </template>
      <template v-else>
        <maintaining
          :machine-list="machineList"
          :selected-mach="selectedMach"
          :process-list="processList"
          :selected-process="selectedProcess"
          @selectedMachChange="selectedMachChange"
          @selectProcessChange="selectProcessChange"
        />
      </template>
    </div>
    <footer class="flex_column">
      <div class="bottom_text">
        苏州久软信息科技有限公司<span></span>
      </div>
    </footer>
    <!-- 补纸补版 -->
    <supple ref="supple" />
    <supper ref="supper" />
    <!-- 报工历史 -->
    <eform
      ref="workFrom"
      :machine-id="selectedMach.id"
      @refresh="taskListgetData(selectedMach.id)"
    />
    <!-- sop -->
    <sopDialog ref="sopDialog" :read-only="true" />
  </div>
</template>

<script>
import axios from "axios";
import mesMethods from "@/api/production/mes-print";
import { formatDate } from "@/utils";
import { parseTime } from "@/utils/index";
import Logo from "@/assets/images/mes/printLogo.png";
import { mapState } from "vuex";
import { queryMachineState } from "@/api/enum";
import crudMachine from "@/api/base/machine";
import { getMachReason } from "@/api/common";
/* ---组件引用--- */
// 任务列表
import taskList from "./children/taskList.vue";
// 执行报工
import executeReport from "./children/executeReport.vue";
// 智慧设备
import wisdomFacility from "./children/wisdomFacility.vue";
// 维护保养
import maintaining from "./children/maintaining.vue";
// 报工历史
import eform from "./model/form.vue";
// 补纸
import supple from "@/components/suppleDialog";
// 补版
import supper from "@/components/supperDialog";
// sop
import sopDialog from "../components/sopDialog";
(function(win) {
  var tid;
  function refreshRem() {
    const designSize = 1920; // 设计图尺寸
    const html = document.documentElement;
    const wW = html.clientWidth; // 窗口宽度
    const rem = (wW * 100) / designSize;
    document.documentElement.style.fontSize = rem + "px";
  }
  win.addEventListener(
    "resize",
    function() {
      clearTimeout(tid);
      if (document.documentElement.clientWidth < 1380) {
        return false;
      } else {
        tid = setTimeout(refreshRem, 300);
      }
    },
    false
  );
  win.addEventListener(
    "pageshow",
    function(e) {
      if (e.persisted) {
        // 浏览器后退的时候重新计算
        clearTimeout(tid);
        tid = setTimeout(refreshRem, 300);
      }
    },
    false
  );
  refreshRem();
})(window);
export default {
  name: "PrintMesV2",
  components: {
    taskList,
    executeReport,
    wisdomFacility,
    maintaining,
    eform,
    supple,
    supper,
    sopDialog
  },
  data() {
    return {
      tabs_itemActive: 0,
      tabsArr: [
        { label: "任务列表", value: 0 },
        { label: "执行报工", value: 1 },
        { label: "智慧设备", value: 2 },
        { label: "维护保养", value: 3 }
      ],
      headerLogo: Logo,
      time: null,
      week: null,
      nowDate: formatDate(new Date()),
      // 顶部按钮
      headerData: [],
      // 工艺下拉框
      processList: [],
      // 选中的工艺
      selectedProcess: {},
      // 设备下拉框
      machineList: [],
      // 选中的设备
      selectedMach: {},
      // 对接api
      ModelApi: [],
      // 选中的列表数据
      activeListItem: {},
      tooltipDisabled: false,
      temperatureData: null,
      idlingReasonIds: [], // 空转
      haltReasonIds: [], // 停机
      reasons: [],
      facilityDataTimer: null
    };
  },
  created() {
    this.tooltipDisabled = true;
    var _this = this;
    this.timer = setInterval(() => {
      _this.time = parseTime(new Date(), "{h}:{i}");
    }, 1000);
    this.week = "星期" + "日一二三四五六".charAt(new Date().getDay());
    this.getPrintMachine();
    this.getProcessList();
    this.getEnvironmentInfo();
    this.getShutdownReason();

    // this.facilityDataTimer = setTimeout(() => {
    //   this.getEnvironmentInfo();
    // }, 6000);
  },
  beforeDestroy() {
    if (this.facilityDataTimer) {
      clearTimeout(this.facilityDataTimer);
    }
  },
  methods: {
    tabsChange(val) {
      this.tabs_itemActive = val;
    },
    // 打开报工历史
    workRecord() {
      this.$refs.workFrom.openDialog();
    },
    // 打开sop
    sopDialog(params, processName) {
      this.$refs.sopDialog.openDialog(params, "print", processName);
    },
    // 空转
    async idling() {
      const res = await crudMachine
        .machParseInsert({
          machId: this.selectedMach.id,
          result: 1,
          reasonIds: this.idlingReasonIds
        })
        .catch(err => console.log(err));
      if (res.success) {
        this.idlingReasonIds = [];
        this.$message.success("发送成功");
      }
    },
    // 停机
    async halt() {
      const res = await crudMachine
        .machParseInsert({
          machId: this.selectedMach.id,
          result: 2,
          reasonIds: this.haltReasonIds
        })
        .catch(err => console.log(err));
      if (res.success) {
        this.haltReasonIds = [];
        this.$message.success("发送成功");
      }
    },
    // 补纸
    supaper() {
      if (this.activeListItem.id) {
        this.$refs.supper.openDialog(this.activeListItem);
      } else {
        this.$message.warning("请选择一条任务！");
      }
    },
    // 补版
    supple() {
      if (this.activeListItem.id) {
        this.$refs.supple.openDialog(this.activeListItem);
      } else {
        this.$message.warning("请选择一条任务！");
      }
    },
    // 当前选中任务的回调
    activeListItemChange(val) {
      this.activeListItem = val;
    },
    // 获取工艺下拉框
    async getProcessList() {
      const res = await mesMethods.getProcessList();
      if (res.success) {
        this.processList = res.data.content;
      }
    },
    async getShutdownReason() {
      const res = await getMachReason().catch(err => console.log(err));
      if (res.success) {
        this.reasons = res.data.content;
      }
    },
    // 没有选工艺,走这个接口获取全部印刷设备
    getPrintMachine() {
      mesMethods.queryPrintMachine().then(res => {
        if (res.success) {
          this.machineList = res.data.content;
          // 从本地缓存中读取设备Id
          const machId = localStorage.getItem("printMachId");
          // 如果缓存的id包含在机器列表中 那可以请求它的数据 如果没有 就默认请求机器列表中的第一个
          const flag = this.machineList.some(item => item.id === machId);
          if (machId !== null && flag) {
            this.getMachById(machId);
          } else {
            this.getMachById(this.machineList[0].id);
          }
        }
      });
    },
    // 选择了工艺,走这个接口获取工艺的设备
    async getProcessMachine() {
      if (!this.selectedProcess.id) {
        return;
      }
      const res = await mesMethods.getProcessMachine(this.selectedProcess.id);
      if (res.success) {
        this.machineList = res.data.content;
        if (res.data.content.length > 0) {
          // 默认选中第一个设备
          this.getMachById(this.machineList[0].id);
        }
      }
    },
    // 查询设备详情
    getMachById(id) {
      crudMachine.queryByMachineId(id).then(res => {
        if (res.success) {
          this.selectedMach = res.data.content;
          this.queryMachineState();
        }
      });
    },
    // 选择工艺改变
    selectProcessChange(e) {
      if (e) {
        this.selectedProcess = { ...e };
        this.getProcessMachine();
      } else {
        this.selectedProcess = {};
        this.getPrintMachine();
      }
    },
    // 选中设备改变
    selectedMachChange(e) {
      // 设备下拉框改变
      this.selectedMach = { ...e };
      if (e.errorStates && e.errorStates.length === 0) {
        this.headerData.forEach(item => (item.state = false));
      } else {
        if (e.errorStates && e.errorStates.length > 0) {
          this.headerData.forEach(item => {
            e.errorStates.some(key => item.key === key)
              ? (item.state = true)
              : (item.state = false);
          });
        }
      }
    },
    // 更新列表数据
    taskListgetData(id) {
      this.$refs.taskList.getData(id);
    },
    // 获取模块接口
    async getModelApi() {
      const res = await mesMethods.getModelApi("PRINT");
      if (res.success) {
        this.ModelApi = res.data.content;
      }
    },
    // 查询印机状态枚举
    async queryMachineState() {
      const res = await queryMachineState();
      if (res.success) {
        const arr = [];
        Object.keys(res.data).forEach(key => {
          const obj = {
            key: key,
            title: res.data[key],
            state: false
          };
          if (this.selectedMach.errorStates.some(item => item === key)) {
            obj.state = true;
          }
          arr.push(obj);
        });
        this.headerData = arr;
      }
    },
    // 当前印机状态改变
    async changeMachineState(data) {
      const arr = [];
      data.state ? (data.state = false) : (data.state = true);
      this.headerData
        .filter(item => item.state)
        .forEach(item => arr.push(item.key));
      const res = await crudMachine.changeMachineState(
        arr,
        this.selectedMach.id
      );
      if (res.success) {
        if (this.selectedProcess.id) {
          this.getProcessMachine();
        } else {
          const res2 = await mesMethods.queryPrintMachine();
          if (res2.success) {
            this.machineList = res2.data.content;
          }
        }

        this.$message({
          message: "修改成功",
          type: "success",
          duration: 1000
        });
      }
    },
    async getEnvironmentInfo() {
      const { data } = await axios(
        `${window.InstrumentData_URL}/GetInstrumentData?key=582D3446B94C`
      );
      if (data.success) {
        this.temperatureData = data.data;
      }
    }
  }
};
</script>

<style lang="scss" scoped>
@import "@/assets/styles/pageStyle/mes-print-mainV2.scss";
@import "@/assets/styles/pageStyle/mes-print-ele-recoverV2.scss";
// 提示框图表大小
.el-message--warning {
  font-size: 14px;
}
.peoples-select {
  min-width: 100px !important;
}
.taskloss-block,
.taskfinish-block,
.taskpeople-block:hover {
  cursor: pointer;
}
</style>
<style>
/* 消息提示 */
.el-message .el-icon-success {
  font-size: 20px !important;
}
.el-message .el-icon-warning {
  font-size: 20px !important;
}
</style>
