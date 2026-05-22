<template>
  <div
    class="main"
    v-loading.fullscreen.lock="fullscreenLoading"
    element-loading-text="拼命加载中"
  >
    <div class="banner">
      <TopTitleVue room="生产过程异常看板" />
      <div class="centent">
        <!-- 头部搜索分页 -->
        <div class="Search">
          <div class="Search_L">
            <div class="Name">逾期任务</div>
            <div class="Num">{{ TaskNum }}</div>
          </div>
          <div class="Search_L">
            <div class="Input">
              <el-input
                v-model="formData.blurry"
                placeholder="搜索"
                @input="Search"
              ></el-input>
            </div>
            <div class="Select">
              <el-select
                :popper-append-to-body="false"
                v-model="formData.processTypeIds"
                placeholder="全部"
                multiple
                collapse-tags
                @change="
                  (val) => {
                    SelectType(val);
                  }
                "
              >
                <el-option
                  v-for="item in options"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                >
                </el-option>
              </el-select>
            </div>
          </div>
        </div>
        <!-- 内容 -->
        <div style="height: calc(100% - 0.32rem)">
          <Content
            :UnproducedCont="UnproducedCont"
            :InProductionCont="InProductionCont"
            :ExcessLossCont="ExcessLossCont"
            :PendingCont="PendingCont"
          />
        </div>
      </div>
      <!-- 尾部图标 -->
      <div class="Footer"></div>
    </div>
  </div>
</template>

<script>
import TopTitleVue from "../components/topTitle";
import "@/utils/rem";

// import * as KanBanApi from "@/api/KanBanSystem/index.js";
import Content from "./module/Content.vue";
import { data } from "vue-echarts";

