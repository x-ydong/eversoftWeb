<template>
  <div class="box">
    <div style="display: flex; line-height: 2">
      <div style="width: 5%; margin-left: 10px"></div>
      <div style="margin-left: 10px; flex: 1; display: flex">
        <div
          style="
            width: 10%;
            display: flex;
            justify-content: center;
            color: #fff;
          "
        >
          工艺类别/工艺名称
        </div>
        <div
          style="
            width: 30%;
            display: flex;
            justify-content: center;
            color: #fff;
          "
        >
          质检工序合格率
        </div>
        <div
          style="
            width: 30%;
            display: flex;
            justify-content: center;
            color: #fff;
          "
        >
          质检项目合格占比
        </div>
        <div
          style="
            width: 30%;
            display: flex;
            justify-content: center;
            color: #fff;
          "
        >
          质检项目合格率
        </div>
      </div>
    </div>
    <div
      style="display: flex; margin: 0 10px 10px 10px"
      v-for="(item, index) in list"
      :key="index"
    >
      <el-card
        style="
          width: 5%;
          display: flex;
          align-items: center;
          justify-content: center;
          border-left: 5px solid #00c6ff;
        "
      >
        <div style="color: #17b1ba">{{ item.groupName }}</div>
      </el-card>
      <el-card style="margin-left: 10px; flex: 1" class="main">
        <div
          v-for="(obj, ind) in item.processVo"
          :key="ind"
          :style="{
            display: 'flex',
            borderBottom:
              ind != item.processVo.length - 1 ? '1px solid #398c90' : 'none',
          }"
        >
          <div
            style="
              border-right: 1px solid #e6ebf5;
              border-bottom: 1px solid #e6ebf5;
              border-radius: 5px;
              margin: 5px;
              width: 10%;
              display: flex;
              align-items: center;
              justify-content: center;
            "
          >
            <div style="color: #fff">
              {{ obj.processName }}
            </div>
          </div>
          <div
            style="flex: 1; width: 30%; display: flex; justify-content: center"
          >
            <div
              :id="'echarts1' + obj.chartsId"
              style="width: 450px; height: 200px"
            ></div>
          </div>
          <div
            style="flex: 1; width: 30%; display: flex; justify-content: center"
          >
            <div
              :id="'echarts2' + obj.chartsId"
              style="width: 450px; height: 200px"
            ></div>
          </div>
          <div
            style="flex: 1; width: 30%; display: flex; justify-content: center"
          >
            <div
              :id="'echarts3' + obj.chartsId"
              style="width: 530px; height: 200px"
            ></div>
          </div>
        </div>
      </el-card>
    </div>
    <div class="footer" v-if="isShow">
      <div class="footer-content">
        <div style="display: flex; align-items: center">
          <span style="font-size: 12px">请选择工艺</span>
          <div class="process_box">
            <el-tag
              v-for="(item, index) in lineProcessList"
              :key="index"
              class="ml-10"
              closable
              @close="handleClose(item)"
              >{{ item.processName }}</el-tag
            >
            <el-button
              size="mini"
              type="primary"
              class="ml-10"
              @click="selectMouldingProcess"
              >选择</el-button
            >
          </div>
        </div>
        <!-- <el-input v-model="process" type="textarea" @focus="selectMouldingProcess">
        </el-input> -->
      </div>
    </div>
    <!-- 工艺选择弹窗 -->
    <processSelector
      v-if="processVisable"
      ref="prcstr"
      :mach-process-list="exisitProcess"
    />
  </div>
</template>

