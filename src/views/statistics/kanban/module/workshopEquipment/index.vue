<template>
  <div
    class="main"
    v-loading.fullscreen.lock="fullscreenLoading"
    element-loading-text="拼命加载中"
  >
    <div class="banner">
      <TopTitleVue room="车间设备大屏" />

      <div class="centent">
        <div class="Search">
          <!-- 周月年筛选 -->
          <div class="Tab_YMD Search_L">
            <div
              :class="YMDIndex === index ? 'YMD_Active' : ''"
              v-for="(item, index) in YMDlist"
              :key="index"
            >
              {{ item.name }}
            </div>
          </div>
          <div class="Search_L">
            <div class="Select">
              <el-select
                :popper-append-to-body="false"
                v-model="formData.processTypeIds"
                placeholder="全部车间"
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
            <div class="Select">
              <el-select
                :popper-append-to-body="false"
                v-model="formData.processTypeIds"
                placeholder="全部工艺"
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
        <div
          style="
            display: flex;
            justify-content: space-between;
            height: calc(100% - 0.32rem);
          "
        >
          <!-- 左右边图表 -->
          <div class="Centent_Charts">
            <!-- 产量总览（平板车间） -->
            <div class="item">
              <!-- 标题 -->
              <div class="item_title">
                <span>任务进度</span>
                <!-- <div class="Item_title_R">待生产数:62000</div> -->
              </div>
              <div class="item_Charts">
                <!-- 产量 -->
                <div class="Left_item Left_One">
                  <div class="ChartsList_title">
                    <img
                      style="width: 0.09rem; height: 0.09rem"
                      src="~@/assets/images/KanBan/Kanban_icon10@2x.png"
                      alt=""
                    />
                    <div class="title_name">产量总览</div>
                    <div class="title_line"></div>
                    <img
                      style="width: 0.21rem; height: 0.15rem"
                      src="~@/assets/images/KanBan/Kanban_icon11@2x.png"
                      alt=""
                    />
                  </div>
                  <div class="ChartVal ChartValOne">
                    <div class="ChartVal_Border">
                      <!-- 上边 -->
                      <div class="Border_Top">
                        <div class="Border_Top_Suna">
                          <div class="Border_Top_title">全年产量</div>
                          <div>{{ taskProgress.yearYield }}</div>
                        </div>
                        <!-- <div class="Border_Top_Suna">
                        <div class="Border_Top_title">合格率</div>
                        <div>{{ taskProgress.totalPassRate }}</div>
                      </div> -->
                      </div>
                      <!-- 下边 -->
                      <div class="Border_Bom">
                        <div class="Border_Bom_item" style="width: 1.74rem">
                          <img
                            style="width: 100%; height: 100%"
                            src="~@/assets/images/KanBan/Kanban_icon7@2x.png"
                            alt=""
                          />
                        </div>
                        <div class="Border_Bom_item">
                          <div class="Bom_item_val">
                            <span>月产量</span>
                            <div>{{ taskProgress.monthYield }}</div>
                          </div>
                        </div>
                        <div class="Border_Bom_item">
                          <div class="Bom_item_val">
                            <span>日产量</span>
                            <div>{{ taskProgress.dayYield }}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <!-- 开机 -->
                <div class="Left_item Left_Tow">
                  <div class="ChartsList_title">
                    <img
                      style="width: 0.09rem; height: 0.09rem"
                      src="~@/assets/images/KanBan/Kanban_icon10@2x.png"
                      alt=""
                    />
                    <div class="title_name">设备负载总览</div>
                    <div class="title_line"></div>
                    <img
                      style="width: 0.21rem; height: 0.15rem"
                      src="~@/assets/images/KanBan/Kanban_icon11@2x.png"
                      alt=""
                    />
                  </div>
                  <div class="ChartVal ChartsTow">
                    <!-- 图表集合 -->
                    <div class="ChartS" style="margin-right: 0.64rem">
                      <!-- 图表 -->
                      <div class="ChartSContent">
                        <ChatLeft1Vue
                          className="FlatTension62"
                          :ChartData="startOverviews"
                        />
                      </div>
                      <!-- 时长显示 -->
                      <!-- <div class="ChartS_Bom">
                      <div class="ChartS_Bom_L">
                        <div class="ChartS_Bom_L_T">
                          {{
                            startOverviews[0].todayTotalProductionTimeHours
                              ? startOverviews[0].todayTotalProductionTimeHours
                              : 0
                          }}h
                        </div>
                        <div class="ChartS_Bom_L_B">
                          <img
                            style="width: 0.06rem; height: 0.16rem"
                            src="~@/assets/images/KanBan/Kanban_icon8@2x.png"
                            alt=""
                          />
                          <div>日生产时间</div>
                        </div>
                      </div> 
                      <div class="Line"></div> 
                      <div class="ChartS_Bom_L">
                        <div class="ChartS_Bom_L_T">
                          {{
                            startOverviews[0].todayTotalAwaitTimeHours
                              ? startOverviews[0].todayTotalAwaitTimeHours
                              : 0
                          }}h
                        </div>
                        <div class="ChartS_Bom_L_B">
                          <img
                            style="width: 0.06rem; height: 0.16rem"
                            src="~@/assets/images/KanBan/Kanban_icon9@2x.png"
                            alt=""
                          />
                          <div>日待机时间</div>
                        </div>
                      </div>
                    </div> -->
                    </div>
                    <div class="ChartS">
                      <!-- 图表 -->
                      <div class="ChartSContent">
                        <ChatLeft2Vue
                          className="FlatTension72"
                          :ChartData="startOverviews"
                        />
                      </div>
                      <!-- 时长显示 -->
                      <!-- <div class="ChartS_Bom"> 
                      <div class="ChartS_Bom_L">
                        <div class="ChartS_Bom_L_T">
                          {{
                            startOverviews[0].monthTotalProductionTimeHours
                              ? startOverviews[0].monthTotalProductionTimeHours
                              : 0
                          }}h
                        </div>
                        <div class="ChartS_Bom_L_B">
                          <img
                            style="width: 0.06rem; height: 0.16rem"
                            src="~@/assets/images/KanBan/Kanban_icon8@2x.png"
                            alt=""
                          />
                          <div>月生产时间</div>
                        </div>
                      </div> 
                      <div class="Line"></div> 
                      <div class="ChartS_Bom_L">
                        <div class="ChartS_Bom_L_T">
                          {{
                            startOverviews[0].monthTotalAwaitTimeHours
                              ? startOverviews[0].monthTotalAwaitTimeHours
                              : 0
                          }}h
                        </div>
                        <div class="ChartS_Bom_L_B">
                          <img
                            style="width: 0.06rem; height: 0.16rem"
                            src="~@/assets/images/KanBan/Kanban_icon9@2x.png"
                            alt=""
                          />
                          <div>月待机时间</div>
                        </div>
                      </div>
                    </div> -->
                    </div>
                  </div>
                </div>
                <!-- 开机 -->
                <div class="Left_item Left_Three">
                  <div class="ChartsList_title">
                    <img
                      style="width: 0.09rem; height: 0.09rem"
                      src="~@/assets/images/KanBan/Kanban_icon10@2x.png"
                      alt=""
                    />
                    <div class="title_name">设备列表</div>
                    <div class="title_line"></div>
                    <img
                      style="width: 0.21rem; height: 0.15rem"
                      src="~@/assets/images/KanBan/Kanban_icon11@2x.png"
                      alt=""
                    />
                  </div>
                  <div class="ChartVal">
                    <LeftListVue :startList="machineOverviews" />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <!-- 中间内容 -->
          <div class="Centent_C" style="width: 8.55rem">
            <div class="item">
              <div class="item_title">
                <span>设备运行状态</span>
              </div>
              <!-- 状态牌 -->
              <div class="item_status">
                <div class="item_status_banner">
                  <div class="status_banner_title">设备总数</div>
                  <div class="status_banner_num" style="color: #fff">50</div>
                </div>
                <div class="item_status_banner">
                  <div class="status_banner_title">生产中设备</div>
                  <div class="status_banner_num" style="color: #44a72b">35</div>
                </div>
                <div class="item_status_banner">
                  <div class="status_banner_title">待机中设备</div>
                  <div class="status_banner_num" style="color: #9da1af">12</div>
                </div>
                <div class="item_status_banner">
                  <div class="status_banner_title">故障/维保设备</div>
                  <div class="status_banner_num" style="color: #a72b2b">03</div>
                </div>
              </div>
              <div class="item_Charts" style="height: calc(100% - 1.9rem)">
                <MiddleList :TaskList="taskInfos" />
              </div>
            </div>
          </div>
          <!-- 左右边图表 -->
          <div class="Centent_Charts" style="width: 4rem">
            <!-- 交付率趋势分析 -->
            <div class="item">
              <!-- 标题 -->

              <div class="item_Charts Right_Charts" style="height: 100%">
                <!-- 图表 -->
                <div class="ChartsList">
                  <div class="item_title">
                    <span>达成率</span>
                  </div>
                  <!-- 标题 -->
                  <!-- <div class="ChartsList_title">
                  <img
                    style="width: 0.09rem; height: 0.09rem"
                    src="~@/assets/images/KanBan/Kanban_icon10@2x.png"
                    alt=""
                  />
                  <div class="title_name">计划达成率</div>
                  <div class="title_line"></div>
                  <img
                    style="width: 0.21rem; height: 0.15rem"
                    src="~@/assets/images/KanBan/Kanban_icon11@2x.png"
                    alt=""
                  />
                </div> -->
                  <!-- 图表 -->
                  <div style="height: calc(100% - 0.35rem)">
                    <ChatRight1Vue
                      className="FlatTension1"
                      :ChartData="efficiencyTrends"
                    />
                  </div>
                </div>
                <div class="ChartsList">
                  <!-- 标题 -->
                  <div class="item_title">
                    <span>产量趋势分析</span>
                  </div>
                  <!-- <div class="ChartsList_title">
                  <img
                    style="width: 0.09rem; height: 0.09rem"
                    src="~@/assets/images/KanBan/Kanban_icon10@2x.png"
                    alt=""
                  />
                  <div class="title_name">计划达成率</div>
                  <div class="title_line"></div>
                  <img
                    style="width: 0.21rem; height: 0.15rem"
                    src="~@/assets/images/KanBan/Kanban_icon11@2x.png"
                    alt=""
                  />
                </div> -->
                  <!-- 图表 -->
                  <div style="height: calc(100% - 0.35rem)">
                    <ChatRight3Vue
                      className="FlatTension1"
                      :ChartData="efficiencyTrends"
                    />
                  </div>
                </div>
                <div class="ChartsList">
                  <!-- 标题 -->
                  <div class="item_title">
                    <span>OEE数据分析</span>
                  </div>
                  <!-- <div class="ChartsList_title">
                  <img
                    style="width: 0.09rem; height: 0.09rem"
                    src="~@/assets/images/KanBan/Kanban_icon10@2x.png"
                    alt=""
                  />
                  <div class="title_name">设备综合效率分析</div>
                  <div class="title_line"></div>
                  <img
                    style="width: 0.21rem; height: 0.15rem"
                    src="~@/assets/images/KanBan/Kanban_icon11@2x.png"
                    alt=""
                  />
                </div> -->
                  <!-- 图表 -->
                  <div style="height: calc(100% - 0.35rem)">
                    <ChatRight2Vue
                      className="FlatTension2"
                      :ChartData="oeeDataAnalysis"
                    />
                  </div>
                </div>
              </div>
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
import ChatRight1Vue from "./module/ChatRight1.vue";
import ChatRight2Vue from "./module/ChatRight2.vue";
import ChatRight3Vue from "./module/ChatRight3.vue";

