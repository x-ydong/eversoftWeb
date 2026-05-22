<template>
  <!-- eslint-disable -->
  <div
    v-loading.fullscreen.lock="fullscreenLoading"
    class="main"
    element-loading-text="拼命加载中"
  >
    <div class="banner">
      <TopTitleVue :room="title" />
      <div class="centent">
        <!-- 头部搜索分页 -->
        <div
          class="Search"
          style="
            height: 2.8vh;
            width: 97%;
            position: fixed;
            top: 0.79rem;
            background-color: #050b23;
            padding-bottom: 1vh;
          "
        >
          <div class="Search_L">
            <div class="Name">工单数量</div>
            <div class="Num">{{ totalElements }}</div>
          </div>
          <div class="Search_L">
            <ColumnEditor :table-column="tableColumn" />
            <div class="Input">
              <el-input
                v-model="formData.blurry"
                placeholder="搜索"
                @input="Search"
              ></el-input>
            </div>
            <div
              class="totalPage"
              style="font-size: 0.2rem; height: 100%; width: 1.6rem"
            >
              <el-checkbox
                id="autoRef"
                type="checkbox"
                @change="reFresh"
                v-model="autoRefresh"
                class="vm"
                style="margin: 2px 2px 0 0; font-size: 0.2rem"
              ></el-checkbox>
              <label for="autoRef" class="vm">
                <span class="vm" style="font-size: 0.2rem; color: #b6bac7"
                  >自动刷新</span
                >
                <input
                  id="autoRefSec"
                  @blur="reFresh"
                  class="vm bn tc"
                  type="text"
                  v-model="autoRefreshTime"
                  style="
                    padding: 0;
                    height: 100%;
                    width: 0.4rem;
                    border-radius: 2px;
                    font-size: 0.2rem;
                    color: #ffffff;
                    background-color: #1b204d12;
                    margin-left: 5px;
                    border: 0.01rem solid rgba(124, 184, 255, 0.5);
                  "
                  title="刷新间隔(秒)调整后下一次勾选生效"
                />
              </label>
            </div>
            <div class="Name" style="cursor: pointer" @click="PageChange('--')">
              上页
            </div>
            <div class="Name" style="cursor: pointer" @click="PageChange('++')">
              下页
            </div>
            <div class="Num">{{ `${page.current}/${totalPages}页` }}</div>
            <div class="to-page">
              跳转到
              <input
                style="
                  padding: 0;
                  height: 100%;
                  width: 0.4rem;
                  border-radius: 2px;
                  font-size: 0.2rem;
                  color: #ffffff;
                  background-color: #1b204d12;
                  margin-left: 5px;
                  border: 0.01rem solid rgba(124, 184, 255, 0.5);
                "
                type="number"
                v-model="toPageNum"
                @keyup.enter="handleEnter"
                @blur="handleEnter"
                size="mini"
              />页
            </div>
          </div>
        </div>
        <!-- 内容 -->
        <div
          style="
            height: calc(100% - 0.32rem);
            overflow-y: auto;
            margin-top: 3.8vh;
          "
        >
          <Content :Content="TabCont" :table-column="tableColumn" />
        </div>
      </div>
      <!-- 尾部图标 -->
      <div class="Footer"></div>
    </div>
  </div>
</template>

<script>
/* eslint-disable */
import TopTitleVue from "../components/topTitle";
import Content from "./module/Content.vue";
import ColumnEditor from "../components/ColumnEditor/index";
import "@/utils/rem";
import * as KanBanApi from "@/api/KanBanSystem/index.js";

