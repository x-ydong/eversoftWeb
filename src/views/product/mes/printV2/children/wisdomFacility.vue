<template>
  <div id="executeReport" v-loading="mainLoading" class="title_select">
    <div class="color_option_head">
      <div class="left_head">
        <span> 智慧设备</span>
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
          filterable
          placeholder="印刷设备"
          class="option_input ml-15 select_width"
          value-key="id"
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
      <div class="left_machineDetails border_box">
        <div class="top_img">
          <el-image :src="machineDetails.image">
            <div slot="error" class="image-slot">
              <i class="el-icon-picture-outline" />
            </div>
          </el-image>
        </div>
        <div class="machine_message machine_details">
          <div class="item_title">当前任务信息</div>
          <div class="machine_details_content">
            <div class="machine_details_row">
              <div class="details_row_label">工单编号:</div>
              <div class="details_row_value">{{ task.workCode }}</div>
            </div>
            <div class="machine_details_row">
              <div class="details_row_label">成品名称:</div>
              <div class="details_row_value">{{ task.prodName }}</div>
            </div>
            <div v-show="false" class="machine_details_row">
              <div class="details_row_label">部件名称:</div>
              <div class="details_row_value">1598255</div>
            </div>
            <div class="machine_details_row">
              <div class="details_row_label">工艺名称:</div>
              <div class="details_row_value">{{ task.title }}</div>
            </div>
            <div class="machine_details_row">
              <div class="details_row_label">客户单位:</div>
              <div class="details_row_value">{{ task.customerName }}</div>
            </div>
            <div class="machine_details_row">
              <div class="details_row_label">计划时间:</div>
              <div class="details_row_value">
                {{ task.start }}-{{ task.end }}
              </div>
            </div>
            <div class="machine_details_row">
              <div class="details_row_label">计划数量:</div>
              <div class="details_row_value">{{ task.planFinishNumber }}</div>
            </div>
            <div v-show="false" class="machine_details_row">
              <div class="details_row_label">完成数量:</div>
              <div class="details_row_value">{{ task.finish }}</div>
            </div>
          </div>
        </div>
        <div class="machine_message production_num">
          <div class="item_title">实时生产数量</div>
          <div class="yield_box">
            <div
              v-for="(item, index) in machineYieldArr"
              :key="index"
              class="yield_item"
            >
              {{ item }}
            </div>
          </div>
        </div>
        <div class="machine_message machine_state">
          <div class="item_title">设备运行状态</div>
          <div class="machine_state_content">
            <label class="state_item">
              <span class="s_icon">
                <label :class="['sta_all', stat_gj]" />
              </span>
              <div class="s_text">关机</div>
            </label>
            <label class="state_item">
              <span class="s_icon">
                <label :class="['sta_all', stat_dj]" />
              </span>
              <div class="s_text">待机</div>
            </label>
            <label class="state_item">
              <span class="s_icon">
                <label :class="['sta_all', stat_yx]" />
              </span>
              <div class="s_text">运行</div>
            </label>
          </div>
        </div>
      </div>
      <div class="chart_ontent">
        <div class="chart_tabs chart_item_both">
          <div @click="activeTabsCli('DAY')">
            <div class="title" :class="{ active_tabs: dateType === 'DAY' }">
              日
            </div>
            <div class="statistics">
              <div>
                <div class="value">{{ day.planNumber || 0 }}</div>
                <div>任务数</div>
              </div>
              <div>
                <div class="value">{{ day.productionNumber || 0 }}</div>
                <div>生产数量</div>
              </div>
              <div>
                <div class="value">{{ day.area || 0 }}</div>
                <div>生产面积</div>
              </div>
            </div>
          </div>
          <div @click="activeTabsCli('WEEK')">
            <div class="title" :class="{ active_tabs: dateType === 'WEEK' }">
              周
            </div>
            <div class="statistics">
              <div>
                <div class="value">{{ week.planNumber || 0 }}</div>
                <div>任务数</div>
              </div>
              <div>
                <div class="value">{{ week.productionNumber || 0 }}</div>
                <div>生产数量</div>
              </div>
              <div>
                <div class="value">{{ week.area || 0 }}</div>
                <div>生产面积</div>
              </div>
            </div>
          </div>
        </div>
        <div ref="productionEcharts" class="chart_item_one" />
        <div ref="yieldRateTrendEcharts" class="chart_item_one" />
        <div ref="efficiencyDataEcharts" class="chart_item_one" />
      </div>
      <div class="chart_ontent">
        <div class="chart_tabs chart_item_both">
          <div @click="activeTabsCli('MONTH')">
            <div class="title" :class="{ active_tabs: dateType === 'MONTH' }">
              月
            </div>
            <div class="statistics">
              <div>
                <div class="value">{{ month.planNumber || 0 }}</div>
                <div>任务数</div>
              </div>
              <div>
                <div class="value">{{ month.productionNumber || 0 }}</div>
                <div>生产数量</div>
              </div>
              <div>
                <div class="value">{{ month.area || 0 }}</div>
                <div>生产面积</div>
              </div>
            </div>
          </div>
          <div @click="activeTabsCli('YEAR')">
            <div class="title" :class="{ active_tabs: dateType === 'YEAR' }">
              年
            </div>
            <div class="statistics">
              <div>
                <div class="value">{{ year.planNumber || 0 }}</div>
                <div>任务数</div>
              </div>
              <div>
                <div class="value">{{ year.productionNumber || 0 }}</div>
                <div>生产数量</div>
              </div>
              <div>
                <div class="value">{{ year.area || 0 }}</div>
                <div>生产面积</div>
              </div>
            </div>
          </div>
        </div>
        <div class="chart_item_both">
          <div ref="userTimeCharts" class="chart_item_left" />
          <div ref="achievingRateCharts" class="chart_item_right" />
        </div>
        <div ref="adverseTrendsEcharts" class="chart_item_one" />
        <div class="chart_item_both">
          <div ref="errCauseCharts" class="chart_item_left" />
          <div ref="haltCauseCharts" class="chart_item_right" />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import { padLeft } from "@/utils";
