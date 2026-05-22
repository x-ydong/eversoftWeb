<template>
  <div
    class="main"
    v-loading.fullscreen.lock="fullscreenLoading"
    element-loading-text="拼命加载中"
  >
    <div class="banner">
      <TopTitleVue room="交期管理大屏" />
      <div class="centent">
        <!-- 左右边图表 -->
        <div class="Centent_C" style="width: 6.2rem">
          <div class="item">
            <div class="item_title">
              <span>已逾期未完成任务</span>
            </div>
            <div class="item_Charts">
              <MiddleList :TaskList="taskInfos" />
            </div>
          </div>
        </div>
        <!-- 中间内容 -->
        <div class="Centent_C" style="width: 6.2rem">
          <div class="item">
            <div class="item_title">
              <span>交期预警任务</span>
            </div>
            <div class="item_Charts">
              <MiddleList :TaskList="taskInfos" />
            </div>
          </div>
        </div>
        <!-- 左右边图表 -->
        <div class="Centent_C" style="width: 6.2rem">
          <div class="item">
            <div class="item_title">
              <span>今日应交任务</span>
            </div>
            <div class="item_Charts">
              <MiddleList :TaskList="taskInfos" />
            </div>
          </div>
        </div>
      </div>
      <!-- 尾部图标 -->
      <div class="Footer"></div>
    </div>
  </div>
</template>

<script>
import TopTitleVue from "../components/topTitle";

import MiddleList from "./module/MiddleList.vue";

// import * as KanBanApi from "@/api/KanBanSystem/index.js";
import Cookies from "js-cookie";
import axios from "axios";

import "@/utils/rem";

