<template>
  <div class="index">
    <vueSeamless :data="tableData" :class-option="defaultOption">
      <!-- 内容 -->
      <div class="Item" v-for="(item, index) in tableData" :key="index">
        <div class="Item_T">
          <img
            v-if="item.zhuantai == '运行'"
            style="width: 0.74rem; height: 0.74rem"
            src="~@/assets/images/KanBan/kanban_icon200.png"
            alt=""
          />
          <img
            v-else
            style="width: 0.74rem; height: 0.74rem"
            src="~@/assets/images/KanBan/kanban_icon201.png"
            alt=""
          />
          <!-- 设备名称 以及占比 -->
          <div class="itemName">
            <div class="itemName_txt">{{ item.name }}</div>
            <div class="progress-container">
              <div
                class="progress-bar"
                :style="{
                  width: item.zhanbi + '%',
                  background: item.zhuantai == '运行' ? '#06F7A1' : '#e7a808',
                }"
              >
                <div class="progress-strips"></div>
              </div>
            </div>
            <!-- 底部提示 -->
            <div style="color: #cdcfd3; font-size: 0.16rem">
              {{ `工作时长占比：${item.zhanbi}%` }}
            </div>
          </div>
          <!-- 三个icon -->
          <div class="itemIcon">
            <div class="IconBanner Icon1">{{ item.gongzuoshichang }}</div>
            <div class="IconText">工作时长</div>
          </div>
          <!-- <div class="itemIcon">
            <div class="IconBanner Icon2">{{ item.zhunbeishichang }}</div>
            <div class="IconText">准备时长</div>
          </div>
          <div class="itemIcon">
            <div class="IconBanner Icon3">{{ item.zhunbeishichang }}</div>
            <div class="IconText">待机时长</div>
          </div> -->
          <!-- 年月日产量 -->
          <div class="itemRight">
            <div class="itemNum">
              <div class="itemNum_T">
                理论产量
                <img
                  style="width: 0.07rem; height: 0.17rem; margin-left: 0.1rem"
                  src="~@/assets/images/KanBan/kanban_icon205.png"
                  alt=""
                />
              </div>
              <div class="itemNum_B">{{ item.number }}</div>
            </div>
            <div class="itemNum">
              <div class="itemNum_T">
                实际产量
                <img
                  style="width: 0.07rem; height: 0.17rem; margin-left: 0.1rem"
                  src="~@/assets/images/KanBan/kanban_icon205.png"
                  alt=""
                />
              </div>
              <div class="itemNum_B">{{ item.number }}</div>
            </div>
            <div class="itemNum">
              <div class="itemNum_T">
                排产数
                <img
                  style="width: 0.07rem; height: 0.17rem; margin-left: 0.1rem"
                  src="~@/assets/images/KanBan/kanban_icon205.png"
                  alt=""
                />
              </div>
              <div class="itemNum_B">6</div>
            </div>
          </div>
          <!-- 工单信息 -->
          <div class="BOInfo">
            <div class="flex">
              <div>{{ `当前工单：W20241226001` }}</div>
              <div
                :class="
                  item.codeStatus == '生产中'
                    ? 'BlueCard Card'
                    : item.codeStatus == '加急'
                    ? 'redCard Card'
                    : 'yellowCard Card'
                "
              >
                {{ item.codeStatus }}
              </div>
            </div>
            <div class="flex">
              <div>状态：</div>
              <div style="color: #00e324">正常</div>
            </div>
            <div>{{ `计划生产时间：2024/12/26 22:15 -2024-/12/30` }}</div>
          </div>
        </div>
        <div class="Item_B">
          <!-- 时间线 -->
          <div class="TimeLine">
            <div class="TimeTex">0:00</div>
            <div class="interval"></div>
            <div class="TimeTex">6:00</div>
            <div class="interval"></div>
            <div class="TimeTex">12:00</div>
            <div class="interval"></div>
            <div class="TimeTex">18:00</div>
            <div class="interval"></div>
            <div class="TimeTex">24:00</div>
          </div>
          <!-- 单号 -->
          <div class="CodeLine">
            <div class="Line CodeActive" style="width: 54%">W20241226001</div>
            <div class="Line NotActive" style="width: 30%">W20241226002</div>
            <div class="Line NotActive" style="width: 16%">W20241226003</div>
          </div>
        </div>
      </div>
    </vueSeamless>
  </div>
</template>

<script>
import vueSeamless from "vue-seamless-scroll";
export default {
  data() {
    return {
      tableData: [
        {
          id: 1,
          zhuantai: "运行",
          gongzuoshichang: "7H",
          zhunbeishichang: "2H",
          name: "海德堡四色印刷机",
          zhanbi: 89,
          number: "6599666",
          codeStatus: "生产中",
        },
        {
          id: 2,
          zhuantai: "待机",
          gongzuoshichang: "7H",
          zhunbeishichang: "2H",
          name: "海德堡四色印刷机",
          zhanbi: 60,
          number: "6599666",
          codeStatus: "加急",
        },
        {
          id: 3,
          zhuantai: "运行",
          gongzuoshichang: "7H",
          zhunbeishichang: "2H",
          name: "海德堡四色印刷机",
          zhanbi: 89,
          number: "6599666",
          codeStatus: "挂起",
        },
        {
          id: 4,
          zhuantai: "运行",
          gongzuoshichang: "7H",
          zhunbeishichang: "2H",
          name: "海德堡四色印刷机",
          zhanbi: 89,
          number: "6599666",
          codeStatus: "生产中",
        },
        {
          id: 5,
          zhuantai: "运行",
          gongzuoshichang: "7H",
          zhunbeishichang: "2H",
          name: "海德堡四色印刷机",
          zhanbi: 89,
          number: "6599666",
          codeStatus: "生产中",
        },
      ],
    };
  },
  components: {
    vueSeamless,
  },
  computed: {
    defaultOption() {
      return {
        step: 1, // 数值越大速度滚动越快
        limitMoveNum: 5, // 开始无缝滚动的数据量 this.dataList.length
        hoverStop: true, // 是否开启鼠标悬停stop
        direction: 1, // 0向下 1向上 2向左 3向右
        openWatch: true, // 开启数据实时监控刷新dom
        singleHeight: 0, // 单步运动停止的高度(默认值0是无缝不停止的滚动) direction => 0/1
        singleWidth: 0, // 单步运动停止的宽度(默认值0是无缝不停止的滚动) direction => 2/3
        waitTime: 1000, // 单步运动停止的时间(默认值1000ms)
      };
    },
  },
};
</script>