export default {
  components: {
    TopTitleVue,
    Content,
    ColumnEditor,
  },
  data() {
    return {
      title: "生产总览",
      autoRefresh: true,
      autoRefreshTime: 30,
      Times: 10000,
      Time: null,
      fullscreenLoading: false,
      Time2: null,
      formData: {
        blurry: "",
      },
      toPageNum: 0,
      page: {
        current: 1,
        size: 12,
      },
      totalPages: 0,
      totalElements: 0,
      TabCont: [],
      tableColumn: [],
    };
  },
  created() {
    this.getData();
    this.getTableColumn();
    // this.Time = setInterval(() => {
    //   if (this.page.current < this.totalPages) {
    //     this.page.current += 1;
    //   } else {
    //     this.page.current = 1;
    //   }
    //   this.getData();
    // }, this.Times);
  },
  mounted() {
    if (localStorage.getItem('autoRefreshTimeProd')) {
      this.autoRefreshTime = localStorage.getItem('autoRefreshTimeProd')
      this.reFresh()
    }
  },
  methods: {
    // 页码回车或失焦触发搜索
    handleEnter() {
      this.page.current = Number(this.toPageNum);
      // this.getData();
    },
    reFresh() {
      localStorage.setItem("autoRefreshTimeProd", this.autoRefreshTime);
      if (this.timer) {
        clearInterval(this.timer);
      }
      if (this.autoRefresh) {
        this.timer = setInterval(() => {
          this.freshData();
        }, this.autoRefreshTime * 1000);
      }
    },

    freshData() {
      this.page.current < this.totalPages
        ? this.page.current++
        : (this.page.current = 1);
      this.getData();
    },
    /**
     * 上下页切换
     */
    PageChange(val) {
      if (val == "--") {
        if (this.page.current == 1) {
          return;
        } else {
          this.page.current -= 1;
          this.getData();
        }
      } else {
        if (this.page.current == this.totalPages) {
          return;
        } else {
          this.page.current += 1;
          this.getData();
        }
      }
    },
    /**
     * 搜索
     */
    Search(val) {
      this.page.current = 1;
      this.getData();
    },
    /**
     * 获取table数据
     */
    getData() {
      this.fullscreenLoading = true;
      let page = this.page;
      let params = Object.assign({}, page, this.formData);
      let allTime = [];
      let date = [];
      let time = [];
      KanBanApi.prodOverview(params)
        .then((res) => {
          if (res.success) {
            this.totalPages = res.data.totalPages;
            this.totalElements = res.data.totalElements;
            this.TabCont = res.data.content;
            this.TabCont.forEach((item, index) => {
              if (item.partVOS != null && item.partVOS.length > 0) {
                item.partVOS.forEach((item1, index1) => {
                  item1.processVOS.forEach((item2, index2) => {
                    if (
                      item2.actualBegin &&
                      item2.actualBegin != null &&
                      item2.actualBegin != ""
                    ) {
                      allTime = item2.actualBegin.split(" ");
                      date = allTime[0].split("-");
                      time = allTime[1].split(":");
                      item2.actualBegin =
                        date[1] + "/" + date[2] + " " + time[0] + ":" + time[1];
                    }
                    if (
                      item2.actualEnd &&
                      item2.actualEnd != null &&
                      item2.actualEnd != ""
                    ) {
                      allTime = item2.actualEnd.split(" ");
                      date = allTime[0].split("-");
                      time = allTime[1].split(":");
                      item2.actualEnd =
                        date[1] + "/" + date[2] + " " + time[0] + ":" + time[1];
                    }
                    if (
                      item2.planBegin &&
                      item2.planBegin != null &&
                      item2.planBegin != ""
                    ) {
                      allTime = item2.planBegin.split(" ");
                      date = allTime[0].split("-");
                      time = allTime[1].split(":");
                      item2.planBegin =
                        date[1] + "/" + date[2] + " " + time[0] + ":" + time[1];
                    }
                    if (
                      item2.planEnd &&
                      item2.planEnd != null &&
                      item2.planEnd != ""
                    ) {
                      allTime = item2.planEnd.split(" ");
                      date = allTime[0].split("-");
                      time = allTime[1].split(":");
                      item2.planEnd =
                        date[1] + "/" + date[2] + " " + time[0] + ":" + time[1];
                    }
                    // 外协时间
                    if (
                      item2.outBegin &&
                      item2.outBegin != null &&
                      item2.outBegin != ""
                    ) {
                      allTime = item2.outBegin.split(" ");
                      date = allTime[0].split("-");
                      time = allTime[1].split(":");
                      item2.outBegin =
                        date[1] + "/" + date[2] + " " + time[0] + ":" + time[1];
                    }
                    if (
                      item2.outEnd &&
                      item2.outEnd != null &&
                      item2.outEnd != ""
                    ) {
                      allTime = item2.outEnd.split(" ");
                      date = allTime[0].split("-");
                      time = allTime[1].split(":");
                      item2.outEnd =
                        date[1] + "/" + date[2] + " " + time[0] + ":" + time[1];
                    }
                  });
                });
              }
              if (item.child && item.child != null && item.child.length > 0) {
                item.child.forEach((item2) => {
                  if (
                    item2.childProcess != null &&
                    item2.childProcess.length > 0
                  ) {
                    item2.childProcess.forEach((item3) => {
                      if (
                        item3.actualBegin &&
                        item3.actualBegin != null &&
                        item3.actualBegin != ""
                      ) {
                        allTime = item3.actualBegin.split(" ");
                        date = allTime[0].split("-");
                        time = allTime[1].split(":");
                        item3.actualBegin =
                          date[1] +
                          "/" +
                          date[2] +
                          " " +
                          time[0] +
                          ":" +
                          time[1];
                      }
                      if (
                        item3.actualEnd &&
                        item3.actualEnd != null &&
                        item3.actualEnd != ""
                      ) {
                        allTime = item3.actualEnd.split(" ");
                        date = allTime[0].split("-");
                        time = allTime[1].split(":");
                        item3.actualEnd =
                          date[1] +
                          "/" +
                          date[2] +
                          " " +
                          time[0] +
                          ":" +
                          time[1];
                      }
                      if (
                        item3.planBegin &&
                        item3.planBegin != null &&
                        item3.planBegin != ""
                      ) {
                        allTime = item3.planBegin.split(" ");
                        date = allTime[0].split("-");
                        time = allTime[1].split(":");
                        item3.planBegin =
                          date[1] +
                          "/" +
                          date[2] +
                          " " +
                          time[0] +
                          ":" +
                          time[1];
                      }
                      if (
                        item3.planEnd &&
                        item3.planEnd != null &&
                        item3.planEnd != ""
                      ) {
                        allTime = item3.planEnd.split(" ");
                        date = allTime[0].split("-");
                        time = allTime[1].split(":");
                        item3.planEnd =
                          date[1] +
                          "/" +
                          date[2] +
                          " " +
                          time[0] +
                          ":" +
                          time[1];
                      }
                      // 外协时间
                      if (
                        item3.outBegin &&
                        item3.outBegin != null &&
                        item3.outBegin != ""
                      ) {
                        allTime = item3.outBegin.split(" ");
                        date = allTime[0].split("-");
                        time = allTime[1].split(":");
                        item3.outBegin =
                          date[1] +
                          "/" +
                          date[2] +
                          " " +
                          time[0] +
                          ":" +
                          time[1];
                      }
                      if (
                        item3.outEnd &&
                        item3.outEnd != null &&
                        item3.outEnd != ""
                      ) {
                        allTime = item3.outEnd.split(" ");
                        date = allTime[0].split("-");
                        time = allTime[1].split(":");
                        item3.outEnd =
                          date[1] +
                          "/" +
                          date[2] +
                          " " +
                          time[0] +
                          ":" +
                          time[1];
                      }
                    });
                  }
                });
              }
              if (item.formList != null && item.formList.length > 0) {
                item.formList.forEach((item2) => {
                  if (
                    item2.actualBegin &&
                    item2.actualBegin != null &&
                    item2.actualBegin != ""
                  ) {
                    allTime = item2.actualBegin.split(" ");
                    date = allTime[0].split("-");
                    time = allTime[1].split(":");
                    item2.actualBegin =
                      date[1] + "/" + date[2] + " " + time[0] + ":" + time[1];
                  }
                  if (
                    item2.actualEnd &&
                    item2.actualEnd != null &&
                    item2.actualEnd != ""
                  ) {
                    allTime = item2.actualEnd.split(" ");
                    date = allTime[0].split("-");
                    time = allTime[1].split(":");
                    item2.actualEnd =
                      date[1] + "/" + date[2] + " " + time[0] + ":" + time[1];
                  }
                  if (
                    item2.planBegin &&
                    item2.planBegin != null &&
                    item2.planBegin != ""
                  ) {
                    allTime = item2.planBegin.split(" ");
                    date = allTime[0].split("-");
                    time = allTime[1].split(":");
                    item2.planBegin =
                      date[1] + "/" + date[2] + " " + time[0] + ":" + time[1];
                  }
                  if (
                    item2.planEnd &&
                    item2.planEnd != null &&
                    item2.planEnd != ""
                  ) {
                    allTime = item2.planEnd.split(" ");
                    date = allTime[0].split("-");
                    time = allTime[1].split(":");
                    item2.planEnd =
                      date[1] + "/" + date[2] + " " + time[0] + ":" + time[1];
                  }
                  // 外协时间
                  if (
                    item2.outBegin &&
                    item2.outBegin != null &&
                    item2.outBegin != ""
                  ) {
                    allTime = item2.outBegin.split(" ");
                    date = allTime[0].split("-");
                    time = allTime[1].split(":");
                    item2.outBegin =
                      date[1] + "/" + date[2] + " " + time[0] + ":" + time[1];
                  }
                  if (
                    item2.outEnd &&
                    item2.outEnd != null &&
                    item2.outEnd != ""
                  ) {
                    allTime = item2.outEnd.split(" ");
                    date = allTime[0].split("-");
                    time = allTime[1].split(":");
                    item2.outEnd =
                      date[1] + "/" + date[2] + " " + time[0] + ":" + time[1];
                  }
                });
              }
              item.PartArr = [];
              item.partRows = item.partVOS.length;
              if (item.formList.length > 0) {
                item.partRows += 1;
              }
              if (item.partRows != null) {
                for (var i = 0; i < item.partRows; i++) {
                  item.PartArr.push(i);
                }
              }
              // 计算process
              // process = (当前时间-接单时间）/（交单时间-接单时间）
              // deliveryDate  交单时间
              if (item.deliveryDate && item.deliveryDate.indexOf("T") > -1) {
                item.deliveryDate =
                  item.deliveryDate.split("T")[0] +
                  " " +
                  item.deliveryDate.split("T")[1];
              }
              // orderTime  接单时间
              if (item.orderTime && item.orderTime.indexOf("T") > -1) {
                item.orderTime =
                  item.orderTime.split("T")[0] +
                  " " +
                  item.orderTime.split("T")[1];
              }
              // 获取当前时间
              let time = new Date();
              let delivery = new Date(item.deliveryDate);
              let order = new Date(item.orderTime);
              if (item.deliveryDate == null || item.orderTime == null) {
                item.rate = 0;
              } else {
                let rate = (time - order) / (delivery - order);
                item.rate = rate > 100 ? 100 : rate < 0 ? 0 : rate;
              }
              if (item.rate < 80) {
                item.rateColor = "1";
              } else if (item.rate < 100 && item.rate > 80) {
                item.rateColor = "2";
              } else {
                item.rateColor = "3";
              }
            });
            console.log(this.TabCont, "3123");
            this.$nextTick(() => {
              this.fullscreenLoading = false;
            });
          }
        })
        .catch(() => {})
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    // 获取可控制列表
    getTableColumn() {
      KanBanApi.tableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content; //.filter(item=>item.field !== 'a');
        }
      });
    },
  },
};
</script>