<script>
import * as echarts from "echarts";
import processSelector from "@/components/processSelector";
import { InspectionQuery } from "@/api/shopQualityInspection";
export default {
  components: {
    processSelector,
  },
  data() {
    return {
      isShow: true,
      list: [],
      process: "",
      months: [
        "1月",
        "2月",
        "3月",
        "4月",
        "5月",
        "6月",
        "7月",
        "8月",
        "9月",
        "10月",
        "11月",
        "12月",
      ],
      chartsId: 0,
      exisitProcess: [],
      processVisable: false,
      lineProcessList: [],
    };
  },
  created() {},
  mounted() {
    if (localStorage.getItem("lineProcessList")) {
      this.lineProcessList = JSON.parse(
        localStorage.getItem("lineProcessList")
      );
      this.init();
    }
  },
  methods: {
    init() {
      let processId = this.lineProcessList.map((item) => {
        return item.processId;
      });
      console.log(processId);
      InspectionQuery(processId).then((res) => {
        if (res.success) {
          this.list = res.data.content;
          // console.log(res.data.content[0].processVo[0].vo,'图表数据')
          // console.log(this.formatEcharts1(res.data.content[0].processVo[0].vo),'最终数据')
          this.list.forEach((tt) => {
            switch (tt.groupType) {
              case "PREPRESS":
                tt.groupName = "印前";
                break;
              case "CUTTING":
                tt.groupName = "切纸";
                break;
              case "PRINT":
                tt.groupName = "印刷";
                break;
              case "POSTPRINT":
                tt.groupName = "印后";
                break;
              case "FORMING":
                tt.groupName = "成型";
                break;
            }
            tt.processVo.forEach((item) => {
              item.chartsId = this.chartsId;
              this.chartsId++;
            });
          });
          this.$nextTick(() => {
            this.list.forEach((tt) => {
              tt.processVo.forEach((item) => {
                this.initEcharts1(this.formatEcharts1(item.vo), item.chartsId);
                this.initEcharts2(item.projectVos, item.chartsId);
                this.initEcharts3(item.projectDetailsVos, item.chartsId);
              });
            });
          });
        }
      });
    },
    // 关闭成型工艺标签
    handleClose(tag) {
      this.lineProcessList = this.lineProcessList.filter((item) => {
        return item.processId !== tag.processId;
      });
      localStorage.setItem(
        "lineProcessList",
        JSON.stringify(this.lineProcessList)
      );
      this.init();
    },
    // 返回的工艺
    finishProcessSelect(list) {
      this.lineProcessList = [...list];
      this.processVisable = false;
      this.process = this.lineProcessList
        .map((item) => {
          return item.processName;
        })
        .join(",");
      localStorage.setItem(
        "lineProcessList",
        JSON.stringify(this.lineProcessList)
      );
      this.init();
    },
    // 选择成型工艺
    selectMouldingProcess() {
      this.exisitProcess = this.lineProcessList;
      this.processVisable = true;
      this.$nextTick(() => {
        this.$refs.prcstr.openProcessDialog();
        this.$refs.prcstr.getProcessTypeTree();
      });
    },
    formatEcharts1(arr) {
      // let months = arr.map((item) => {
      //   return item.month;
      // });
      // let addMonths = this.months.filter((item) => {
      //   let m;
      //   months.forEach((it) => {
      //     if (it != item) m = item;
      //   });
      //   return m;
      // });
      // addMonths = addMonths.map((item) => {
      //   return {
      //     month: item,
      //     passNumber: 0,
      //     passRate: 0,
      //   };
      // });
      // return arr.concat(addMonths);
      return this.months.map((item) => {
        let m;
        arr.forEach((it) => {
          if (it.month == item) {
            m = it;
          } else {
            m = {
              month: item,
              passNumber: 0,
              passRate: 0,
              number: 0,
            };
          }
        });
        return m;
      });
    },
    initEcharts1(echartsData, id) {
      let dom = document.getElementById("echarts1" + id);
      let myChart = echarts.init(dom, "shine");
      let option = null;
      option = {
        tooltip: {
          trigger: "axis",
          axisPointer: {
            type: "cross",
            crossStyle: {
              color: "#999",
            },
          },
        },
        toolbox: {
          //   feature: {
          //     dataView: { show: true, readOnly: false },
          //     magicType: { show: true, type: ["line", "bar"] },
          //     restore: { show: true },
          //     saveAsImage: { show: true },
          //   },
        },
        legend: {
          data: ["合格数量", "合格率", "受检数量"],
          textStyle: {
            color: "#999",
          },
          bottom: "10px",
        },
        xAxis: [
          {
            type: "category",
            data: this.months,
            axisPointer: {
              type: "shadow",
            },
            axisLabel: {
              textStyle: {
                color: "#fff",
              },
              interval: 0,
            },
            axisTick: {
              show: false,
            },
            axisLine: {
              show: false,
            },
          },
        ],
        yAxis: [
          {
            type: "value",
            min: 0,
            // max: 250,
            // interval: 50,
            axisLabel: {
              formatter: "{value} ",
              textStyle: {
                color: "#999",
              },
            },
            axisLine: {
              show: false,
            },
            splitLine: {
              show: true,
              lineStyle: {
                type: "solid",
                color: "#777",
              },
            },
          },
          {
            type: "value",
            min: 0,
            max: 100,
            interval: 20,
            axisLabel: {
              formatter: "{value} ",
              textStyle: {
                color: "#999",
              },
            },
            axisLine: {
              show: false,
            },
            splitLine: {
              show: true,
              lineStyle: {
                type: "solid",
                color: "#777",
              },
            },
          },
        ],
        series: [
          {
            name: "合格数量",
            type: "bar",
            itemStyle: {
              normal: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: "#83bff6" },
                  { offset: 0.5, color: "#188df0" },
                  { offset: 1, color: "#188df0" },
                ]),
              },
              emphasis: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: "#2378f7" },
                  { offset: 0.7, color: "#2378f7" },
                  { offset: 1, color: "#83bff6" },
                ]),
              },
            },
            // data: echartsData,
            data: echartsData.map((item) => {
              return item.passNumber;
            }),
          },
          {
            name: "受检数量",
            type: "bar",
            itemStyle: {
              normal: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: "#aabff6" },
                  { offset: 0.5, color: "#aa8df0" },
                  { offset: 1, color: "#aa8df0" },
                ]),
              },
              emphasis: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: "#2378f7" },
                  { offset: 0.7, color: "#2378f7" },
                  { offset: 1, color: "#83bff6" },
                ]),
              },
            },
            // data: echartsData,
            data: echartsData.map((item) => {
              return item.number;
            }),
          },
          {
            name: "合格率",
            type: "line",
            yAxisIndex: 1,
            itemStyle: {
              normal: { color: "rgba(255,218,100,1)" },
            },
            // data:echartsData[1].value.map(item=>{return item.value}),
            data: echartsData.map((item) => {
              return item.passRate * 100;
            }),
          },
        ],
      };
      if (option && typeof option === "object") {
        myChart.setOption(option, true);
      }
    },
    initEcharts2(echartsData, id) {
      let dom = document.getElementById("echarts2" + id);
      let myChart = echarts.init(dom, "shine");
      let option = null;
      option = {
        tooltip: {
          trigger: "item",
          confine: true,
          extraCssText:
            "white-space: normal; word-break: break-all;z-index:100000;",
          formatter: function (val) {
            return val.percent + "%";
          },
        },
        color: ["#2EC7C9", "#B6A2DE", "#5AB1EF", "#FFB980", "#D87A80"],
        series: [
          {
            type: "pie",
            radius: [40, 60],
            center: ["50%", "50%"],
            label: {
              position: "outer",
              alignTo: "none",
              bleedMargin: 5,
            },
            left: 0,
            right: 0,
            top: 0,
            bottom: 0,
            data: echartsData.map((item) => {
              return { name: item.project, value: item.passRate };
            }),
            // data: [
            //   { name: "质检项目1", value: 5.6 },
            //   { name: "质检项目2", value: 1 },
            //   { name: "质检项目3", value: 0.8 },
            //   { name: "质检项目4", value: 0.5 },
            //   { name: "质检项目5", value: 0.5 },
            // ],
          },
        ],
      };
      if (option && typeof option === "object") {
        myChart.setOption(option, true);
      }
    },
    initEcharts3(echartsData, id) {
      let dom = document.getElementById("echarts3" + id);
      let myChart = echarts.init(dom, "shine");
      let option = null;
      option = {
        color: ["#e05049", "#f3d35c", "#69b573", "#489da1", "#a752bf"],
        tooltip: {
          trigger: "axis",
          formatter: function (val) {
            return val[0].name+'<br/>'+val
              .map((item) => {
                return item.marker+item.seriesName + "：" + item.value + "%";
              })
              .join("<br/>");
          },
        },
        grid: {
          left: "15%",
        },
        legend: {
          //   data: echartsData.map((item) => {
          //     return item.type;
          //   }),
          data: echartsData.map((item) => {
            return item.project;
          }),
          // data: [
          //   "质检项目1",
          //   "质检项目2",
          //   "质检项目3",
          //   "质检项目4",
          //   "质检项目5",
          // ],
          textStyle: {
            color: "#fff",
          },
          bottom: "10px",
        },
        // toolbox: {
        //   feature: {
        //     saveAsImage: {},
        //   },
        // },
        xAxis: {
          type: "category",
          boundaryGap: false,
          data: [
            "1月",
            "2月",
            "3月",
            "4月",
            "5月",
            "6月",
            "7月",
            "8月",
            "9月",
            "10月",
            "11月",
            "12月",
          ],
          axisLabel: {
            color: "#fff",
          },
          axisLine: {
            show: true,
            lineStyle: {
              color: "#999",
            },
          },
        },
        yAxis: {
          type: "value",
          axisLabel: {
            color: "#999",
            // formatter: function (val) {
            //   return val + "%";
            // },
          },
          axisLine: {
            show: false,
          },
          splitLine: {
            show: true,
            lineStyle: {
              type: "solid",
              color: "#777",
            },
          },
          min: 0,
          max: 100,
        },
        // series: echartsData.map((item) => {
        //   return {
        //     name: item.type,
        //     type: "line",
        //     data: item.value,
        //   };
        // }),
        series: echartsData.map((item) => {
          return {
            name: item.project,
            type: "line",
            data: item.passRate.map((it) => {
              return (it * 100).toFixed(2);
            }),
          };
        }),
        // series: [
        //   {
        //     name: "质检项目1",
        //     type: "line",
        //     //                stack: '总量',
        //     data: [28, 33, 24, 21, 18, 17, 21, 24, 21, 18, 17, 21],
        //   },
        //   {
        //     name: "质检项目2",
        //     type: "line",
        //     //                stack: '总量',
        //     data: [40, 47, 41, 44, 40, 45, 54, 41, 44, 40, 45, 54],
        //   },
        //   {
        //     name: "质检项目3",
        //     type: "line",
        //     //                stack: '总量',
        //     data: [78, 75, 77, 78, 88, 79, 80, 77, 78, 88, 79, 80],
        //   },
        //   {
        //     name: "质检项目4",
        //     type: "line",
        //     //                stack: '总量',
        //     data: [68, 67, 64, 64, 65, 67, 69, 64, 64, 65, 67, 69],
        //   },
        //   {
        //     name: "质检项目5",
        //     type: "line",
        //     //                stack: '总量',
        //     data: [86, 82, 91, 93, 92, 90, 100, 91, 93, 92, 90, 100],
        //   },
        // ],
      };
      if (option && typeof option === "object") {
        myChart.setOption(option, true);
      }
    },
  },
};
</script>

<style  scoped>
/deep/.main .el-card__body {
  padding: 0;
}
.process_box {
  min-width: 481px;
  border: 1px solid #398c90;
  padding: 5px;
  border-radius: 3px;
  margin-left: 10px;
  /* display: inline-block; */
  /* flex: 1; */
}

.tabs_content {
  padding: 0 10px;
}
.box {
  min-height: calc(100vh - 100px);
  /* padding: 8px 24px; */
  background: -webkit-gradient(
    linear,
    0 0,
    0 bottom,
    from(#0d1f35),
    to(#154a69)
  );
  width: 100%;
  padding-bottom: 100px;
}
.el-card {
  background: transparent;
  border: 1px solid #398c90;
}
.footer {
  height: var(--footer-height);
}
.footer-content {
  position: fixed;
  bottom: 33px;
  width: 100%;
  line-height: var(--footer-height);
  background: #0d2138;
  color: #b5b3b3;
  padding: 2px 0 2px 30px;
}
/deep/:root {
  --footer-height: 50px;
}
/deep/.el-input--small .el-input__inner {
  height: 32px;
  line-height: 32px;
  border: 1px solid #398c90 !important;
  background: transparent !important;
  border-radius: 0 !important;
}
</style>