<style lang="scss" scoped>
.index {
  width: 100%;
  height: 100%;
  overflow: hidden;
  .Item {
    width: 12.93rem;
    min-height: 1.6rem;
    display: flex;
    flex-direction: column;
    background: linear-gradient(270deg, #061330 0%, #050b23 100%);
    border: 0.01rem solid #1fc6ff;
    margin-top: 0.1rem;
    box-sizing: border-box;
    align-items: center;
    justify-content: space-between;
    .Item_T {
      width: 100%;
      display: flex;
      align-items: center;
      box-sizing: border-box;
      padding: 0.15rem 0.2rem;
    }
    .Item_B {
      width: 100%;
      display: flex;
      flex-direction: column;
      .TimeLine {
        display: flex;
        width: 100%;
        height: 0.21rem;
        line-height: 0.21rem;
        .TimeTex {
          width: 0.58rem;
          font-size: 0.17rem;
          color: #ffffff;
          text-align: center;
          background: #052045;
        }
        .interval {
          flex: 1;
          border-left: 0.02rem solid #000000;
          border-right: 0.02rem solid #000000;
          background: #052045;
        }
      }
      .CodeLine {
        width: 100%;
        display: flex;
        height: 0.31rem;
        line-height: 0.31rem;
        .Line {
          border-left: 0.02rem solid #000000;
          font-size: 0.17rem;
          box-sizing: border-box;

          text-align: center;
          &:first-child {
            border-left: 0;
          }
        }
        .CodeActive {
          color: #00e324;
          background: #063341;
        }
        .NotActive {
          color: #b8b8b8;
          background: #183052;
        }
      }
    }
  }
  .itemName {
    display: flex;
    flex-direction: column;
    margin-left: 0.17rem;
    .itemName_txt {
      font-weight: bold;
      font-size: 0.23rem;
      color: #ffffff;
    }
    .progress-container {
      width: 1.84rem; /* 调整为图片比例 */
      height: 0.16rem;
      background-color: #2c3e50;
      border-radius: 10px;
      overflow: hidden;
      position: relative;
      .progress-bar {
        height: 100%;
        //   background: #e7a808;
        transition: width 0.3s ease;
        position: relative;
      }

      .progress-strips {
        width: 100%;
        height: 100%;
        background: repeating-linear-gradient(
          116deg,
          /* 倾斜角度，45度模拟斜线 */ transparent 0,
          transparent 0.04rem,
          /* 条形宽度 */ currentColor 0.02rem,
          currentColor 0.08rem /* 条形间距 */
        );
        background-size: 100% 100%;
        opacity: 0.8; /* 增强立体感 */
      }

      .progress-label {
        position: absolute;
        top: -20px;
        left: 0;
        color: #fff;
        font-size: 12px;
      }
    }
  }
  .itemIcon {
    display: flex;
    flex-direction: column;
    margin-left: 0.3rem;

    .Icon1 {
      background: url("~@/assets/images/KanBan/kanban_icon204.png") no-repeat;
    }
    .Icon2 {
      background: url("~@/assets/images/KanBan/kanban_icon202.png") no-repeat;
    }
    .Icon3 {
      background: url("~@/assets/images/KanBan/kanban_icon203.png") no-repeat;
    }
    .IconBanner {
      width: 0.67rem;
      height: 0.55rem;
      background-size: 100% 100%;
      background-position: center;
      font-size: 0.19rem;
      color: #fff;
      display: flex;
      align-items: flex-end;
      line-height: 1;
      justify-content: center;
    }
    .IconText {
      font-size: 0.16rem;
      color: rgba($color: #fff, $alpha: 0.8);
      text-align: center;
    }
  }
  .itemRight {
    flex: 1;
    display: flex;
    justify-content: space-between;
    margin-left: 0.3rem;
  }
  .BOInfo {
    min-width: 3.85rem;
    font-size: 0.17rem;
    display: flex;
    flex-direction: column;
    color: #ffffff;
    line-height: 1.8;
    margin-left: 0.3rem;
    .flex {
      display: flex;
      align-items: center;
      .Card {
        width: 0.57rem;
        height: 0.23rem;
        border-radius: 0.02rem;
        font-weight: bold;
        font-size: 14px;
        color: #ffffff;
        text-align: center;
        line-height: 0.23rem;
        margin-left: 0.17rem;
      }
      .BlueCard {
        background: #1f6dff;
      }
      .redCard {
        background: #ff483d;
      }
      .yellowCard {
        background: #ff9a2e;
      }
    }
  }
  .itemNum {
    display: flex;
    flex-direction: column;
    .itemNum_T {
      display: flex;
      align-items: baseline;
      font-size: 0.18rem;
      color: #ffffff;
    }
    .itemNum_B {
      font-size: 0.4rem;
      color: #ffffff;
    }
  }
}
</style>