<style lang="scss" scoped>
::v-deep .totalPage .el-input__inner {
  background-color: #0f49a9;
  color: #fff;
  border: none;
  height: 24px;
}
::-webkit-scrollbar-thumb {
  background: #419be3; //滚动条颜色
}
.main {
  position: relative;
  background-color: #050b23;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  overflow: hidden;
  // min-width: 1600px;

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
      margin-top: 0.79rem;
      width: 100%;
      height: calc(100% - 0.97rem);
      padding: 0 0.3rem;
      display: flex;
      box-sizing: border-box;
      flex-direction: column;
      .Search {
        width: 100%;
        display: flex;
        justify-content: space-between;
        align-items: center;
        ::v-deep .Search_L {
          height: 0.32rem;
          display: flex;
          align-items: center;
          .Name {
            width: 1.04rem;
            height: 100%;
            box-shadow: 0 0 0.02rem 0 #0079c2;
            border-radius: 0.01rem;
            border: 0.01rem solid rgba(124, 184, 255, 0.5);
            border-right: 0;
            font-weight: bold;
            font-size: 0.2rem;
            background: linear-gradient(180deg, #ffffff 0%, #a7dfff 100%);
            -webkit-background-clip: text; /*将设置的背景颜色限制在文字中*/
            -webkit-text-fill-color: transparent; /*给文字设置成透明*/
            text-align: center;
          }
          .Num {
            width: auto;
            height: 100%;
            background: rgba(30, 195, 255, 0.2);
            border-radius: 0.01rem;
            border: 0.01rem solid #1cc5fd;
            font-size: 0.2rem;
            color: #ffffff;
            text-shadow: 0px 0px 0.03rem rgba(28, 197, 253, 0.72);
            text-align: left;
            font-style: normal;
            text-transform: none;
            padding: 0 0.16rem;
          }
          .to-page {
            width: auto;
            height: 100%;
            font-size: 0.2rem;
            color: #ffffff;
            text-align: left;
            font-style: normal;
            text-transform: none;
            padding: 0 0.16rem;
          }
          .Input {
            width: 1.6rem;
            height: 0.32rem;
            margin-right: 0.2rem;
            box-shadow: 0px 0 0.02rem 0px #0079c2;
            border-radius: 0.26rem;
            border: 0.01rem solid rgba(124, 184, 255, 0.5);
            display: flex;
          }
          .el-input {
            // min-width: 1.42rem;
            width: 95%;
            font-weight: bold;
            font-size: 0.2rem;
            text-align: center;
            color: #a7dfff;
          }
          .el-input__inner {
            height: 0.32rem;
            line-height: 0.32rem;
            padding: 0 0.15rem;
            background: rgba(0, 0, 0, 0);
            border: 0;
            font-weight: bold;
            font-size: 0.2rem;
            color: #a7dfff;
            text-align: center;
            // background: linear-gradient(90deg, #ffffff 0%, #a7dfff 100%);
            // -webkit-background-clip: text; /*将设置的背景颜色限制在文字中*/
            // -webkit-text-fill-color: transparent; /*给文字设置成透明*/
            // text-align: center;
          }
        }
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
    // padding: 10px 0;
    padding: 0.1rem 0;

    color: #a4ccd3;
    span {
      // padding: 0 10px;
      padding: 0 0.1rem;

      // font-size: 12px;
      font-size: 0.12rem;

      font-weight: 700;
    }
    div {
      display: flex;
      align-items: center;
      justify-content: center;
      // width: 16px;
      width: 0.16rem;

      // height: 16px;
      height: 0.16rem;

      background-color: #24577a;
      div {
        border-radius: 50%;
        // width: 6px;
        width: 0.06rem;

        // height: 6px;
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
    // background-size: 80px 80px;
    background-size: 0.8rem 0.8rem;

    animation: move 2.5s linear infinite;
  }

  ::v-deep .el-table__empty-block {
    width: 100% !important;
  }

  @keyframes move {
    from {
      // background-position: 80px 0;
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