// 引用项目内5版本
import * as echarts from "echarts5";
import mesMethods from "@/api/production/mes-print";
export default {
  props: {
    // 设备下拉框
    machineList: {
      required: true,
      type: Array,
    },
    selectedMach: {
      required: true,
      type: Object,
    },
    // 工艺下拉框
    processList: {
      required: true,
      type: Array,
    },
    // 选中的工艺
    selectedProcess: {
      required: true,
      type: Object,
    },
  },
  data() {
    return {
      // 选中的设备,如果需要用到选中设备使用selectedMach,emit中会修改父组件传值,activeMachine只是为了不直接修改父组件
      activeMachine: {},
      // 选中的工艺,如果需要用到选中设备使用selectedMach,emit中会修改父组件传值,activeMachine只是为了不直接修改父组件
      activeProcess: {},
      // 当前设备任务信息
      task: {
        afterRemark: "",
        beginModified: null,
        colorStr: "",
        colors: null,
        customerName: "",
        deputyPeoples: null,
        dieId: null,
        end: "",
        finish: null,
        finishTotal: null,
        formRemark: null,
        loss: null,
        lossTotal: null,
        machId: "",
        materialSpec: "",
        paper: "",
        parentUsedTime: null,
        partId: "",
        partName: "",
        peoples: [],
        planPrintId: "",
        planFinishNumber: null,
        planLossNumber: null,
        processDesc: "",
        processId: "",
        processName: "",
        prodId: "",
        prodName: "",
        prodSpec: "",
        setNo: null,
        start: "",
        state: null,
        title: "",
        usedTime: null,
        usedTimeTotal: null,
        workAfterId: "",
        workCode: "",
        workFormId: null,
        workId: "",
        overLossReasonIds: "",
        machReadyEvents: "",
      },
      taskCopy: {
        afterRemark: "",
        beginModified: null,
        colorStr: "",
        colors: null,
        customerName: "",
        deputyPeoples: null,
        dieId: null,
        end: "",
        finish: null,
        finishTotal: null,
        formRemark: null,
        loss: null,
        lossTotal: null,
        machId: "",
        materialSpec: "",
        paper: "",
        parentUsedTime: null,
        partId: "",
        partName: "",
        peoples: [],
        planPrintId: "",
        planFinishNumber: null,
        planLossNumber: null,
        processDesc: "",
        processId: "",
        processName: "",
        prodId: "",
        prodName: "",
        prodSpec: "",
        setNo: null,
        start: "",
        state: null,
        title: "",
        usedTime: null,
        usedTimeTotal: null,
        workAfterId: "",
        workCode: "",
        workFormId: null,
        workId: "",
        overLossReasonIds: "",
        machReadyEvents: "",
      },
      mainLoading: false,
      // 设备详细数据
      machineDetails: {
        image: "",
        deviceStatus: 6,
        load: 0,
        speed: 0,
        printingAll: { label: "", value: "" },
        stateArr: [],
      },
      // 设备状态显示 默认关机
      stat_gj: "sta_clo_gray1",
      stat_dj: "sta_clo_green0",
      stat_yx: "sta_clo_orange0",
      // 设备产量
      machineYieldArr: [0, 0, 0, 0, 0, 0, 0],
      // 图表顶部日周月年数据
      dataState: ["DAY", "WEEK", "MONTH", "YEAR"],
      day: {
        area: "0",
        planNumber: "0",
        productionNumber: "0",
      },
      week: {
        area: "0",
        planNumber: "0",
        productionNumber: "0",
      },
      month: {
        area: "0",
        planNumber: "0",
        productionNumber: "0",
      },
      year: {
        area: "0",
        planNumber: "0",
        productionNumber: "0",
      },
      // 当前选中的日期范围
      dateType: "WEEK",
      /* 下面为图表数据 */
      // 效率指数type类型
      // 0：生产数量  1：生产面积
      productionState: [0, 1],
      oeeType: ["oee", "ea", "ep", "qp", "teep"],
      planFinishType: [
        { label: "计划工时利用率", value: "0" },
        { label: "实际工时利用率", value: "1" },
        { label: "计划达成率", value: "2" },
      ],
      // 生产产量,
      production: {
        valueData1: [],
        valueData2: [],
        xData: [],
      },
      // 达成率趋势
      yieldRateTrend: {
        valueData: [],
        xData: [],
      },
      // 效率指数折线图
      efficiencyData: {
        valueData: [],
        xData: [],
      },
      // 用时占比
      userTime: [],
      // 达成率
      achievingRate: [],
      // 不良率折线图
      adverseTrends: {
        valueData: [],
        xData: [],
      },
      // 不良原因
      errCause: [],
      // 停机原因
      haltCause: [],
      timer: null,
    };
  },
  watch: {
    // 工艺选择改变时
    selectedProcess: {
      handler(val) {
        if (val) {
          this.activeProcess = { ...this.selectedProcess };
        }
      },
      deep: true,
    },
    // selectedMach选中设备改变时
    selectedMach: {
      handler(val) {
        if (val) {
          this.activeMachine = { ...this.selectedMach };
          this.getTask();

          
          clearInterval(this.timer);
          this.getKanChine()
          this.timer = setInterval(() => {
            this.getKanChine();
          }, 3000);
        }
      },
      deep: true,
    },
  },
  mounted() {
    // tabs切换显示时
    // 赋值父组件传过来的选中工艺
    if (this.selectedProcess.id) {
      this.activeProcess = { ...this.selectedProcess };
    }
    // 赋值父组件传过来的选中设备
    if (this.selectedMach.id) {
      this.activeMachine = { ...this.selectedMach };
      this.getKanChine()
      this.timer = setInterval(() => {
        this.getKanChine();
      }, 3000);
      this.getTask();
    }
    this.mainLoading = true;
  },
  beforeDestroy() {
    clearInterval(this.timer);
  },
  methods: {
    // 工艺改变
    processChange(e) {
      this.$emit("selectProcessChange", e);
    },
    // 设备改变通知父组件修改
    machChange(e) {
      this.$emit("selectedMachChange", e);
    },
    // 获取设备任务信息
    async getTask() {
      const res = await mesMethods.detail(this.selectedMach.id);
      if (res.success) {
        if (res.data.content) {
          this.task = res.data.content;
        } else {
          this.task = { ...this.taskCopy };
        }
        this.getChine();
        this.dataState.forEach((item) => {
          this.getYieldHeadline(item);
        });
        this.mainLoading = false;
        // 调用所有echarts数据接口
        this.getAllEcharts();
      } else {
        this.mainLoading = false;
      }
    },
    /* 获取设备图片等信息 */
    async getChine() {
      const res = await mesMethods.getChine(this.selectedMach.id);
      if (res.success) {
        Object.assign(this.machineDetails, res.data.content);
      }
    },
    // 获取设备各种状态信息
    async getKanChine() {
      if (this.selectedMach.boxCode) {
        const { data: res } = await axios(
          `${window.InstrumentData_URL}/GetDeviceData?boxcode=${this.selectedMach.boxCode}`
        );
        if (res.success) {
          for (let key in res.data) {
            Object.keys(res.data).forEach((key) => {
              if (key == "设备状态") {
                if (res.data[key] === "运行") {
                  this.stat_gj = "sta_clo_gray0";
                  this.stat_dj = "sta_clo_green0";
                  this.stat_yx = "sta_clo_orange1";
                } else if (item.value === "关机") {
                  this.stat_gj = "sta_clo_gray1";
                  this.stat_dj = "sta_clo_green0";
                  this.stat_yx = "sta_clo_orange0";
                } else {
                  this.stat_gj = "sta_clo_gray0";
                  this.stat_dj = "sta_clo_green1";
                  this.stat_yx = "sta_clo_orange0";
                }
              } else if (key == "生产数量") {
                this.machineYieldArr = padLeft(
                  Number(res.data["生产数量"].split(" ")[0]).toFixed(0),
                  7
                ).split("");
              }
            });
          }
        }
      } else {
        this.machineYieldArr = [0, 0, 0, 0, 0, 0, 0];
        this.stat_gj = "sta_clo_gray1";
        this.stat_dj = "sta_clo_green0";
        this.stat_yx = "sta_clo_orange0";
      }
    },
    // 点击日月周年
    activeTabsCli(type) {
      this.dateType = type;
      // 调用所有echarts数据接口
      this.getAllEcharts();
    },
    // 获取顶部日月周年四个数据
    async getYieldHeadline(dateType) {
      const res = await mesMethods.getYieldHeadline(
        dateType,
        this.selectedMach.id
      );
      if (res.success) {
        switch (dateType) {
          case "DAY":
            this.day = res.data.content;
            break;
          case "WEEK":
            this.week = res.data.content;
            break;
          case "MONTH":
            this.month = res.data.content;
            break;
          case "YEAR":
            this.year = res.data.content;
            break;
        }
      }
    },
    /* 以下为获取echarts图表数据 */
    getAllEcharts() {
      this.production = {
        valueData1: [],
        valueData2: [],
        xData: [],
      };
      this.productionState.forEach((item) => {
        this.getEchartsYield(item);
      });
      this.yieldRateTrend.valueData = [];
      this.planFinishType.forEach((item) => {
        this.getEchartsPlanFinishRatio(item);
      });
      this.efficiencyData.valueData = [];
      this.oeeType.forEach((item) => {
        this.getEchartsWorkpieceRatio(item);
      });
      this.getEchartsUseTimeProportion();
      this.getEchartsAchievingRate();
      this.getEchartsErrorRate();
      this.getEchartsErrorProportion();
      this.getEchartsShutDownProportion();
    },
    // 获取生产产量数据柱状图
    async getEchartsYield(yieldType) {
      /* 0：生产数量  1：生产面积 */
      const echartsBox = this.$refs.productionEcharts;
      const productionEcharts = echarts.init(echartsBox);
      productionEcharts.showLoading({
        text: "",
        color: "#c23531",
      });
      const res = await mesMethods.getEchartsYield(
        this.dateType,
        this.selectedMach.id,
        yieldType
      );
      if (res.success) {
        const xData = [];
        const valueData = [];
        Object.keys(res.data.content).forEach((key) => {
          xData.push(key);
          valueData.push(res.data.content[key]);
        });
        if (yieldType == 0) {
          this.production.valueData1 = valueData;
        } else {
          this.production.valueData2 = valueData;
        }
        this.production.xData = xData;
        const option = {
          color: "#208dea",
          title: {
            text: "生产产量",
            left: "left",
            textStyle: {
              fontSize: 14,
            },
          },
          legend: {
            top: "8%",
            left: "center",
            textStyle: {
              fontSize: 10,
            },
          },
          tooltip: {
            trigger: "axis",
            axisPointer: {
              type: "shadow",
            },
          },
          grid: {
            left: "3%",
            right: "4%",
            bottom: "3%",
            containLabel: true,
          },
          xAxis: [
            {
              type: "category",
              data: this.production.xData,
              axisTick: {
                alignWithLabel: true,
              },
              // axisLabel: {
              //   show: false
              // }
            },
          ],
          yAxis: [
            {
              type: "value",
              axisLine: {
                show: true,
              },
              splitLine: {
                show: false,
              },
              splitArea: {
                show: false,
              },
            },
          ],
          series: [
            {
              name: "生产数量",
              type: "bar",
              itemStyle: {
                color: "#37a2da",
              },
              data: this.production.valueData1,
              animationDuration: 2800,
              animationEasing: "quadraticOut",
            },
            {
              name: "生产面积",
              type: "bar",
              itemStyle: {
                color: "#ffd85c",
              },
              data: this.production.valueData2,
              animationDuration: 2800,
              animationEasing: "quadraticOut",
            },
          ],
        };
        productionEcharts.setOption(option);
        productionEcharts.hideLoading();
        window.addEventListener("resize", () => {
          productionEcharts.resize();
        });
      }
    },
    // 获取达成率趋势折线图
    async getEchartsPlanFinishRatio(planFinishType) {
      const echartsBox = this.$refs.yieldRateTrendEcharts;
      const yieldRateTrendEcharts = echarts.init(echartsBox);
      yieldRateTrendEcharts.showLoading({
        text: "",
        color: "#c23531",
      });
      const res = await mesMethods.getEchartsPlanFinishRatio(
        this.dateType,
        this.selectedMach.id,
        planFinishType.value,
        "PRINT"
      );
      if (res.success) {
        const valueData = [];
        const xData = [];
        Object.keys(res.data.content).forEach((key) => {
          xData.push(key);
          valueData.push(res.data.content[key]);
        });
        this.yieldRateTrend.valueData.push({
          name: planFinishType.label,
          data: valueData,
          type: "line",
          stack: "Total",
        });
        this.yieldRateTrend.xData = xData;
        // 最后一条数据  创建echarts
        if (
          this.yieldRateTrend.valueData.length === this.planFinishType.length
        ) {
          const option = {
            title: {
              text: "达成率趋势",
              left: "left",
              textStyle: {
                fontSize: 14,
              },
            },
            legend: {
              left: "center",
              top: "1%",
              textStyle: {
                fontSize: 14,
              },
              borderColor: "#ccc",
            },
            tooltip: {
              trigger: "axis",
            },
            grid: {
              left: "3%",
              right: "4%",
              bottom: "3%",
              containLabel: true,
            },
            xAxis: {
              type: "category",
              boundaryGap: false,
              data: this.yieldRateTrend.xData,
            },
            yAxis: {
              type: "value",
            },
            series: this.yieldRateTrend.valueData,
          };
          yieldRateTrendEcharts.setOption(option);
          yieldRateTrendEcharts.hideLoading();
          window.addEventListener("resize", () => {
            yieldRateTrendEcharts.resize();
          });
        }
      }
    },
    // 获取效率指数折线图
    async getEchartsWorkpieceRatio(oeeType) {
      const echartsBox = this.$refs.efficiencyDataEcharts;
      const efficiencyDataEcharts = echarts.init(echartsBox);
      efficiencyDataEcharts.showLoading({
        text: "",
        color: "#c23531",
      });
      const res = await mesMethods.getEchartsWorkpieceRatio(
        this.dateType,
        this.selectedMach.id,
        oeeType
      );
      if (res.success) {
        const valueData = [];
        const xData = [];
        Object.keys(res.data.content).forEach((key) => {
          xData.push(key);
          valueData.push(res.data.content[key]);
        });
        this.efficiencyData.valueData.push({
          name: oeeType,
          data: valueData,
          type: "line",
          stack: "Total",
        });
        this.efficiencyData.xData = xData;
        // 最后一条数据  创建echarts
        if (this.efficiencyData.valueData.length === this.oeeType.length) {
          const option = {
            title: {
              text: "效率指数",
              left: "left",
              textStyle: {
                fontSize: 14,
              },
            },
            legend: {
              left: "center",
              top: "1%",
              textStyle: {
                fontSize: 14,
              },
              borderColor: "#ccc",
            },
            tooltip: {
              trigger: "axis",
            },
            grid: {
              left: "3%",
              right: "4%",
              bottom: "3%",
              containLabel: true,
            },
            xAxis: {
              type: "category",
              boundaryGap: false,
              data: this.efficiencyData.xData,
            },
            yAxis: {
              type: "value",
            },
            series: this.efficiencyData.valueData,
          };
          efficiencyDataEcharts.setOption(option);
          efficiencyDataEcharts.hideLoading();
          window.addEventListener("resize", () => {
            efficiencyDataEcharts.resize();
          });
        }
      } else {
        efficiencyDataEcharts.hideLoading();
        efficiencyDataEcharts.clear();
      }
    },
    // 获取用时占比饼状图
    async getEchartsUseTimeProportion() {
      const echartsBox = this.$refs.userTimeCharts;
      const userTimeCharts = echarts.init(echartsBox);
      userTimeCharts.showLoading({
        text: "",
        color: "#c23531",
      });
      const res = await mesMethods.getEchartsUseTimeProportion(
        this.dateType,
        this.selectedMach.id
      );
      if (res.success) {
        if (!res.data.content) {
          userTimeCharts.hideLoading();
          userTimeCharts.clear();
          return;
        }
        const data = [];
        Object.keys(res.data.content).forEach((key) => {
          data.push({ value: res.data.content[key], name: key });
        });
        this.userTime = data;
        const option = {
          title: {
            text: "用时占比",
            left: "left",
            textStyle: {
              fontSize: 14,
            },
          },
          tooltip: {
            trigger: "item",
          },
          legend: {
            top: "8%",
            left: "center",
            textStyle: {
              fontSize: 10,
            },
          },
          series: [
            {
              name: "用时占比",
              type: "pie",
              radius: ["40%", "75%"],
              avoidLabelOverlap: false,
              label: {
                show: false,
                position: "center",
              },
              emphasis: {
                label: {
                  show: true,
                  fontSize: "18",
                  fontWeight: "bold",
                },
              },
              labelLine: {
                show: false,
              },
              data: this.userTime,
              top: "15%",
            },
          ],
        };
        userTimeCharts.setOption(option);
        userTimeCharts.hideLoading();
        window.addEventListener("resize", () => {
          userTimeCharts.resize();
        });
      } else {
        userTimeCharts.hideLoading();
        userTimeCharts.clear();
      }
    },
    // 获取达成率饼状图
    async getEchartsAchievingRate() {
      const echartsBox = this.$refs.achievingRateCharts;
      const achievingRateCharts = echarts.init(echartsBox);
      achievingRateCharts.showLoading({
        text: "",
        color: "#c23531",
      });
      const res = await mesMethods.getEchartsAchievingRate(
        this.dateType,
        this.selectedMach.id,
        "PRINT"
      );
      if (res.success) {
        if (!res.data.content) {
          achievingRateCharts.hideLoading();
          achievingRateCharts.clear();
          return;
        }
        const data = [
          { value: res.data.content.finish, name: "完成" },
          { value: res.data.content.unFinish, name: "未完成" },
        ];
        this.achievingRate = data;
        const option = {
          title: {
            text: "达成率",
            left: "left",
            textStyle: {
              fontSize: 14,
            },
          },
          tooltip: {
            trigger: "item",
          },
          series: [
            {
              name: "达成率",
              type: "pie",
              radius: ["40%", "75%"],
              avoidLabelOverlap: false,
              label: {
                show: false,
                position: "center",
              },
              emphasis: {
                label: {
                  show: true,
                  fontSize: "18",
                  fontWeight: "bold",
                },
              },
              labelLine: {
                show: false,
              },
              data: this.achievingRate,
              top: "15%",
            },
          ],
        };
        achievingRateCharts.setOption(option);
        achievingRateCharts.hideLoading();
        window.addEventListener("resize", () => {
          achievingRateCharts.resize();
        });
      } else {
        achievingRateCharts.hideLoading();
        achievingRateCharts.clear();
      }
    },
    // 获取不良率趋势折线图
    async getEchartsErrorRate() {
      const echartsBox = this.$refs.adverseTrendsEcharts;
      const adverseTrendsEcharts = echarts.init(echartsBox);
      adverseTrendsEcharts.showLoading({
        text: "",
        color: "#c23531",
      });
      const res = await mesMethods.getEchartsErrorRate(
        this.dateType,
        this.selectedMach.id
      );
      if (res.success) {
        if (!res.data.content) {
          adverseTrendsEcharts.hideLoading();
          adverseTrendsEcharts.clear();
          return;
        }
        const xData = [];
        const valueData = [];
        Object.keys(res.data.content).forEach((key) => {
          xData.push(key);
          valueData.push(res.data.content[key]);
        });
        this.adverseTrends = {
          xData,
          valueData,
        };
        const option = {
          title: {
            text: "不良率趋势",
            left: "left",
            textStyle: {
              fontSize: 14,
            },
          },
          tooltip: {
            trigger: "axis",
          },
          legend: {
            left: "center",
            textStyle: {
              fontSize: 10,
            },
          },
          grid: {
            left: "3%",
            right: "4%",
            bottom: "3%",
            containLabel: true,
          },
          xAxis: {
            type: "category",
            data: this.adverseTrends.xData,
          },
          yAxis: {
            type: "value",
          },
          series: [
            {
              name: "不良率",
              data: this.adverseTrends.valueData,
              type: "line",
            },
          ],
        };
        adverseTrendsEcharts.setOption(option);
        adverseTrendsEcharts.hideLoading();
        window.addEventListener("resize", () => {
          adverseTrendsEcharts.resize();
        });
      } else {
        adverseTrendsEcharts.hideLoading();
        adverseTrendsEcharts.clear();
      }
    },
    // 获取停不良原因占比饼图
    async getEchartsErrorProportion() {
      const echartsBox = this.$refs.errCauseCharts;
      const errCauseCharts = echarts.init(echartsBox);
      errCauseCharts.showLoading({
        text: "",
        color: "#c23531",
      });
      const res = await mesMethods.getEchartsErrorProportion(
        this.dateType,
        this.selectedMach.id
      );
      if (res.success) {
        if (!res.data.content) {
          errCauseCharts.hideLoading();
          errCauseCharts.clear();
          return;
        }
        const data = [];
        Object.keys(res.data.content).forEach((key) => {
          data.push({ value: res.data.content[key], name: key });
        });
        this.errCause = data;
        const option = {
          title: {
            text: "不良原因占比",
            left: "left",
            textStyle: {
              fontSize: 14,
            },
          },
          tooltip: {
            trigger: "item",
          },
          legend: {
            top: "8%",
            left: "center",
            textStyle: {
              fontSize: 10,
            },
          },
          series: [
            {
              name: "不良原因",
              type: "pie",
              radius: ["40%", "75%"],
              avoidLabelOverlap: false,
              label: {
                show: false,
                position: "center",
              },
              emphasis: {
                label: {
                  show: true,
                  fontSize: "18",
                  fontWeight: "bold",
                },
              },
              labelLine: {
                show: false,
              },
              data: this.errCause,
              top: "15%",
            },
          ],
        };
        errCauseCharts.setOption(option);
        errCauseCharts.hideLoading();
        window.addEventListener("resize", () => {
          errCauseCharts.resize();
        });
      } else {
        errCauseCharts.hideLoading();
        errCauseCharts.clear();
      }
    },
    // 获取停机原因占比饼图
    async getEchartsShutDownProportion() {
      const echartsBox = this.$refs.haltCauseCharts;
      const haltCauseCharts = echarts.init(echartsBox);
      haltCauseCharts.showLoading({
        text: "",
        color: "#c23531",
      });
      const res = await mesMethods.getEchartsShutDownProportion(
        this.dateType,
        this.selectedMach.id
      );
      if (res.success) {
        if (!res.data.content) {
          haltCauseCharts.hideLoading();
          haltCauseCharts.clear();
          return;
        }
        const data = [];
        Object.keys(res.data.content).forEach((key) => {
          data.push({ value: res.data.content[key], name: key });
        });
        this.haltCause = data;

        const option = {
          title: {
            text: "停机原因占比",
            left: "left",
            textStyle: {
              fontSize: 14,
            },
          },
          tooltip: {
            trigger: "item",
          },
          series: [
            {
              name: "停机原因:",
              type: "pie",
              radius: "75%",
              data: this.haltCause,
              top: "15%",
            },
          ],
        };
        haltCauseCharts.setOption(option);
        haltCauseCharts.hideLoading();
        window.addEventListener("resize", () => {
          haltCauseCharts.resize();
        });
      } else {
        haltCauseCharts.hideLoading();
        haltCauseCharts.clear();
      }
    },
  },
};
</script>

