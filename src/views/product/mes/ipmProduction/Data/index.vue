<template>
  <div class="Data">
    <header>
      <div class="header_left">数据中心</div>
      <div class="header_right">
        <el-select
          v-model="dateType"
          placeholder="请选择日期"
          style="width: 1.2rem"
          @change="getAllEcharts"
        >
          <el-option
            v-for="item in [
              { label: '日', value: 'DAY' },
              { label: '周', value: 'WEEK' },
              { label: '月', value: 'MONTH' },
              { label: '年', value: 'YEAR' },
            ]"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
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
          >
          </el-option>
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
          >
          </el-option>
        </el-select>
        <img
          src="@/assets/images/ipmProduction/set.png"
          alt=""
          @click="HandDialog"
        />
      </div>
    </header>
    <main>
      <!-- 左边 -->
      <div class="DataCont_Bom_L">
        <div class="CentLIndex">
          <!-- 上面图片 -->
          <div class="TopImg">
            <img :src="ssss" style="width: 100%; height: 100%" alt="" />
          </div>
          <!-- 中间图表 -->
          <div class="Title">能耗分析</div>
          <div class="CentCharts">
            <!-- :ChartData="ChartData" -->
            <CentLeftVue className="DataOne1Echarts" />
          </div>
        </div>
      </div>

      <!-- 中间 -->
      <div class="DataCont_Bom_C">
        <!-- 上边 -->
        <div class="C_Top">
          <div class="TopIndex">
            <div class="Title">效率指数</div>
            <div class="charts-box">
              <div class="QiuCharts">
                <CentMiddleTop
                  className="DataTwo2Echarts"
                  :ChartData="centMiddleTopData"
                />
              </div>
            </div>
          </div>
          <!--  -->
        </div>
        <!-- 下边 -->
        <div class="C_Bom">
          <div
            class="C_BomItem"
            v-for="(item, index) in activeChart"
            :key="index"
          >
            <div class="TopIndex" style="padding-bottom: 0">
              <div ref="BomTitle">
                <div class="Title" style="margin-bottom: 0">
                  {{ item.ChartsTitle }}
                </div>
                <div class="subtitle" v-if="item.SubTitle">
                  {{ item.SubTitle }}
                  <div class="DW">件</div>
                  {{ item.Percentage }}
                  <div class="DW">%</div>
                </div>
              </div>
              <div class="charts-box">
                <BomItemOne
                  :ChartOpts="item.ChartOpts"
                  :ChartData="item.ChartData"
                  :className="`Datafive${index}Echarts`"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右边 -->
      <div class="DataCont_Bom_R">
        <div>
          <div class="TopIndex">
            <div class="Title">计划达成率</div>
            <div class="charts-box">
              <div class="QiuCharts">
                <BomRHead
                  className="DataThree3Echarts"
                  :ChartData="planAchievementRate"
                />
              </div>
            </div>
          </div>
          <!--  -->
        </div>
        <div>
          <div class="TopIndex">
            <div class="Title">生产产量/任务</div>
            <div class="charts-box">
              <div class="QiuCharts">
                <BomRFoot
                  className="DataFour4Echarts"
                  :ChartData="productionOutput"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
