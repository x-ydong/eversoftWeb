<template>
  <div class="PerformanceIndex">
    <div class="PIndex_Header">
      <PerHeader @getMachineId="getMachineId"/>
    </div>
    <div class="PIndex_Content">
      <!-- 左 -->
      <div class="PIndex_L">
        <!-- 左上 -->
        <div class="PIndex_L_T">
          <PerItemOne :user-list="ActiveUser" @ModuleClick="HandClick"/>
          <!-- 绩效中心 -->
          <div v-if="UserSelectShow" class="UserSelect">
            <div
              v-for="(item, index) in allPeoples"
              :key="index"
              :class="
                ActiveUser.userId === item.id
                  ? 'UserItem UserActive'
                  : 'UserItem'
              "
              @click="HandClick('选中人员', item)"
            >
              {{ item.username }}
            </div>
          </div>
        </div>
        <!-- 左下 -->
        <div class="PIndex_L_B">
          <PerItemTwo :from-data="TableList"/>
        </div>
      </div>
      <!-- 中 -->
      <div class="PIndex_C">
        <div class="P_Middle">
          <div class="PMiddle_title">
            个人产量
            <i
              class="el-icon-arrow-right"
              style="margin-left: 0.08rem; font-size: 0.18rem; font-weight: 700"
            />
          </div>
          <div class="charts-box">
            <PerItemMiddle class-name="PerOneEcharts" :chart-data="MiddleList"/>
            <!-- <qiun-data-charts
              type="column"
              :opts="opts"
              :loadingType="0"
              :chartData="chartData"
            /> -->
          </div>
          <!-- 产量工时 -->
          <div class="PMiddle_Bom">
            <div class="PMiddle_BomItem">
              <div class="BomItem">
                <div class="Title">{{ this.activeDate }}合计产量</div>
                <div class="Number">
                  {{ MiddleList[0].合计产量 }}
                  <div class="DW">件</div>
                </div>
              </div>
              <div class="BomItem">
                <div class="Title">{{ this.activeDate }}合计工时</div>
                <div class="Number">
                  {{ MiddleList[0].合计工时 }}
                  <div class="DW">时</div>
                </div>
              </div>
            </div>
            <div class="PMiddle_BomItem">
              <div class="BomItem">
                <div class="Title">今日产量</div>
                <div class="Number">
                  {{ MiddleList[0].今日产量 }}
                  <div class="DW">件</div>
                </div>
              </div>
              <div class="BomItem">
                <div class="Title">今日工时</div>
                <div class="Number">
                  {{ MiddleList[0].今日工时 }}
                  <div class="DW">时</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- 右 -->
      <div class="PIndex_R">
        <div class="PIndexR_Top">
          <div class="PerThree">
            <div class="PerThree_title">
              产量走势图
              <i
                class="el-icon-arrow-right"
                style="
                  margin-left: 0.08rem;
                  font-size: 0.18rem;
                  font-weight: 700;
                "
              />
            </div>
            <div class="charts-box">
              <PerItemThree class-name="PerTwoEcharts" :chart-data="xiaozu"/>
            </div>
          </div>
        </div>
        <div class="PIndexR_Bom">
          <PerItemFour :activeDate="activeDate" :salary-list="totalSalary"/>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import PerHeader from './module/PerHeader.vue'
import PerItemOne from './module/PerItemOne.vue'
import PerItemTwo from './module/PerItemTwo.vue'
import PerItemMiddle from './module/PerItemMiddle.vue'
import PerItemThree from './module/PerItemThree.vue'
import PerItemFour from './module/PerItemFour.vue'
import * as PerApi from '@/api/production/mes-performance.js'
import {
  queryReportWorkUser,
} from '@/api/production/plan'
import {getByUserId, queryPieceworkWage} from "../../../../../api/production/mes-performance";

