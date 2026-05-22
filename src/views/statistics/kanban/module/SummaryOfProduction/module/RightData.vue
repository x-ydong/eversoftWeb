<template>
  <div class="index">
    <vueSeamless :data="tableData" :class-option="defaultOption">
      <!-- 内容 -->
      <div class="Item" v-for="(item, index) in tableData" :key="index">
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
        <div class="itemIcon">
          <div class="IconBanner Icon2">{{ item.zhunbeishichang }}</div>
          <div class="IconText">准备时长</div>
        </div>
        <div class="itemIcon">
          <div class="IconBanner Icon3">{{ item.zhunbeishichang }}</div>
          <div class="IconText">待机时长</div>
        </div>
        <!-- 年月日产量 -->
        <div class="itemRight">
          <div class="itemNum">
            <div class="itemNum_T">
              今日产量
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
              本周产量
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
              本月产量
              <img
                style="width: 0.07rem; height: 0.17rem; margin-left: 0.1rem"
                src="~@/assets/images/KanBan/kanban_icon205.png"
                alt=""
              />
            </div>
            <div class="itemNum_B">{{ item.number }}</div>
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
        },
        {
          id: 2,
          zhuantai: "待机",
          gongzuoshichang: "7H",
          zhunbeishichang: "2H",
          name: "海德堡四色印刷机",
          zhanbi: 60,
          number: "6599666",
        },
        {
          id: 3,
          zhuantai: "运行",
          gongzuoshichang: "7H",
          zhunbeishichang: "2H",
          name: "海德堡四色印刷机",
          zhanbi: 89,
          number: "6599666",
        },
        {
          id: 4,
          zhuantai: "待机",
          gongzuoshichang: "7H",
          zhunbeishichang: "2H",
          name: "海德堡四色印刷机",
          zhanbi: 60,
          number: "6599666",
        },
        {
          id: 5,
          zhuantai: "运行",
          gongzuoshichang: "7H",
          zhunbeishichang: "2H",
          name: "海德堡四色印刷机",
          zhanbi: 89,
          number: "6599666",
        },
        {
          id: 6,
          zhuantai: "待机",
          gongzuoshichang: "7H",
          zhunbeishichang: "2H",
          name: "海德堡四色印刷机",
          zhanbi: 60,
          number: "6599666",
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
        limitMoveNum: 6, // 开始无缝滚动的数据量 this.dataList.length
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
    height: 1.25rem;
    display: flex;
    background: url("~@/assets/images/KanBan/kanban_banner23.png") no-repeat;
    background-size: 100% 100%;
    background-position: center;
    margin-top: 0.1rem;
    box-sizing: border-box;
    padding: 0.2rem;
    align-items: center;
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
    margin-left: 0.38rem;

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
  }
  .itemNum {
    display: flex;
    flex-direction: column;
    margin-left: 0.38rem;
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