import mesMethods from "@/api/production/mes-print";
import { iframeLocation } from "@/utils/index.js";
import DataDialog from "./module/DataDialog.vue";
import CentLeftVue from "./module/CentLeft.vue";
import BomRHead from "./module/BomRHead.vue";
import BomRFoot from "./module/BomRFoot.vue";
import BomItemOne from "./module/BomItemOne.vue";
import CentMiddleTop from "./module/CentMiddleTop.vue";
import * as HomeApi from "@/api/ipmProduction/home.js";
import { buttonDataPermission } from "@/utils/permission";
import bus from "@/utils/bus";
export default {
  components: {
    CentLeftVue,
    CentMiddleTop,
    BomItemOne,
    BomRHead,
    BomRFoot,
    DataDialog,
  },
  watch: {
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
  data() {
    return {
      ssss: require("@/assets/images/machine.png"),
      // 0：生产数量  1：生产面积
      productionState: [0, 1],
      planFinishType: [
        { label: "计划工时利用率", value: "0" },
        { label: "实际工时利用率", value: "1" },
        { label: "计划达成率", value: "2" },
      ],
      oeeType: ["oee", "ea", "ep", "qp", "teep"],
      centMiddleTopData: [],
      planAchievementRate: [],
      productionOutput: [],
      // 选中日期
      dateType: "DAY",
      //选中工艺类型
      groupType: "",
      //选择设备
      machineData: {},
      //工艺类型
      groupTypeList: [
        {
          label: "印前",
          value: "PREPRESS",
          permissions: "planpre:begin",
        },
        {
          label: "切纸",
          value: "CUTTING",
          permissions: "plancut:begin",
        },
        {
          label: "印刷",
          value: "PRINT",
          permissions: "planprint:begin",
        },
        {
          label: "印后",
          value: "POSTPRINT",
          permissions: "planafter:begin",
        },
        {
          label: "成型",
          value: "FORMING",
          permissions: "molding:begin",
        },
      ],
      //对应工序下设备
      machineList: [],
      activeChart: [],
      activeChartCopy: [
        {
          ChartsTitle: "用时占比",
          ChartsType: "ring",
          ChartOpts: {
            color: ["#14C9C9", "#477FFF"],
            tooltip: {
              trigger: "item",
            },
            legend: {
              icon: "circle",

              //   bottom: "bottom",
              right: "right",
              align: "auto",
              textStyle: {
                fontSize: 14,
                lineHeight: 14,
                rich: {
                  a: {
                    verticalAlign: "middle",
                  },
                },
              },
              padding: [
                25, // 上
                0, // 右
                0, // 下
                70, // 左
              ],
            },
          },
          ChartData: {
            series: [
              {
                name: "用时占比",
                type: "pie",
                radius: ["60%", "80%"],
                center: ["35%", "50%"], // 调整饼图位置
                avoidLabelOverlap: false,
                // label: {
                //   show: false,
                //   position: "center",
                // },
                label: {
                  // normal: {
                  show: false,
                  position: "center",

                  color: "#4c4a4a",
                  rich: {
                    total: {
                      fontSize: 14,
                      fontFamily: "微软雅黑",
                      color: "#73767A",
                      lineHeight: 30,
                    },
                    active: {
                      fontFamily: "微软雅黑",
                      fontSize: 27,
                      // color: "#409EFF",
                      lineHeight: 60,
                    },
                  },

                  // },
                },

                emphasis: {
                  show: true,
                },
                labelLine: {
                  show: false,
                },

                data: [
                  { value: 50, name: "生产", itemStyle: { color: "#722ED1" } },
                  { value: 30, name: "调机", itemStyle: { color: "#14C9C9" } },
                  { value: 20, name: "空转", itemStyle: { color: "#F7BA1E" } },
                  { value: 18, name: "停机", itemStyle: { color: "#3491FA" } },
                ],
              },
            ],
          },
        },
        {
          ChartsTitle: "损耗原因占比",
          ChartsType: "ring",
          ChartOpts: {
            color: ["#14C9C9", "#477FFF"],
            tooltip: {
              trigger: "item",
            },
            legend: {
              icon: "circle",

              //   bottom: "bottom",
              right: "right",
              align: "auto",
              textStyle: {
                fontSize: 14,
                lineHeight: 14,
                rich: {
                  a: {
                    verticalAlign: "middle",
                  },
                },
              },
              padding: [
                25, // 上
                0, // 右
                0, // 下
                70, // 左
              ],
            },
          },
          ChartData: {
            series: [
              {
                name: "损耗原因占比",
                type: "pie",
                radius: ["60%", "80%"],
                center: ["35%", "50%"], // 调整饼图位置
                avoidLabelOverlap: false,
                // label: {
                //   show: false,
                //   position: "center",
                // },
                label: {
                  // normal: {
                  show: false,
                  position: "center",

                  color: "#4c4a4a",
                  rich: {
                    total: {
                      fontSize: 14,
                      fontFamily: "微软雅黑",
                      color: "#73767A",
                      lineHeight: 30,
                    },
                    active: {
                      fontFamily: "微软雅黑",
                      fontSize: 27,
                      // color: "#409EFF",
                      lineHeight: 60,
                    },
                  },

                  // },
                },

                emphasis: {
                  show: true,
                },
                labelLine: {
                  show: false,
                },

                data: [
                  { value: 50, name: "原因1", itemStyle: { color: "#722ED1" } },
                  { value: 30, name: "原因2", itemStyle: { color: "#14C9C9" } },
                  { value: 20, name: "原因3", itemStyle: { color: "#F7BA1E" } },
                  { value: 18, name: "原因4", itemStyle: { color: "#3491FA" } },
                ],
              },
            ],
          },
        },
        {
          ChartsTitle: "负载率",
          ChartsType: "ring",
          ChartOpts: {
            color: ["#14C9C9", "#477FFF"],
            tooltip: {
              trigger: "item",
            },
            legend: {
              show: false,
              icon: "circle",
              orient: "vertical",
              //   bottom: "bottom",
              left: "left",
              align: "auto",
              textStyle: {
                fontSize: 14,
                lineHeight: 14,
                rich: {
                  a: {
                    verticalAlign: "middle",
                  },
                },
              },
              padding: [
                110, // 上
                0, // 右
                0, // 下
                70, // 左
              ],
            },
          },
          ChartData: {
            series: [
              {
                name: "设备负载",
                type: "pie",
                radius: ["75%", "90%"],

                avoidLabelOverlap: false,
                // label: {
                //   show: false,
                //   position: "center",
                // },
                label: {
                  // normal: {
                  show: true,
                  position: "center",

                  color: "#4c4a4a",
                  formatter: `{active|${"50"}%}`,
                  rich: {
                    total: {
                      fontSize: 14,
                      fontFamily: "微软雅黑",
                      color: "#73767A",
                      lineHeight: 30,
                    },
                    active: {
                      fontFamily: "微软雅黑",
                      fontSize: 27,
                      // color: "#409EFF",
                      lineHeight: 60,
                    },
                  },

                  // },
                },

                emphasis: {
                  show: true,
                },
                labelLine: {
                  show: false,
                },

                data: [
                  { value: 5, name: "实际负载" },
                  { value: 5, name: "理论负载" },
                ],
              },
            ],
          },
        },
      ],
    };
  },
  created() {
    let Data = JSON.parse(localStorage.getItem("ChartsList"));
    if (Data) {
      this.activeChart = Data;
    } else {
      this.activeChart = this.activeChartCopy;
    }
    // this.GeMachineAll();
    this.initGroup();
  },
  methods: {
    async getAllEcharts() {
      this.planAchievementRate = [];
      for (let item of this.planFinishType) {
        this.getEchartsPlanFinishRatio(item);
      }

      this.centMiddleTopData = [];
      for (let item of this.oeeType) {
        this.getEchartsWorkpieceRatio(item);
      }

      this.productionOutput = [];
      for (let item of this.productionState) {
        this.getEchartsYield(item);
      }

      this.getDataCenter();
    },
    async getDataCenter() {
      const dateMap = new Map([
        ["DAY", "日"],
        ["WEEK", "周"],
        ["MONTH", "月"],
        ["YEAR", "年"],
      ]);
      const res = await mesMethods.getDataCenter(
        this.dateType,
        this.machineData.id,
        dateMap.get(this.dateType)
      );
      const resData = res.data.content;
      if (res.success) {
        //         {
        //     "不良数量": null,
        //     "不良率": null,
        //     "损耗原因占比": null,
        //     "负载率": null,
        //     "保养准时占比": 0
        // }
        if (this.activeChart.length) {
          for (let item of this.activeChartCopy) {
            if (item.ChartsTitle == "用时占比" && resData.保养准时占比) {
              item.ChartData.series[0].data = resData.保养准时占比;
            }
            if (item.ChartsTitle == "损耗原因占比" && resData.损耗原因占比) {
              item.ChartData.series[0].data = resData.损耗原因占比;
            }
            if (item.ChartsTitle == "负载率" && resData.负载率) {
              item.ChartData.series[0].data = resData.负载率;
            }
          }
        } else {
          for (let item of this.activeChartCopy) {
            if (item.ChartsTitle == "用时占比" && resData.保养准时占比) {
              item.ChartData.series[0].data = resData.保养准时占比;
            }
            if (item.ChartsTitle == "损耗原因占比" && resData.损耗原因占比) {
              item.ChartData.series[0].data = resData.损耗原因占比;
            }
            if (item.ChartsTitle == "负载率" && resData.负载率) {
              item.ChartData.series[0].data = resData.负载率;
            }
          }
        }
      }
    },
    async getEchartsYield(yieldType) {
      const res = await mesMethods.getEchartsYield(
        this.dateType,
        this.machineData.id,
        yieldType
      );
      this.productionOutput.push({
        type: yieldType,
        data: res.data.content,
      });
    },

    // 计划达成率
    async getEchartsPlanFinishRatio(planFinishType) {
      const res = await mesMethods.getEchartsPlanFinishRatio(
        this.dateType,
        this.machineData.id,
        planFinishType.value,
        "PRINT"
      );
      this.planAchievementRate.push({
        label: planFinishType.label,
        data: res.data.content,
      });
    },

    // 效率指数
    async getEchartsWorkpieceRatio(oeeType) {
      const res = await mesMethods.getEchartsWorkpieceRatio(
        this.dateType,
        this.machineData.id,
        oeeType
      );
      this.centMiddleTopData.push({
        oeeType,
        data: res.data.content,
      });
    },

    HandDialog() {
      this.layerId = this.$layer.iframe({
        content: {
          content: DataDialog,
          parent: this,
          data: {
            layerId: this.layerId,
            ActiveCharts: this.activeChart,
            queryQuery: {
              dateType: this.dateType,
              machineDataId: this.machineData.id,
              dateType: this.dateType,
            },
          },
        },
        area: ["1100px", "650px"],
        title: "图表选择",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(1100, 650),
        offset: "auto",
        resize: false,
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
        end: () => {
          let Data = JSON.parse(localStorage.getItem("ChartsList"));
          if (Data) {
            this.activeChart = Data;
          } else {
            this.activeChart = this.activeChartCopy;
          }
          window.location.reload();
        },
      });
    },

    // 根据权限过滤工艺类型,获取默认选中设备
    initGroup() {
      this.groupTypeList = buttonDataPermission(
        this.groupTypeList,
        "permissions"
      );
      if (this.groupTypeList.length) {
        const activeGroup = localStorage.getItem(`checkGroup`);
        const row = this.groupTypeList.find(
          (item) => item.value == activeGroup
        );
        if (activeGroup && row) {
          this.groupType = row.value;
          this.getMachineList();
        } else {
          this.groupType = this.groupTypeList[0].value;
          this.getMachineList();
        }
      }
    },
    // 根据工艺类型获取设备
    async getMachineList() {
      const res = await HomeApi.getGroupMachine(this.groupType);
      if (res.success) {
        this.machineList = res.data.content;
        if (this.machineList.length) {
          const defaultMach = localStorage.getItem(`checkMachId`);
          const row = this.machineList.find((item) => item.id == defaultMach);
          if (row) {
            this.machineData = row;
          } else if (res.data.content.length) {
            this.machineData = res.data.content[0];
          }
        }
      }
      await this.getAllEcharts();
    },
  },
};
</script>

<style lang="scss" scoped>
.Data {
  width: 100%;
  height: 100%;
  padding: 0.15rem 0.22rem;
  display: flex;
  flex-direction: column;
  gap: 0.15rem 0;
  header {
    width: 100%;
    height: 0.7rem;
    flex-shrink: 0;
    padding: 0 0.2rem;
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    .header_left {
      font-weight: bold;
      font-size: 0.3rem;
      color: #1d2129;
      white-space: nowrap;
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
  main {
    width: 100%;
    flex-grow: 1;
    display: flex;
    // background-color: skyblue;
    justify-content: space-between;

    .DataCont_Bom_L {
      width: 3.95rem;
      height: 100%;

      .CentLIndex {
        width: 100%;
        height: 100%;
        background: #fff;
        display: flex;
        flex-direction: column;

        .TopImg {
          width: 3.95rem;
          height: 1.86rem;
          padding: 0.2rem;
        }

        .Title {
          font-size: 0.22rem;
          font-weight: bold;
          color: #1d2129;
          margin-left: 0.15rem;
        }

        .CentCharts {
          width: 100%;
          height: 50%;
        }

        .CentBom {
          width: 100%;
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 0.21rem;
          box-sizing: border-box;

          .CentBom_Perss {
            flex: 1;
            margin: 0 0.1rem;
            height: 0.16rem;
            background: #ebeef4;
            border-radius: 0.2rem;
            position: relative;
            overflow: hidden;

            .CentBom_Perss_Active {
              position: absolute;
              height: 0.16rem;
              background: #43c814;
              border-radius: 0.2rem;
            }
          }

          .CentBom_title {
            font-size: 0.22rem;
            color: #1d2129;
          }
        }
      }
    }

    .DataCont_Bom_C {
      width: 8.07rem;
      display: flex;
      flex-direction: column;
      justify-content: space-between;

      .C_Top {
        width: 100%;
        height: 69%;
        background: #fff;
      }

      .C_Bom {
        width: 100%;
        height: 29%;
        display: flex;
        justify-content: space-between;

        .C_BomItem {
          width: 2.56rem;
          height: 100%;
          background: #fff;
          overflow: hidden;
        }
      }
    }

    .DataCont_Bom_R {
      width: 6.35rem;
      display: flex;
      flex-direction: column;
      justify-content: space-between;

      > div {
        width: 100%;
        height: 49%;
        background: #fff;
      }
    }

    .TopIndex {
      width: 100%;
      height: 100%;
      padding: 0.2rem;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      .subtitle {
        display: flex;
        align-items: baseline;
        font-size: 0.32rem;
        color: #1d2129;

        .DW {
          font-size: 12px;
          color: #86909c;
        }
      }

      .Title {
        font-size: 0.22rem;
        font-weight: bold;
        color: #1d2129;
        line-height: 1;
        margin-bottom: 0.19rem;
      }

      /* 请根据实际需求修改父元素尺寸，组件自动识别宽高 */
      .charts-box {
        width: 100%;
        flex: 1;

        .QiuCharts {
          width: 100%;
          height: 100%;
        }

        .charts-box_TL {
          width: 100%;
          display: flex;
          justify-content: space-between;

          .XL {
            margin-left: 0.2rem;
            font-size: 0.18rem;
            color: #86909c;
          }

          .ChartsItem {
            display: flex;
            align-items: center;
            font-size: 0.18rem;
            color: #1d2129;

            .Item_dot {
              width: 0.12rem;
              height: 0.12rem;
              border-radius: 50%;
              margin-left: 0.16rem;
              margin-right: 0.04rem;
            }
          }
        }
      }
    }
  }
}
</style>