import MiddleList from "./module/MiddleList.vue";
import LeftListVue from "./module/LeftList.vue";
import ChatLeft1Vue from "./module/CharLeft1.vue";
import ChatLeft2Vue from "./module/CharLeft2.vue";

// import * as KanBanApi from "@/api/KanBanSystem/index.js";
import Cookies from "js-cookie";
import axios from "axios";

import "@/utils/rem";

export default {
  components: {
    TopTitleVue,
    ChatRight1Vue,
    ChatRight2Vue,
    ChatRight3Vue,
    MiddleList,
    LeftListVue,
    ChatLeft1Vue,
    ChatLeft2Vue,
  },
  data() {
    return {
      YMDIndex: 0,
      YMDlist: [
        { val: 0, name: "周" },
        { val: 1, name: "月" },
        { val: 2, name: "年" },
      ],
      formData: {},
      options: [],
      ChartData: {},
      IndexList: {},
      taskProgress: {},
      efficiencyTrends: [],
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
        taskProgress: {
          dayYield: 0,
          monthYield: 0,
          yearYield: 0,
          dayOfStartRate: null,
          dayWorkingHour: 0,
          dayWorkingMillSeconds: 0,
          dayAwaitHour: 0,
          dayAwaitMillSeconds: 0,
          monthOfStartRate: null,
          monthWorkingHour: 0,
          monthWorkingMillSeconds: 0,
          monthAwaitHour: 0,
          monthAwaitMillSeconds: 0,
          finishTaskNum: 823,
          finishLossNum: 0,
          totalCount: 179,
          totalPassRate: "100.0%",
        },
        startOverviews: [
          {
            dayTotalReadyToFinishSeconds: 0,
            dayTotalReadyToFinishHour: 0,
            dayRunRate: 10,
            monthTotalReadyToFinishSeconds: 0,
            monthTotalReadyToFinishHour: 0,
            monthRunRate: 10,
            machineCount: 6,
            todayTotalProductionTimeSeconds: 0,
            todayTotalAwaitTimeSeconds: 0,
            todayMachineTimeoutStandbySeconds: 0,
            todayTotalProductionTimeHours: 0,
            todayTotalAwaitTimeHours: 0,
            monthTotalProductionTimeSeconds: 0,
            monthTotalAwaitTimeSeconds: 0,
            monthMachineTimeoutStandbySeconds: 0,
            monthTotalProductionTimeHours: 0,
            monthTotalAwaitTimeHours: 0,
          },
        ],
        machineOverviews: [
          {
            machineId: "1792359695848153090",
            machineName: "商轮2号机",
            boxCode: "L2",
            machineState: "关机",
            prodSpeed: 40000,
            totalTaskNum: 0,
            totalProdNum: 0,
            prodStates: null,
            readyTime: null,
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
            productivity: 0,
          },
          {
            machineId: "1792382450014408706",
            machineName: "商轮3号机",
            boxCode: "L3",
            machineState: "关机",
            prodSpeed: 39000,
            totalTaskNum: 0,
            totalProdNum: 0,
            prodStates: null,
            readyTime: null,
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
            productivity: 0,
          },
          {
            machineId: "1792383263004741633",
            machineName: "商轮5号机",
            boxCode: "L5",
            machineState: "关机",
            prodSpeed: 30000,
            totalTaskNum: 0,
            totalProdNum: 0,
            prodStates: null,
            readyTime: null,
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
            productivity: 0,
          },
          {
            machineId: "1792383614466445313",
            machineName: "商轮6号机",
            boxCode: "L6",
            machineState: "关机",
            prodSpeed: 26000,
            totalTaskNum: 0,
            totalProdNum: 0,
            prodStates: null,
            readyTime: null,
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
            productivity: 0,
          },
          {
            machineId: "1863408560524165122",
            machineName: "模切机",
            boxCode: null,
            machineState: "关机",
            prodSpeed: 0,
            totalTaskNum: 11000,
            totalProdNum: 400,
            prodStates: "NOT_READY,NOT_READY,STARTED,NOT_READY",
            readyTime: "2025-04-14 13:41:30",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
            productivity: 0,
          },
          {
            machineId: "1863408808080375810",
            machineName: "烫金机",
            boxCode: null,
            machineState: "关机",
            prodSpeed: 0,
            totalTaskNum: 5000,
            totalProdNum: 423,
            prodStates: "STARTED,NOT_READY,NOT_READY",
            readyTime: null,
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
            productivity: 0,
          },
        ],
        waitProdNum: 15177,
        taskInfos: [
          {
            taskId: "1863414686552621057",
            taskNo: "TK241202004",
            taskName: "芝香陈酿500ml*6内盒",
            staple: null,
            workCode: "HR240001842",
            machineId: "1863408560524165122",
            machineName: "模切机",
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
        efficiencyTrends: [
          {
            day: "2025-06-01",
            monthAndDay: "6月1日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-02",
            monthAndDay: "6月2日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-03",
            monthAndDay: "6月3日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-04",
            monthAndDay: "6月4日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-05",
            monthAndDay: "6月5日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-06",
            monthAndDay: "6月6日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-07",
            monthAndDay: "6月7日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-08",
            monthAndDay: "6月8日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-09",
            monthAndDay: "6月9日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-10",
            monthAndDay: "6月10日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-11",
            monthAndDay: "6月11日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-12",
            monthAndDay: "6月12日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-13",
            monthAndDay: "6月13日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-14",
            monthAndDay: "6月14日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-15",
            monthAndDay: "6月15日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-16",
            monthAndDay: "6月16日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-17",
            monthAndDay: "6月17日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-18",
            monthAndDay: "6月18日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-19",
            monthAndDay: "6月19日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-20",
            monthAndDay: "6月20日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-21",
            monthAndDay: "6月21日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-22",
            monthAndDay: "6月22日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-23",
            monthAndDay: "6月23日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-24",
            monthAndDay: "6月24日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-25",
            monthAndDay: "6月25日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-26",
            monthAndDay: "6月26日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-27",
            monthAndDay: "6月27日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-28",
            monthAndDay: "6月28日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-29",
            monthAndDay: "6月29日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
          {
            day: "2025-06-30",
            monthAndDay: "6月30日",
            onTimeTaskNum: 0,
            totalTaskNum: 0,
            planFinishRate: 0,
          },
        ],
        oeeDataAnalysis: [
          {
            day: "2025-06-01",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-02",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-03",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-04",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-05",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-06",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-07",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-08",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-09",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-10",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-11",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-12",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-13",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-14",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-15",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-16",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-17",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-18",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-19",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-20",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-21",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-22",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-23",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-24",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-25",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-26",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-27",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-28",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-29",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
          {
            day: "2025-06-30",
            oeeVO: {
              ea: 0,
              ep: 0,
              eq: 0,
              oee: 0,
              teep: 0,
            },
          },
        ],
      };
      this.taskProgress = res.data.content.taskProgress
        ? res.data.content.taskProgress
        : {};
      this.efficiencyTrends = res.data.content.efficiencyTrends;
      this.machineOverviews = res.data.content.machineOverviews;
      this.startOverviews = res.data.content.startOverviews;
      this.taskInfos = res.data.content.taskInfos;
      this.waitProdNum = res.data.content.waitProdNum;
      this.oeeDataAnalysis = res.data.content.oeeDataAnalysis;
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
    .Tab_YMD {
      width: 100%;
      display: flex;
      > div {
        width: 0.45rem;
        height: 0.32rem;
        border: 0.01rem solid #406291;
        line-height: 0.32rem;
        text-align: center;
        font-weight: bold;
        font-size: 0.18rem;
        background: linear-gradient(180deg, #fff, #7cb8ff);
        -webkit-background-clip: text; /*将设置的背景颜色限制在文字中*/
        -webkit-text-fill-color: transparent; /*给文字设置成透明*/
        cursor: pointer;
        &:nth-child(1) {
          border-top-left-radius: 0.02rem;
          border-bottom-left-radius: 0.02rem;
        }
        &:nth-child(2) {
          border-left: 0;
          border-right: 0;
        }
        &:nth-child(3) {
          border-top-right-radius: 0.02rem;
          border-bottom-right-radius: 0.02rem;
        }
      }
      .YMD_Active {
        -webkit-text-fill-color: unset;
        background: rgba(15, 59, 105, 0.5);
        color: rgb(185, 255, 255);
        border: 0.01rem solid #1cc5fd !important;
      }
    }
  }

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
      padding: 0 0.4rem;
      // display: flex;
      // justify-content: space-between;
      // box-sizing: border-box;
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
          .Item_title_R {
            position: absolute;
            right: 0.02rem;
            width: 1.6rem;
            height: 0.3rem;
            line-height: 0.3rem;
            background: rgba(30, 195, 255, 0.2);
            border-radius: 0.01rem;
            border: 0.01rem solid #1cc5fd;
            font-weight: bold;
            font-size: 0.16rem;
            color: #ffffff;
            text-shadow: 0 0 0.03rem rgba(28, 197, 253, 0.72);
            top: 50%;
            transform: translateY(-50%);
            text-align: center;
          }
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
        width: 5.51rem;
        height: 100%;
        border: 0.01rem solid;
        border-image: linear-gradient(180deg, #050b23, #214a8e) 1 1;
        box-sizing: border-box;
        padding: 0 0.09rem;
      }
      .Centent_C {
        margin-top: 0.01rem;
        width: 7.04rem;
        .item_status {
          display: flex;
          justify-content: space-around;
          margin: 0.2rem 0;
          .item_status_banner {
            width: 1.25rem;
            height: 1.25rem;
            background: url("~@/assets/images/KanBan/titleBanner.png") no-repeat;
            background-size: 100% 100%;
            background-position: center;
            display: flex;
            flex-direction: column;
            align-items: center;
            .status_banner_title {
              font-size: 0.16rem;
              color: #fff;
              font-weight: bold;
              height: 0.38rem;
              line-height: 0.38rem;
            }
            .status_banner_num {
              font-size: 0.6rem;
            }
          }
        }
      }
      .Left_item {
        width: 100%;
        display: flex;
        flex-direction: column;
        .ChartVal {
          width: 100%;
          height: 94%;
        }
        .ChartsTow {
          width: 100%;
          display: flex;
          padding: 0 0.19rem 0 0.32rem;
          .ChartS {
            width: 50%;
            .ChartSContent {
              height: 100%;
            }

            .ChartS_Bom {
              display: flex;
              justify-content: space-between;
              align-items: center;
              .Line {
                width: 0.01rem;
                height: 0.41rem;
                background: rgba(255, 255, 255, 0.4);
              }
              .ChartS_Bom_L {
                display: flex;
                flex-direction: column;
                .ChartS_Bom_L_T {
                  font-weight: bold;
                  font-size: 0.28rem;
                  color: #ffffff;
                  line-height: 1;
                  text-align: center;
                  margin-left: 0.05rem;
                }
                .ChartS_Bom_L_B {
                  display: flex;
                  align-items: center;
                  line-height: 1;
                  img {
                    margin-right: 0.05rem;
                  }
                  div {
                    margin-top: 0.03rem;
                    font-size: 0.15rem;
                    font-weight: bold;
                    color: #ffffff;
                  }
                }
              }
            }
          }
        }
        .ChartValOne {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          .ChartVal_Border {
            width: 100%;
            height: 89%;
            background: url("~@/assets/images/KanBan/kanban_icon31@2x.png")
              no-repeat;
            background-size: 100% 100%;
            background-position: center;
            // background: linear-gradient(
            //   180deg,
            //   rgba(48, 111, 255, 0) 0%,
            //   rgba(48, 111, 255, 0.35) 100%
            // );
            // border: 0.01rem solid rgba(48, 111, 255, 0.24);
            padding: 0.1rem 0.14rem;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            .Border_Top {
              width: 100%;
              display: flex;
              align-items: center;

              justify-content: space-between;
              // padding: 0 0.2rem;
              div {
                font-weight: bold;
                font-size: 0.3rem;
                color: #fff;
              }
              .Border_Top_Suna {
                display: flex;
                align-items: center;
              }
              .Border_Top_title {
                width: 1.63rem;
                height: 0.4rem;
                background: url("~@/assets/images/KanBan/kanban_icon32@2x.png")
                  no-repeat;
                background-size: 100% 100%;
                background-position: center;
                text-align: center;
                line-height: 0.4rem;
                font-weight: bold;
                font-size: 0.23rem;
                color: #ffffff;
                margin-right: 0.28rem;
              }
            }
            .Border_Bom {
              width: 100%;
              display: flex;
              justify-content: space-between;
              align-items: center;
              .Border_Bom_item {
                width: 1.46rem;
                height: 0.79rem;
                background: rgba(31, 198, 255, 0.12);
                display: flex;
                align-items: center;
                justify-content: center;
                clip-path: polygon(
                  0.15rem 0,
                  100% 0,
                  100% 0,
                  100% 100%,
                  0 100%,
                  0 100%,
                  0 calc(100% - 0.15rem),
                  0 0.15rem
                );
                .Bom_item_val {
                  display: flex;
                  flex-direction: column;
                  align-items: center;
                  justify-content: center;
                  span {
                    font-weight: 400;
                    font-size: 0.19rem;
                    color: #ffffff;
                    line-height: 1;
                    margin-top: 0.04rem;
                  }
                  div {
                    line-height: 1;
                    margin-top: 0.08rem;
                    font-weight: bold;
                    font-size: 0.26rem;
                    color: #1fc6ff;
                  }
                }
              }
            }
          }
        }
      }
      .Left_One {
        height: 25%;
      }
      .Left_Tow {
        height: 26%;
      }
      .Left_Three {
        height: 49%;
      }
    }
    .ChartsList_title {
      width: 100%;
      display: flex;
      align-items: center;
      .title_name {
        font-size: 0.15rem;
        font-weight: bold;
        color: #e5f9ff;
        margin: 0 0.04rem;
      }
      .title_line {
        flex: 1;
        height: 0.01rem;
        background: #072a50;
        margin-right: 0.04rem;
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