export default {
  components: {
    TopTitleVue,
    Content,
  },
  data() {
    return {
      options: [],
      Times: window.KANBANTIME,
      Time: null,
      fullscreenLoading: false,
      Time2: null,
      formData: {
        blurry: "",
        processTypeIds: [],
      },
      UnproducedCont: [],
      InProductionCont: [],
      ExcessLossCont: [],
      PendingCont: [],
      TaskNum: 0,
      TimeLogin: window.KANBAN_LoginTIME,
      TimeLogin2: null,
    };
  },
  created() {
    this.GetProcessType();
    let KBTechnologyType = JSON.parse(localStorage.getItem("KBTechnologyType"));
    if (KBTechnologyType && KBTechnologyType.length) {
      this.formData.processTypeIds = KBTechnologyType;
    }
    this.getData();
  },
  destroyed() {
    clearInterval(this.Time);
    clearInterval(this.TimeLogin2);
  },
  mounted() {},
  methods: {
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
     * 多选框选中
     */
    SelectType(val) {
      localStorage.setItem("KBTechnologyType", JSON.stringify(val));
      this.formData.processTypeIds = val;
      this.getData();
    },
    /**
     * 搜索
     */
    Search(val) {
      this.getData();
    },
    GetProcessType() {
      return;
      KanBanApi.processType()
        .then((res) => {
          if (res.success) {
            this.options = res.data.content;
          }
        })
        .catch(() => {})
        .finally(() => {});
    },

    /**
     * 获取table数据
     */
    getData() {
      const res = {
        data: {
          content: {
            overdueTaskNum: 20,
            timeoutNonProdTasks: [
              {
                taskId: "1863765017590427650",
                workCode: "HR240001841",
                customerName: null,
                prodName: "天工1*6内盒",
                partName: "面纸",
                processName: "烫金",
                taskNum: 1000,
                planStart: "2024-12-04 17:00:00",
                planEnd: "2024-12-04 22:00:00",
              },
              {
                taskId: "1863765017720451073",
                workCode: "HR240001841",
                customerName: null,
                prodName: "天工1*6内盒",
                partName: "面纸",
                processName: "模切",
                taskNum: 1000,
                planStart: "2024-12-04 13:00:00",
                planEnd: "2024-12-04 14:00:00",
              },
              {
                taskId: "1863765017821114370",
                workCode: "HR240001841",
                customerName: null,
                prodName: "天工1*6内盒",
                partName: "面纸",
                processName: "印刷",
                taskNum: 1000,
                planStart: "2024-12-03 07:00:00",
                planEnd: "2024-12-04 13:00:00",
              },
              {
                taskId: "1863765017913389058",
                workCode: "HR240001841",
                customerName: null,
                prodName: "天工1*6内盒",
                partName: "面纸",
                processName: "切纸",
                taskNum: 1000,
                planStart: "2024-12-04 03:00:00",
                planEnd: "2024-12-05 04:00:00",
              },
              {
                taskId: "1863765018026635266",
                workCode: "HR240001841",
                customerName: null,
                prodName: "天工1*6内盒",
                partName: "面纸",
                processName: "制版",
                taskNum: 2,
                planStart: "2024-12-04 00:00:00",
                planEnd: "2024-12-05 02:00:00",
              },
              {
                taskId: "1863765018127298562",
                workCode: "HR240001841",
                customerName: null,
                prodName: "天工1*6内盒",
                partName: "瓦纸",
                processName: "切纸",
                taskNum: 1000,
                planStart: "2024-12-05 13:00:00",
                planEnd: "2024-12-05 14:00:00",
              },
              {
                taskId: "1863521570429222913",
                workCode: "HR240001846",
                customerName: null,
                prodName: "52°480ml景阳春如意虎1*6外箱",
                partName: "52°480ml景阳春如意虎1*6外箱",
                processName: "成型",
                taskNum: 12000,
                planStart: "2024-12-02 19:00:00",
                planEnd: "2024-12-02 23:00:00",
              },
              {
                taskId: "1863521570752184322",
                workCode: "HR240001846",
                customerName: null,
                prodName: "52°480ml景阳春如意虎1*6内盒",
                partName: "52°480ml景阳春如意虎1*6外箱",
                processName: "成型",
                taskNum: 12000,
                planStart: "2024-12-02 23:00:00",
                planEnd: "2024-12-03 00:00:00",
              },
              {
                taskId: "1863467379685998594",
                workCode: "HR240001844",
                customerName: "山东秦池酒业有限公司",
                prodName: "42°500ml秦池如意1*6内盒",
                partName: "42°500ml秦池如意1*6内盒",
                processName: "成型",
                taskNum: 3000,
                planStart: "2024-12-08 00:00:00",
                planEnd: "2024-12-09 00:00:00",
              },
              {
                taskId: "1863467380013154305",
                workCode: "HR240001843",
                customerName: "山东秦池酒业有限公司",
                prodName: "42°500ml秦池如意1*6外箱",
                partName: "42°500ml秦池如意1*6外箱",
                processName: "成型",
                taskNum: 500,
                planStart: "2024-12-08 00:00:00",
                planEnd: "2024-12-09 00:00:00",
              },
              {
                taskId: "1863467380340310018",
                workCode: "HR240001845",
                customerName: "瑞福油脂股份有限公司",
                prodName: "52°500ml*6密州古酿（10）外箱",
                partName: "52°500ml*6密州古酿（10）外箱",
                processName: "成型",
                taskNum: 2400,
                planStart: "2024-12-08 00:00:00",
                planEnd: "2024-12-09 00:00:00",
              },
              {
                taskId: "1863422048353058818",
                workCode: "HR240001841",
                customerName: "山东秦池酒业有限公司",
                prodName: "芝香陈酿500ml*6外箱",
                partName: "芝香陈酿500ml*6外箱",
                processName: "成型",
                taskNum: 1000,
                planStart: "2024-12-08 00:00:00",
                planEnd: "2024-12-09 00:00:00",
              },
              {
                taskId: "1863422045014392833",
                workCode: "HR240001841",
                customerName: "山东秦池酒业有限公司",
                prodName: "芝香陈酿500ml*6外箱",
                partName: "面纸",
                processName: "烫金",
                taskNum: 1000,
                planStart: "2024-12-05 03:00:00",
                planEnd: "2024-12-05 04:00:00",
              },
              {
                taskId: "1863422046318821378",
                workCode: "HR240001841",
                customerName: "山东秦池酒业有限公司",
                prodName: "芝香陈酿500ml*6外箱",
                partName: "面纸",
                processName: "印刷",
                taskNum: 1000,
                planStart: "2024-12-04 17:00:00",
                planEnd: "2024-12-04 22:00:00",
              },
              {
                taskId: "1863418954806394882",
                workCode: "HR240001842",
                customerName: "山东秦池酒业有限公司",
                prodName: "芝香陈酿500ml*6内盒",
                partName: "下垫版",
                processName: "模切",
                taskNum: 6000,
                planStart: "2024-12-05 00:00:00",
                planEnd: "2024-12-05 02:00:00",
              },
              {
                taskId: "1863415584938983425",
                workCode: "HR240001842",
                customerName: "山东秦池酒业有限公司",
                prodName: "芝香陈酿500ml*6内盒",
                partName: "芝香陈酿500ml*6内盒",
                processName: "成型",
                taskNum: 6000,
                planStart: "2024-12-08 00:00:00",
                planEnd: "2024-12-09 00:00:00",
              },
              {
                taskId: "1863414686552621057",
                workCode: "HR240001842",
                customerName: "山东秦池酒业有限公司",
                prodName: "芝香陈酿500ml*6内盒",
                partName: "面纸",
                processName: "模切",
                taskNum: 3000,
                planStart: "2024-12-05 00:00:00",
                planEnd: "2024-12-05 02:00:00",
              },
            ],
            timeoutProdTasks: [
              {
                taskId: "1863765018215378945",
                workCode: "HR240001841",
                customerName: null,
                prodName: "天工1*6内盒",
                partName: "42°500ml天工1*6内盒",
                processName: "成型",
                taskNum: 1000,
                planStart: "2024-12-08 00:00:00",
                planEnd: "2024-12-09 00:00:00",
              },
              {
                taskId: "1863422045538680834",
                workCode: "HR240001841",
                customerName: "山东秦池酒业有限公司",
                prodName: "芝香陈酿500ml*6外箱",
                partName: "面纸",
                processName: "模切",
                taskNum: 1000,
                planStart: "2024-12-05 00:00:00",
                planEnd: "2024-12-05 02:00:00",
              },
              {
                taskId: "1863415076903911425",
                workCode: "HR240001842",
                customerName: "山东秦池酒业有限公司",
                prodName: "芝香陈酿500ml*6内盒",
                partName: "面纸",
                processName: "烫金",
                taskNum: 3000,
                planStart: "2024-12-05 03:00:00",
                planEnd: "2024-12-05 04:00:00",
              },
            ],
            overlossTasks: [
              {
                taskId: "1863418955255185410",
                workCode: "HR240001842",
                customerName: "山东秦池酒业有限公司",
                prodName: "芝香陈酿500ml*6内盒",
                partName: "下垫版",
                processName: "切纸",
                taskNum: 6000,
                planStart: "2024-12-04 13:00:00",
                planEnd: "2024-12-04 14:00:00",
              },
              {
                taskId: "1863422047891685377",
                workCode: "HR240001841",
                customerName: "山东秦池酒业有限公司",
                prodName: "芝香陈酿500ml*6外箱",
                partName: "瓦纸",
                processName: "切纸",
                taskNum: 1000,
                planStart: "2024-12-05 13:00:00",
                planEnd: "2024-12-05 14:00:00",
              },
            ],
            suspendTasks: [
              {
                taskId: "1863516719142027266",
                workCode: "HR240001846",
                customerName: "瑞福油脂股份有限公司",
                prodName: "52°500ml*6密州古酿（10）内盒",
                partName: "52°500ml*6密州古酿（10）内盒",
                processName: "成型",
                taskNum: 12000,
                planStart: "2024-12-08 00:00:00",
                planEnd: "2024-12-09 00:00:00",
              },
            ],
          },
        },
      };
      this.UnproducedCont = res.data.content.timeoutNonProdTasks; // 未生产
      this.InProductionCont = res.data.content.timeoutProdTasks; // 生产中
      this.ExcessLossCont = res.data.content.overlossTasks; // 超损任务
      this.PendingCont = res.data.content.suspendTasks; // 挂起任务
      this.TaskNum = res.data.content.overdueTaskNum; // 逾期任务数
      return;
      let params = Object.assign({}, this.formData);
      KanBanApi.prodProcessError(params)
        .then((res) => {
          if (res.success) {
            this.UnproducedCont = res.data.content.timeoutNonProdTasks; // 未生产
            this.InProductionCont = res.data.content.timeoutProdTasks; // 生产中
            this.ExcessLossCont = res.data.content.overlossTasks; // 超损任务
            this.PendingCont = res.data.content.suspendTasks; // 挂起任务
            this.TaskNum = res.data.content.overdueTaskNum; // 逾期任务数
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
::v-deep .el-select-dropdown {
  background: #050b23;
  box-shadow: 0px 0 0.02rem 0px #0079c2;
  border: 1px solid rgba(124, 184, 255, 0.5);
  .selected {
    background-color: #000 !important;
  }
}
::v-deep .popper__arrow {
  border-bottom-color: rgba(124, 184, 255, 0.5) !important;
}

::v-deep .popper__arrow::after {
  border-bottom-color: #050b23 !important;
}

::v-deep .el-select-dropdown__item {
  background-color: #050b23;
  font-weight: bold;
  font-size: 0.2rem;
  color: #a7dfff !important;
  // background: linear-gradient(180deg, #ffffff 0%, #a7dfff 100%);
  // -webkit-background-clip: text; /*将设置的背景颜色限制在文字中*/
  // -webkit-text-fill-color: transparent; /*给文字设置成透明*/
}
::v-deep .el-select-dropdown__item.hover,
.el-select-dropdown__item:hover {
  background-color: #050b23;
}
::v-deep .el-select__caret {
  font-size: 0.2rem !important;
}
::v-deep .el-select {
  display: flex;
  .el-select__tags {
    width: 90% !important;
    max-width: none !important;
  }
}

::v-deep .el-tag.el-tag--info {
  background-color: #050b23;
  border-color: #050b23;
  color: #a7dfff;
  font-size: 0.2rem;
  font-weight: bold;
}

::v-deep .el-tag.el-tag--info .el-tag__close {
  background-color: #050b23;
  border-color: #050b23;
  color: #a7dfff !important ;
  font-size: 0.28rem;
  font-weight: bold;
  margin-top: 0.01rem;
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
      width: 100%;
      height: calc(100% - 0.97rem);
      padding: 0 0.3rem;
      display: flex;
      box-sizing: border-box;
      flex-direction: column;
      margin-top: 0.79rem;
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
            box-shadow: 0 0 0.02rem 0 rgb(252, 28, 28);
            border-radius: 0.01rem;
            border: 0.01rem solid rgba(252, 28, 28, 0.5);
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
            background: rgba(252, 28, 28, 0.2);
            border-radius: 0.01rem;
            border: 0.01rem solid #fc1c1c;
            font-size: 0.2rem;
            color: #ffffff;
            text-shadow: 0px 0px 0.03rem rgba(252, 28, 28, 0.72);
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
          .Select {
            max-width: 1.9rem;
            height: 0.32rem;
            margin-right: 0.2rem;
            box-shadow: 0px 0 0.02rem 0px #0079c2;
            border-radius: 0.26rem;
            border: 0.01rem solid rgba(124, 184, 255, 0.5);
            display: flex;
            .el-input__suffix {
              display: flex;
              align-items: center;
              justify-content: center;
            }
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
            height: 0.32rem !important;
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
}
img {
  vertical-align: top;
}
</style>