export default {
  components: {
    PerHeader,
    PerItemOne,
    PerItemTwo,
    PerItemMiddle,
    PerItemThree,
    PerItemFour
  },
  data() {
    return {
      Loading: true,
      UserSelectShow: false,
      UserList: [],
      ActiveUser: {},
      TableList: [],
      MiddleList: [
        {
          合计产量: 0,
          合计工时: 0,
          今日产量: 0,
          今日工时: 0,
        }
      ],
      totalSalary: [{
        计件工资: 0,
        计时工资: 0,
        合计工资: 0,
      }]
      ,
      allPeoples: [],
      UserListCopy: [],
      // 工资明细数据组的序号
      jixiaoLength: 0,
      // 个人产量
      gerenLength: 0,
      // 小组产量
      xiaozhuLength: 0,
      // 合计薪资
      hejiLength: 0,
      // 小组产量集合
      xiaozu: [],
      machineRow: {},
      activeDate: '',
      deptList: [],
      jobList: [],
      dateRange: [],
    }
  },
  created() {
    this.getJob()
    this.getDept()
  },
  methods: {
    async performanceCenter() {
      console.log(this.ActiveUser, 'this.ActiveUser')
      let params = {
        peopleId: this.ActiveUser.userId,
        type: this.dateType === 'WEEK' ? '周' : this.dateType === 'MONTH' ? '月' : '年',
      }
      const res = await PerApi.performanceCenter(params)
      if (res.success) {
        console.log(res.data.content, 'res.data.content')
        this.TableList = res.data.content.工资明细
        this.MiddleList = res.data.content.个人产量
        this.xiaozu = res.data.content.个人产量
        this.totalSalary = res.data.content.个人产量
      }
    },
    async getJob() {
      const res = await PerApi.getJob()
      if (res.success) {
        this.jobList = res.data.content
      }
    },
    async getDept() {
      const res = await PerApi.getDept()
      if (res.success) {
        this.deptList = res.data.content
      }
    },
    getMachineId(data, date, dateType) {
      this.dateRange = date
      this.dateType = dateType
      this.activeDate = dateType === 'WEEK' ? '周' : dateType === 'MONTH' ? '月' : '年'
      this.machineRow = data
      this.queryReportWorkUser()
      // this.queryPieceworkWage(date)
    },
    async queryReportWorkUser() {
      const res = await queryReportWorkUser(
        this.machineRow.id,
      )
      if (res.success) {
        this.allPeoples = res.data.content
        await this.getAllUser(this.allPeoples[0].id)
      }
    },
    // async queryPieceworkWage(date) {
    //   const res = await queryPieceworkWage(
    //     {current:1,size:99999,startDate:date[0],endDate:date[1],blurry:this.ActiveUser.name},
    //   )
    //   if (res.success) {
    //     this.allWage = res.data.content
    //     console.log(this.allWage, 'this.allWage')
    //     this.totalSalary.weekPieceSalary = 0
    //     this.totalSalary.weekTimeSalary = 0
    //     this.totalSalary.weekTotalSalary = 0
    //     this.allWage.forEach((item) => {
    //         this.totalSalary.weekPieceSalary += item.wages
    //         this.totalSalary.weekTimeSalary +=item.timeSalary
    //         this.totalSalary.weekTotalSalary += item.wagesTotal
    //     })
    //   }
    // },
    async getAllUser(id) {
      const res = await PerApi.getByUserId(
        id
      )
      if (res.success) {
        this.ActiveUser = res.data.content
        this.jobList.forEach((item) => {
          if (item.key === res.data.content.jobId) {
            this.ActiveUser.jobName = item.label
          }
        })
        this.deptList.forEach((item) => {
          if (item.key === res.data.content.deptId) {
            this.ActiveUser.deptName = item.label
          }
        })
        console.log(this.ActiveUser, 'this.ActiveUser')
        // await this.queryPieceworkWage(this.dateRange)
        await this.performanceCenter()
      }
    },
    async HandClick(text, item) {
      console.log(text, item);
      if (text === '选中人员') {
        await this.getAllUser(item.id)
      }
      this.UserSelectShow = !this.UserSelectShow
    }
  }
}
</script>