export default {
  components: {
    TopTitleVue,
    MiddleList,
  },
  data() {
    return {
      taskProgress: {},
      startOverviews: [{ dayRunHour: 0 }],
      machineOverviews: [],
      taskInfos: [],
      Times: window.KANBANTIME,
      Time: null,
      waitProdNum: 0,
      fullscreenLoading: false,
      oeeDataAnalysis: [],
      TimeLogin: window.KANBAN_LoginTIME,
      TimeLogin2: null,
      Time3: null,
      NetworkShow: true,
      LoadPageTime: window.KANBAN_LoadPageTIME,
      baseURL:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
    };
  },
  created() {
    this.getData();
    // clearInterval(this.Time);
    // this.Time = setInterval(() => {
    //   axios({
    //     url: `${this.baseURL}api/open/getSystemNowTimeStamp`,
    //     headers: {
    //       tenant: Cookies.get("tenant")
    //         ? Cookies.get("tenant")
    //         : window.Tenantname,
    //     },
    //     method: "get",
    //   }).then((res) => {
    //     this.getData();
    //   });
    // }, this.Times);
    // this.TimeLogin2 = setInterval(() => {
    //   axios({
    //     url: `${this.baseURL}api/open/getSystemNowTimeStamp`,
    //     headers: {
    //       tenant: Cookies.get("tenant")
    //         ? Cookies.get("tenant")
    //         : window.Tenantname,
    //     },
    //     method: "get",
    //   }).then((res) => {
    //     this.Login();
    //   });
    // }, this.TimeLogin);
    // this.Time3 = setInterval(() => {
    //   this.getTime("全局刷新");
    // }, this.LoadPageTime);
  },
  destroyed() {
    clearInterval(this.Time);
    clearInterval(this.TimeLogin2);
    clearInterval(this.Time3);
  },
  mounted() {},
  methods: {
    getTime() {
      axios({
        url: `${this.baseURL}api/open/getSystemNowTimeStamp`,
        headers: {
          tenant: Cookies.get("tenant")
            ? Cookies.get("tenant")
            : window.Tenantname,
        },
        method: "get",
      })
        .then((res) => {
          if (text == "全局刷新") {
            window.location.reload();
          }
          this.NetworkShow = true;
        })
        .catch(() => {
          this.NetworkShow = false;
        });
    },
    /**
     * 登录
     */
    async Login() {
      const tenant = localStorage.getItem("tenantCopy");
      const UserNameCopy = localStorage.getItem("usernameCopy");
      const PassWordCopy = localStorage.getItem("passwordCopy");

      let user = {
        tenant,
        username: UserNameCopy,
        password: PassWordCopy,
      };

      this.$store
        .dispatch("KanBan_Login", user)
        .then((res) => {})
        .catch((err) => {
          console.log(err, "登陆失败");
        });
    },
    /**
     * 获取table数据
     */
    getData(page) {
      let res = {
        data: {
          content: {},
        },
      };
      res.data.content = {
        taskInfos: [
          {
            taskId: "1863414686552621057",
            taskNo: "TK241202004",
            taskName: "芝香陈酿500ml*6内盒",
            staple: "张XX",
            workCode: "HR240001842",
            machineId: "1863408560524165122",
            machineName: "卷曲进料式胶装机",
            boxCode: null,
            machineState: "关机",
            prodName: "芝香陈酿500ml*6内盒",
            partName: "面纸",
            processName: "模切",
            prodState: "NOT_READY",
            prodStateDesc: "未准备",
            taskNum: 3000,
            prodNum: 0,
            nonProdNum: 3000,
            realTimeProdNum: 0,
            finishRate: 0,
            planStart: "2024-12-05 00:00:00",
            planEnd: "2024-12-05 02:00:00",
            planEndDesc: "24/12/05 02:00:00",
            planUseTime: "02时00分00秒",
            deliveryDate: "2024-12-14 00:00:00",
          },
          {
            taskId: "1863415076903911425",
            taskNo: "TK241202005",
            taskName: "芝香陈酿500ml*6内盒",
            staple: null,
            workCode: "HR240001842",
            machineId: "1863408808080375810",
            machineName: "烫金机",
            boxCode: null,
            machineState: "关机",
            prodName: "芝香陈酿500ml*6内盒",
            partName: "面纸",
            processName: "烫金",
            prodState: "STARTED",
            prodStateDesc: "已开工",
            taskNum: 3000,
            prodNum: 212,
            nonProdNum: 2788,
            realTimeProdNum: 0,
            finishRate: 7.07,
            planStart: "2024-12-05 03:00:00",
            planEnd: "2024-12-05 04:00:00",
            planEndDesc: "24/12/05 04:00:00",
            planUseTime: "01时00分00秒",
            deliveryDate: "2024-12-14 00:00:00",
          },
          {
            taskId: "1863418954806394882",
            taskNo: "TK241202008",
            taskName: "芝香陈酿500ml*6内盒",
            staple: null,
            workCode: "HR240001842",
            machineId: "1863408560524165122",
            machineName: "模切机",
            boxCode: null,
            machineState: "关机",
            prodName: "芝香陈酿500ml*6内盒",
            partName: "下垫版",
            processName: "模切",
            prodState: "NOT_READY",
            prodStateDesc: "未准备",
            taskNum: 6000,
            prodNum: 0,
            nonProdNum: 6000,
            realTimeProdNum: 0,
            finishRate: 0,
            planStart: "2024-12-05 00:00:00",
            planEnd: "2024-12-05 02:00:00",
            planEndDesc: "24/12/05 02:00:00",
            planUseTime: "02时00分00秒",
            deliveryDate: "2024-12-14 00:00:00",
          },
          {
            taskId: "1863422045014392833",
            taskNo: "TK241202011",
            taskName: "芝香陈酿500ml*6外箱",
            staple: null,
            workCode: "HR240001841",
            machineId: "1863408808080375810",
            machineName: "烫金机",
            boxCode: null,
            machineState: "关机",
            prodName: "芝香陈酿500ml*6外箱",
            partName: "面纸",
            processName: "烫金",
            prodState: "NOT_READY",
            prodStateDesc: "未准备",
            taskNum: 1000,
            prodNum: 211,
            nonProdNum: 789,
            realTimeProdNum: 0,
            finishRate: 21.1,
            planStart: "2024-12-05 03:00:00",
            planEnd: "2024-12-05 04:00:00",
            planEndDesc: "24/12/05 04:00:00",
            planUseTime: "01时00分00秒",
            deliveryDate: "2024-12-14 00:00:00",
          },
          {
            taskId: "1863422045538680834",
            taskNo: "TK241202012",
            taskName: "芝香陈酿500ml*6外箱",
            staple: null,
            workCode: "HR240001841",
            machineId: "1863408560524165122",
            machineName: "模切机",
            boxCode: null,
            machineState: "关机",
            prodName: "芝香陈酿500ml*6外箱",
            partName: "面纸",
            processName: "模切",
            prodState: "STARTED",
            prodStateDesc: "已开工",
            taskNum: 1000,
            prodNum: 400,
            nonProdNum: 600,
            realTimeProdNum: 0,
            finishRate: 40,
            planStart: "2024-12-05 00:00:00",
            planEnd: "2024-12-05 02:00:00",
            planEndDesc: "24/12/05 02:00:00",
            planUseTime: "02时00分00秒",
            deliveryDate: "2024-12-14 00:00:00",
          },
          {
            taskId: "1863765017590427650",
            taskNo: "TK241203001",
            taskName: "天工1*6内盒",
            staple: null,
            workCode: "HR240001841",
            machineId: "1863408808080375810",
            machineName: "烫金机",
            boxCode: null,
            machineState: "关机",
            prodName: "天工1*6内盒",
            partName: "面纸",
            processName: "烫金",
            prodState: "NOT_READY",
            prodStateDesc: "未准备",
            taskNum: 1000,
            prodNum: 0,
            nonProdNum: 1000,
            realTimeProdNum: 0,
            finishRate: 0,
            planStart: "2024-12-04 17:00:00",
            planEnd: "2024-12-04 22:00:00",
            planEndDesc: "24/12/04 22:00:00",
            planUseTime: "05时00分00秒",
            deliveryDate: "2025-01-18 00:00:00",
          },
          {
            taskId: "1863765017720451073",
            taskNo: "TK241203002",
            taskName: "天工1*6内盒",
            staple: null,
            workCode: "HR240001841",
            machineId: "1863408560524165122",
            machineName: "模切机",
            boxCode: null,
            machineState: "关机",
            prodName: "天工1*6内盒",
            partName: "面纸",
            processName: "模切",
            prodState: "NOT_READY",
            prodStateDesc: "未准备",
            taskNum: 1000,
            prodNum: 0,
            nonProdNum: 1000,
            realTimeProdNum: 0,
            finishRate: 0,
            planStart: "2024-12-04 13:00:00",
            planEnd: "2024-12-04 14:00:00",
            planEndDesc: "24/12/04 14:00:00",
            planUseTime: "01时00分00秒",
            deliveryDate: "2024-12-14 00:00:00",
          },
        ],
      };

      this.taskInfos = res.data.content.taskInfos;
      return;
      KanBanApi.BinDing()
        .then((res) => {
          if (res.success) {
            this.taskProgress = res.data.content.taskProgress
              ? res.data.content.taskProgress
              : {};
            this.efficiencyTrends = res.data.content.efficiencyTrends;
            this.machineOverviews = res.data.content.machineOverviews;
            this.startOverviews = res.data.content.startOverviews;
            this.taskInfos = res.data.content.taskInfos;
            this.waitProdNum = res.data.content.waitProdNum;
            this.oeeDataAnalysis = res.data.content.oeeDataAnalysis;
            this.$nextTick(() => {
              this.fullscreenLoading = false;
            });
          }
        })
        .catch(() => {})
        .finally(() => {});
    },
  },
};
</script>

