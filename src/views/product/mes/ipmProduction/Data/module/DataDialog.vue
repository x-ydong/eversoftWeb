<template>
  <div class="DataIndex">
    <div class="C_Bom">
      <div class="C_BomItem" v-for="(item, index) in Charts" :key="index">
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
          <el-switch
            class="BomItem_Switch"
            v-model="item.active"
            @change="(e) => asyncChange(e, item, index)"
          >
          </el-switch>
        </div>
      </div>
    </div>
    <div class="buttonList">
      <el-button type="primary" @click="Save">确定</el-button>
      <el-button @click="close">取消</el-button>
    </div>
  </div>
</template>

<script>
import BomItemOne from "./BomItemOne.vue";
import mesMethods from "@/api/production/mes-print";

export default {
  components: {
    BomItemOne,
  },
  props: {
    ActiveCharts: {
      type: Array,
      default: () => [],
    },
    // 本弹窗的id
    layerid: {
      type: String,
      default: "",
    },
    queryQuery: {
      type: Object,
    },
  },
  data() {
    return {
      NewActive: [],
      Charts: [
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
          active: false,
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
        {
          active: false,
          ChartsTitle: "保养准时占比",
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
                name: "保养准时占比",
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
                  { value: 5, name: "准时" },
                  { value: 5, name: "不准时" },
                ],
              },
            ],
          },
        },
        {
          active: false,
          ChartsTitle: "不良数量/不良率",
          SubTitle: "5276",
          Percentage: "5",
          ChartsType: "ring",
          ChartOpts: {
            title: {
              show: false,
            },
            tooltip: {
              trigger: "axis",
              //   axisPointer: {
              //     type: "cross",
              //     label: {
              //       backgroundColor: "#6a7985",
              //     },
              //   },
            },
            legend: {
              show: false,
            },

            grid: {
              right: "0%",
              top: "0%",
              left: "0%",
              bottom: "10%",
              containLabel: false,
            },

            xAxis: [
              {
                type: "category",
                data: ["", "", "", "", "", ""],
                show: false,
                boundaryGap: false,
              },
            ],
            yAxis: [
              {
                type: "value",
                show: false,
              },
            ],
          },
          ChartData: {
            series: [
              {
                name: "不良数量",
                type: "line",
                smooth: true,
                symbol: "none",
                lineStyle: {
                  color: "#477FFF",
                },
                areaStyle: {
                  color: {
                    type: "linear",
                    x: 0,
                    y: 0,
                    x2: 0,
                    y2: 1,
                    colorStops: [
                      {
                        offset: 0,
                        color: "rgba(22, 93, 255, 0)", //"#5488ff", // 0% 处的颜色
                      },
                      {
                        offset: 1,
                        color: "rgba(22, 93, 255, 0.20)", //"#dae5ff", // 100% 处的颜色
                      },
                    ],
                  },
                },
                data: [70, 50, 85, 130, 64, 88],
              },
              {
                name: "不良率",
                type: "line",
                lineStyle: {
                  type: "dashed",
                  color: "#8eb8ff",
                },
                smooth: true,
                symbol: "none",
                data: [80, 76, 35, 49, 68, 92],
              },
            ],
          },
        },
      ],
    };
  },
  watch: {
    ActiveCharts: {
      handler(val) {
        this.Charts.forEach((item, index) => {
          val.forEach((i, inx) => {
            if (item.ChartsTitle === i.ChartsTitle) {
              item.active = true;
              this.NewActive.push(item);
            }
          });
        });
        this.DataSort();
      },
      deep: true,
      immediate: true,
    },
  },
  created() {
    this.getDataCenter();
  },
  methods: {
    async getDataCenter() {
      const dateMap = new Map([
        ["DAY", "日"],
        ["WEEK", "周"],
        ["MONTH", "月"],
        ["YEAR", "年"],
      ]);
      const res = await mesMethods.getDataCenter(
        queryQuery.dateType,
        queryQuery.machineDataId,
        dateMap.get(queryQuery.dateType)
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

        for (let item of this.Charts) {
          if (item.ChartsTitle == "用时占比" && resData.保养准时占比) {
            item.ChartData.series[0].data = resData.保养准时占比;
          }
          if (item.ChartsTitle == "损耗原因占比" && resData.损耗原因占比) {
            item.ChartData.series[0].data = resData.损耗原因占比;
          }
          if (item.ChartsTitle == "负载率" && resData.负载率) {
            item.ChartData.series[0].data = resData.负载率;
          }
          if (item.ChartsTitle == "不良数量/不良率" && resData.不良数量) {
            item.ChartData.series[0].data = resData.不良数量;
          }
          if (item.ChartsTitle == "保养准时占比" && resData.保养准时占比) {
            item.ChartData.series[0].data = resData.保养准时占比;
          }
        }
      }
    },

    close() {
      this.$layer.close(this.layerid);
    },
    /**
     * 保存
     * */
    Save() {
      if (this.NewActive.length < 3) {
        this.$message.warning("请选中三个图表!");

        return;
      }

      localStorage.setItem("ChartsList", JSON.stringify(this.NewActive));

      this.$layer.close(this.layerid);
    },
    /**
     * 选择
     * */
    asyncChange(e, item) {
      if (this.NewActive.length >= 3 && e) {
        this.$message.warning("只能选中三个图表!");

        this.$set(item, "active", !e);
        return;
      } else if (!e) {
        this.NewActive.forEach((i, inx) => {
          if (i.ChartsTitle === item.ChartsTitle) {
            this.NewActive.splice(inx, 1);
          }
        });
      } else if (this.NewActive.length < 4 && e) {
        this.NewActive.push(item);
      }

      this.$set(item, "active", e);
    },
    /**
     * 数据进行排序
     */
    DataSort() {
      this.Charts.sort((a, b) => {
        if (a.active === b.active) {
          return -1;
        } else {
          return 1;
        }
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.DataIndex {
  width: 100%;
  height: 100%;
  background: #f3f3f3;
  //   padding: 0.2rem;
}
.C_Bom {
  width: 100%;
  height: calc(100% - 0.8rem);
  padding: 0.2rem;
  padding-right: 0;
  box-sizing: border-box;
  overflow: auto;

  //   justify-content: space-between;

  .C_BomItem {
    width: 2.56rem;
    height: 1.78rem;
    display: inline-block;
    background: #fff;
    box-sizing: border-box;
    overflow: hidden;

    margin-right: 0.11rem;
    margin-bottom: 0.05rem;
  }
  .TopIndex {
    width: 100%;
    height: 100%;
    padding: 0.2rem;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    position: relative;
    .BomItem_Switch {
      position: absolute;
      top: 0.2rem;
      right: 0.1rem;
      width: 0.6rem !important;
      height: 0.3rem !important;
      border-width: 0.01rem;
      border-radius: 1rem;
    }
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
.buttonList {
  width: 100%;
  height: 0.8rem;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
