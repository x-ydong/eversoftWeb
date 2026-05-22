<template>
  <div class="MonitorCont">
    <div class="MonitorContHeader">
      <MonitorHeader
        :machine-list="MachineAll"
        :machine-data="OnceMachine"
        @HeadClick="ModuleClick"
      />
    </div>
    <div class="MonitorCont_Bom">
      <!-- 上边 -->
      <div class="ContTop">
        <!-- 上左 -->
        <div class="ContTop_L">
          <div class="ContTop_L_Item">
            <div class="ItemOne">
              <div class="ItemOne_Title">
                <div class="Title_L">实时产量</div>
                <div class="Title_R">
                  <div
                    style="font-size: 0.3rem; font-weight: bold; color: #1d2129"
                  >
                    1600张
                  </div>
                  <div style="font-size: 0.18rem; color: #4e5969">/小时</div>
                </div>
              </div>

              <div class="charts-box">
                <TopItemOne />
              </div>
            </div>
          </div>
          <div class="ContTop_L_Item">
            <TopItemTwo />
          </div>
        </div>
        <!-- 上中 -->
        <div class="ContTop_C">
          <img
            src="@/assets/images/ipmProduction/Mask group@2x.png"
            style="width: 100%; height: 100%; object-fit: fill"
            alt=""
          >
          <!-- <video
            autoplay
            muted
            id="myVideo"
            ref="VideoMach"
            :controls="false"
            style="width: 100%; height: 100%; object-fit: fill"
            loop
            src="@/assets/machineMp4/232.webm"
            :enable-play-gesture="false"
            type="video/mp4"
          ></video> -->
          <!-- <div class="ContTop_C_Btn">数字孪生</div> -->
        </div>
        <!-- 上右 -->
        <div class="ContTop_R">
          <div class="TopItemR">
            <div class="TopItemR_Item">
              <div class="flex justify-between p-4 bg-gray-100" style="display: flex; flex-direction: row;justify-content: space-between;">
                <span>速度变化曲线</span>
                <span style="font-size: 0.18rem; color: #000000;font-weight: normal;cursor: pointer">查看其他<i class="el-icon-arrow-right"></i></span>
              </div>
              <div style="flex: 1">
                <SpeedChart class-name="TtReftEcharts" :chart-data="StatusList" />
              </div>
            </div>
            <div class="TopItemR_Item">
              <span>开关机待机曲线</span>
              <div style="flex: 1">
                <OnOffChart class-name="BtReftEcharts" :chart-data="StatusList" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- 下边 -->
      <div class="ContBom">
        <!-- 上左 -->
        <div class="ContBom_L">
          <div class="BomItemL">
            <div class="BomItemL_Title">设备负载</div>
            <div class="charts-box" style="flex: 1">
              <BomItemL class-name="jiuyuanCharts" :chart-data="{}" />
            </div>
          </div>
        </div>
        <!-- 上中 -->
        <div class="ContBom_C">
          <div v-for="(item, index) in IconList" :key="index" class="IconItem">
            <img
              :src="item.url"
              style="width: 0.83rem; height: 0.83rem"
              alt=""
            >
            <div
              style="
                font-size: 0.22rem;
                color: #4e5969;
                line-height: 1;
                margin-top: 0.21rem;
              "
            >
              {{ item.name }}
            </div>
            <div style="font-size: 0.3rem; color: #1d2129">
              {{ item.val }}
            </div>
          </div>
        </div>
        <!-- 上右 -->
        <div class="ContBom_R">
          <BomItemR />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import MonitorHeader from './module/MonitorHeader.vue'
import TopItemOne from './module/TopItemOne.vue'
import TopItemTwo from './module/TopItemTwo.vue'
import BomItemL from './module/BomItemL.vue'
import BomItemR from './module/BomItemR.vue'
import * as HomeApi from '@/api/ipmProduction/home.js'
import SpeedChart from './module/EchartsList/SpeedChart.vue'
import OnOffChart from './module/EchartsList/OnOffChart.vue'
import { buttonDataPermission } from '@/utils/permission'