<style lang="scss" scoped>
.main {
  position: relative;
  background-color: #050b23;
  width: 100%;
  height: 100%;
  box-sizing: border-box;

  .banner {
    width: 100%;
    height: 100%;
    // background: url("../../../assets/KanBan/AfterSales/banner.png") no-repeat;
    background-size: contain;
    background-position: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    .centent {
      width: 100%;
      height: calc(100% - 0.95rem);
      padding: 0 0.2rem;
      display: flex;
      justify-content: space-between;
      box-sizing: border-box;
      margin-top: 0.79rem;
      .item {
        width: 100%;
        height: 100%;
        .item_title {
          background: url("~@/assets/images/KanBan/KanBan_icon1@2x.png")
            no-repeat;
          background-size: 100% 100%;
          background-position: center;
          width: 100%;
          height: 0.35rem;
          color: #e1eff8;
          font-size: 0.21rem;
          font-weight: bold;
          display: flex;
          align-items: center;
          justify-content: center;
          letter-spacing: 0.02rem;
          text-shadow: 0 0.01rem 0.01rem rgba(0, 9, 51, 0.28),
            inset 0 0 0.01rem #fffdf6, 0 0 0.07rem #004097;
          padding-top: 0.06rem;
        }
        .item_Charts {
          width: 100%;
          height: calc(100% - 0.35rem);
        }
        .Right_Charts {
          display: flex;
          flex-direction: column;
          .ChartsList {
            width: 100%;
            height: 33%;
          }
        }
      }
      .Centent_Charts {
        width: 6.2rem;
        height: 100%;
        border: 0.01rem solid;
        border-image: linear-gradient(180deg, #050b23, #214a8e) 1 1;
        box-sizing: border-box;
        padding: 0 0.09rem;
      }
      .Centent_C {
        margin-top: 0.01rem;
        width: 7.04rem;
      }
    }

    .Footer {
      width: 18.78rem;
      height: 0.11rem;
      margin-bottom: 0.07rem;
      background: url("~@/assets/images/KanBan/KanBan_Foot@2x.png") no-repeat;
      background-size: 100% 100%;
      background-position: center;
    }
  }
  ::v-deep .el-table--scrollable-y .el-table__body-wrapper {
    overflow-x: hidden;
  }
  ::v-deep .el-table--scrollable-y .el-table__body-wrapper {
    overflow-x: hidden;
  }
  ::v-deep .el-table--scrollable-y .el-table__body-wrapper {
    overflow-y: hidden;
  }

  ::v-deep .el-table::before {
    height: 0;
    background-color: red;
  }

  .not {
    display: flex;
    align-items: center;
    width: 100%;
    padding: 0.1rem 0;

    color: #a4ccd3;
    span {
      padding: 0 0.1rem;

      font-size: 0.12rem;

      font-weight: 700;
    }
    div {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 0.16rem;

      height: 0.16rem;

      background-color: #24577a;
      div {
        border-radius: 50%;
        width: 0.06rem;

        height: 0.06rem;

        background-color: #3fe6f7;
      }
    }
  }

  ::v-deep .layui-progress-bar .el-progress-bar__inner:before {
    content: "";
    width: 100%;
    height: 100%;
    display: block;
    background-image: repeating-linear-gradient(
      -45deg,
      rgba(255, 255, 255, 0.3) 0,
      rgba(255, 255, 255, 0.3) 12.5%,
      transparent 0,
      transparent 25%
    );
    background-size: 0.8rem 0.8rem;

    animation: move 2.5s linear infinite;
  }

  ::v-deep .el-table__empty-block {
    width: 100% !important;
  }

  @keyframes move {
    from {
      background-position: 0.8rem 0;
    }
    to {
      background-position: 0;
    }
  }
}
.center {
  padding: 0 1%;
  display: flex;
  height: calc(100% - 9%);
  .CenterChat {
    width: 29%;
  }
  .CenterContent {
    width: 42%;
  }
}
img {
  vertical-align: top;
}
</style>