<style lang="scss" scoped>
@import "@/assets/styles/pageStyle/mes-main-header.scss";
// 提示框图表大小
.el-message--warning {
  font-size: 14px;
}
.peoples-select {
  min-width: 100px !important;
}
.border_box {
  border-radius: 8px;
  border: 1px solid #b7b7b7;
}
.mach_content {
  height: calc(100% - 0.36rem);
  padding: 0.1rem;
  display: flex;
  font-size: 0.16rem;
  .left_machineDetails {
    flex: 0 0 24%;
    min-width: 4.67rem;
    min-height: 7.57rem;
    background-color: #ffffff;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    .top_img {
      width: 100%;
      height: 25%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.8rem;
      padding: 0.2rem;
      .el-image {
        width: 100%;
        height: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        ::v-deep.el-image__inner {
          width: auto;
          height: 100%;
        }
      }
    }
    .machine_message {
      padding: 0 0.3rem;
      .item_title {
        max-width: 35%;
        padding: 0.02rem;
        margin-bottom: 0.2rem;
        color: #ffffff;
        background-color: #efb730;
        border-radius: 0.15rem;
        text-align: center;
      }
    }
    .machine_details {
      height: 40%;
      .machine_details_content {
        display: flex;
        flex-direction: column;
        justify-content: space-around;
        height: 80%;
        .machine_details_row {
          display: flex;
          .details_row_label {
            flex: 0 0 25%;
            text-align: center;
            color: #585858;
            margin: 0 0.2rem 0 0.3rem;
          }
          .details_row_value {
            min-width: 40%;
          }
        }
      }
    }
    .production_num {
      height: 15%;
      .item_title {
        background-color: #81c86a;
      }
      .yield_box {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 55%;
        color: #686868;
        font-size: 0.5rem;
        font-weight: bold;
        .yield_item {
          padding: 0.02rem 0.03rem;
          border: 1px solid #bdbdbd;
          margin: 0.015rem;
        }
      }
    }
    .machine_state {
      height: 15%;
      margin-bottom: 6%;
      .item_title {
        background-color: #63bacd;
      }
      .machine_state_content {
        display: flex;
        align-items: center;
        justify-content: space-evenly;
        .state_item {
          text-align: center;
          .s_text {
            padding: 0.06rem 0 0;
            font-size: 0.18rem;
            color: #3f3f3f;
          }
          .sta_all {
            width: 0.5rem;
            height: 0.5rem;
            background-size: 100% 100%;
            background-repeat: no-repeat;
            display: block;
            border: none;
          }
          .sta_clo_gray0 {
            background-image: url("~@/assets/images/mes/guangji0.png");
          }

          .sta_clo_gray1 {
            background-image: url(~@/assets/images/mes/guangji1.png);
          }

          .sta_clo_green0 {
            background-image: url(~@/assets/images/mes/daiji0.png);
          }

          .sta_clo_green1 {
            background-image: url(~@/assets/images/mes/daiji1.png);
          }

          .sta_clo_orange0 {
            background-image: url(~@/assets/images/mes/yunxin0.png);
          }

          .sta_clo_orange1 {
            background-image: url(~@/assets/images/mes/yunxin1.png);
            -webkit-transition-property: -webkit-transform;
            -webkit-transition-duration: 1s;
            -moz-transition-property: -moz-transform;
            -moz-transition-duration: 1s;
            -webkit-animation: rotate 3s linear infinite;
            -moz-animation: rotate 3s linear infinite;
            -o-animation: rotate 3s linear infinite;
            animation: rotate 3s linear infinite;
          }

          @-webkit-keyframes rotate {
            from {
              -webkit-transform: rotate(0deg);
            }

            to {
              -webkit-transform: rotate(360deg);
            }
          }

          @-moz-keyframes rotate {
            from {
              -moz-transform: rotate(0deg);
            }

            to {
              -moz-transform: rotate(359deg);
            }
          }

          @-o-keyframes rotate {
            from {
              -o-transform: rotate(0deg);
            }

            to {
              -o-transform: rotate(359deg);
            }
          }

          @keyframes rotate {
            from {
              transform: rotate(0deg);
            }

            to {
              transform: rotate(359deg);
            }
          }
        }
      }
    }
  }
  .chart_ontent {
    flex: 0 0 36.5%;
    min-width: 6.5rem;
    min-height: 7.57rem;
    margin-left: 0.8%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    > div {
      height: 28%;
      border-radius: 8px;
    }
    //顶部tab
    .chart_tabs {
      width: 100%;
      height: 13%;
      > div {
        padding: 0.1rem;
        cursor: pointer;
        .title {
          border-radius: 50%;
          width: 0.2rem;
          height: 0.2rem;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          font-size: 0.14rem;
          background-color: #62ab95;
        }

        .active_tabs {
          background-color: #efb730;
        }
        .statistics {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-around;
          > div {
            display: flex;
            flex-direction: column;
            align-items: center;
            > div {
              padding: 0.02rem 0;
              color: #585858;
            }
            .value {
              font-weight: bold;
              font-size: 0.2rem;
              color: #000000;
            }
          }
        }
      }
    }
    //一行两块
    .chart_item_both {
      display: flex;
      justify-content: space-between;
      width: 100%;
      > div {
        flex: 0 0 49%;
        border-radius: 8px;
        background-color: #ffffff;
      }
    }
    //一行一块
    .chart_item_one {
      background-color: #ffffff;
    }
  }
}
</style>