<style lang="scss" scoped>
.PerformanceIndex {
  width: 100%;
  height: 100%;
  padding: 0.2rem;
  box-sizing: border-box;

  .PIndex_Header {
    width: 100%;
  }

  .PIndex_Content {
    width: 100%;
    height: calc(100% - 0.58rem);
    display: flex;
    justify-content: space-between;

    .PIndex_L {
      width: 4.55rem;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;

      .PIndex_L_T {
        width: 100%;
        height: 31%;
        background: #fff;
        position: relative;

        ::-webkit-scrollbar {
          display: block;
          width: 0.03rem !important;
          height: 0.03rem !important;
          -webkit-appearance: auto !important;
          background: #d9d9d9;
          overflow: auto !important;
        }

        ::-webkit-scrollbar-thumb {
          box-shadow: inset 0 0 0.03rem rgba(0, 0, 0, 0.2) !important;
          background-color: #b9b9b9 !important;
        }

        ::-webkit-scrollbar-track {
          border-radius: 0.03rem !important;
          background-color: #fff !important;
        }

        .UserSelect {
          position: absolute;
          right: -0.5rem;
          top: 0.64rem;
          display: flex;
          flex-direction: column;
          background: #ffffff;
          box-shadow: 0 0 0.12rem 0 rgba(0, 0, 0, 0.12);
          border-radius: 0.04rem;
          border: 0.01rem solid #e4e7ed;
          font-size: 0.3rem;
          color: #86909c;
          z-index: 99;
          max-height: 2.5rem;
          overflow-y: scroll;

          .UserItem {
            display: flex;
            align-items: center;
            padding: 0.11rem 0.82rem;
            cursor: pointer;

            &:hover {
              background: #ecf5ff;
              color: #409eff;
            }
          }

          .UserActive {
            background: #ecf5ff;
            color: #409eff;
          }
        }
      }

      .PIndex_L_B {
        width: 100%;
        height: 67%;
        background: #fff;
      }
    }

    .PIndex_C {
      width: 8.22rem;
      background: #fff;
    }

    .PIndex_R {
      width: 5.59rem;
      display: flex;
      flex-direction: column;
      justify-content: space-between;

      .PIndexR_Top {
        width: 100%;
        height: 53%;
        background: #fff;
      }

      .PIndexR_Bom {
        width: 100%;
        height: 45%;
        background: #fff;
      }
    }
  }
}

.P_Middle {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 0.2rem;
  box-sizing: border-box;
  justify-content: space-between;

  .PMiddle_title {
    font-size: 0.22rem;
    font-weight: bold;
    color: #1d2129;
    display: flex;
    align-items: center;
    line-height: 1;
    margin-bottom: 0.16rem;
  }

  .charts-box {
    flex: 1;
  }

  .PMiddle_Bom {
    width: 100%;
    display: flex;
    justify-content: space-between;
    margin-top: 0.5rem;

    .PMiddle_BomItem {
      display: flex;

      .BomItem {
        display: flex;
        flex-direction: column;
        margin-right: 0.23rem;

        .Title {
          font-size: 0.22rem;
          color: #4e5969;
        }

        .Number {
          font-size: 0.46rem;
          font-weight: bold;
          color: #1d2129;
          display: flex;
          align-items: baseline;

          .DW {
            font-size: 0.16rem;
            color: #86909c;
            margin-left: 0.04rem;
          }
        }
      }
    }
  }
}

.PerThree {
  width: 100%;
  height: 100%;
  padding: 0.2rem;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;

  .charts-box {
    flex: 1;
    width: 100%;
  }

  .PerThree_title {
    font-size: 0.22rem;
    font-weight: bold;
    color: #1d2129;
    display: flex;
    align-items: center;
    line-height: 1;
    margin-bottom: 0.16rem;
  }
}
</style>