export default {
  components: {
    SpeedChart,
    OnOffChart,
    MonitorHeader,
    TopItemOne,
    TopItemTwo,
    BomItemL,
    BomItemR
  },
  data() {
    return {
      // 选中工艺类型
      groupType: '',
      // 选择设备
      machineData: {},
      // 工艺类型
      groupTypeList: [
        {
          label: '印前',
          value: 'PREPRESS',
          permissions: 'planpre:begin'
        },
        {
          label: '切纸',
          value: 'CUTTING',
          permissions: 'plancut:begin'
        },
        {
          label: '印刷',
          value: 'PRINT',
          permissions: 'planprint:begin'
        },
        {
          label: '印后',
          value: 'POSTPRINT',
          permissions: 'planafter:begin'
        },
        {
          label: '成型',
          value: 'FORMING',
          permissions: 'molding:begin'
        }
      ],
      // 对应工序下设备
      machineList: [],
      StatusList: {
        speedVOList: [],
        onOffVOList: []
      },
      IconList: [
        {
          name: '工作电压',
          val: '220V-250V',
          url: require('@/assets/images/ipmProduction/Middle/gzdy.svg')
        },
        {
          name: '吸盘压力',
          val: '300Pa',
          url: require('@/assets/images/ipmProduction/Middle/xpyl.svg')
        },
        {
          name: '平均速率',
          val: '35',
          url: require('@/assets/images/ipmProduction/Middle/pjsl.svg')
        },
        {
          name: '表面张力',
          val: '1000',
          url: require('@/assets/images/ipmProduction/Middle/bmzl.svg')
        }
      ],
      OnceMachine: {},
      MachineAll: []
    }
  },
  created() {
    setInterval(() => {
      const Num = Math.floor(Math.random() * 3)
      const Num2 = Math.floor(Math.random() * 100)

      this.StatusList.onOffVOList =
        Num === 0 ? '待机' : Num === 1 ? '运行' : '关机'
      this.StatusList.speedVOList = Num2
    }, 10000)
  },
  methods: {
    /**
     * 详情页的点击事件
     * */
    ModuleClick(val, e) {
      switch (val) {
        case '设备筛选任务下拉':
          this.$bus.$emit('MachineBox', val)

          break
      }
    },
    // 查询锁定设备
    async GetLockMachine() {
      const res = await HomeApi.queryLockMachine()
      if (res.success) {
        if (res.data.content) {
          this.OnceMachine = res.data.content
        } else {
          const MachineCopy = JSON.parse(JSON.stringify(this.MachineAll))
          this.OnceMachine = MachineCopy[0]
        }
      }
    },

  }
}
</script>

<style lang="scss" scoped>
.MonitorCont {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 0.15rem 0.22rem;
  box-sizing: border-box;

  .MonitorContHeader {
    width: 100%;
  }

  .MonitorCont_Bom {
    width: 100%;
    height: calc(100% - 0.85rem);
    display: flex;
    flex-direction: column;
    justify-content: space-between;

    .ContTop {
      width: 100%;
      height: 68%;
      display: flex;
      justify-content: space-between;

      .ContTop_L {
        width: 5rem;
        height: 100%;
        display: flex;
        flex-direction: column;
        justify-content: space-between;

        .ContTop_L_Item {
          width: 100%;
          height: 48.2%;
          background: #fff;
        }
      }

      .ContTop_C {
        width: 8.36rem;
        height: 100%;
        background: #fff;
        position: relative;

        .ContTop_C_Btn {
          position: absolute;
          left: 0.2rem;
          top: 0.3rem;
          width: 1.85rem;
          height: 0.56rem;
          background: rgba(0, 0, 0, 0.2);
          border-radius: 0.7rem;
          font-size: 0.3rem;
          font-weight: bold;
          color: #ffffff;
          text-align: center;
          line-height: 0.56rem;
        }
      }

      .ContTop_R {
        width: 5rem;
        height: 100%;
        background: #fff;
      }
    }

    .ContBom {
      width: 100%;
      height: 30%;
      display: flex;
      justify-content: space-between;

      .ContBom_L {
        width: 5rem;
        height: 100%;
        background: #fff;
      }

      .ContBom_C {
        width: 8.36rem;
        height: 100%;
        background: #fff;
        padding: 0.27rem 0.82rem 0.23rem 0.47rem;
        box-sizing: border-box;
        display: flex;

        .IconItem {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }
      }

      .ContBom_R {
        width: 5rem;
        height: 100%;
        background: #fff;
      }
    }
  }
}
.ItemOne {
  width: 100%;
  height: 100%;
  padding: 0.2rem;
  box-sizing: border-box;

  .ItemOne_Title {
    width: 100%;
    display: flex;
    justify-content: space-between;

    .Title_L {
      font-size: 0.22rem;
      font-weight: bold;
      color: #1d2129;
    }

    .Title_R {
      display: flex;
      align-items: baseline;
    }
  }

  .charts-box {
    width: 100%;
    height: calc(100% - 0.4rem);
  }
}
.TopItemR {
  width: 100%;
  height: 100%;
  padding: 0.2rem;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;

  .TopItemR_Item {
    width: 100%;
    height: 50%;
    display: flex;
    flex-direction: column;

    span {
      font-size: 0.22rem;
      font-weight: bold;
      color: #1d2129;
    }

    .charts-box {
      width: 100%;
      height: 110%;
    }
  }
}
.BomItemL {
  width: 100%;
  height: 100%;
  padding: 0.2rem 0 0 0.2rem;
  box-sizing: border-box;
  display: flex;

  .BomItemL_Title {
    font-size: 0.22rem;
    font-weight: bold;
    color: #000000;
  }
}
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
</style>
