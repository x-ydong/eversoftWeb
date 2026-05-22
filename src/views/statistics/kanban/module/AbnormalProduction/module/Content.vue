<template>
  <div class="Index">
    <!-- 超时未生产 -->
    <div class="Item_index" style="height: 43%">
      <!-- 标题 -->
      <div class="item_title">
        <img
          style="width: 0.09rem; height: 0.09rem"
          src="~@/assets/images/KanBan/kanban_Icon2-1.png"
          alt=""
        />
        <div>超时未生产</div>
        <img
          style="flex: 1; height: 0.02rem"
          src="~@/assets/images/KanBan/kanban_Icon2-2.png"
          alt=""
        />
        <img
          style="width: 0.07rem; height: 0.05rem"
          src="~@/assets/images/KanBan/kanban_Icon2-3.png"
          alt=""
        />
      </div>
      <!-- 内容 -->
      <div class="item_content item_content1">
        <vueSeamless
          :data="UnproducedCont"
          class="vueSeamless"
          :class-option="defaultOption1"
        >
          <!-- 列表 -->
          <div
            v-for="(item, index) in UnproducedCont"
            :key="index"
            class="item_content_item"
          >
            <!-- 名称 -->
            <div class="Content_title">
              <div class="NoText" style="max-width: 1rem">
                {{ item.workCode }}
              </div>
              <div class="NoText" style="max-width: 0.8rem">
                {{ `(${item.customerName})` }}
              </div>
              <div class="NoText" style="max-width: 1.3rem">
                {{ item.prodName }}
              </div>
            </div>
            <!-- 状态 -->
            <img
              style="width: 100%; height: 0.08rem"
              src="~@/assets/images/KanBan/kanban_Icon2-4.png"
              alt=""
            />
            <!-- 内容 -->
            <div class="item_status">
              <!-- 名称 -->
              <div class="item_box">
                <div class="NoText">{{ item.partName }}</div>
              </div>
              <!-- 工序 -->
              <div class="item_box1">
                <div class="NoText">{{ item.processName }}</div>
              </div>
              <div style="display: flex; align-items: center">
                <!-- 数量 -->
                <div style="width: 0.63rem; text-align: right">
                  {{ item.taskNum }}
                </div>
                <div class="gun">|</div>
                <!-- 时间 -->
                <div>{{ item.planEnd.split(" ")[0] }}</div>
              </div>
            </div>
          </div>
        </vueSeamless>
      </div>
    </div>
    <!-- 超时生产中 -->
    <div class="Item_index" style="height: 31%">
      <!-- 标题 -->
      <div class="item_title">
        <img
          style="width: 0.09rem; height: 0.09rem"
          src="~@/assets/images/KanBan/kanban_Icon2-1.png"
          alt=""
        />
        <div>超时生产中</div>
        <img
          style="flex: 1; height: 0.02rem"
          src="~@/assets/images/KanBan/kanban_Icon2-2.png"
          alt=""
        />
        <img
          style="width: 0.07rem; height: 0.05rem"
          src="~@/assets/images/KanBan/kanban_Icon2-3.png"
          alt=""
        />
      </div>
      <!-- 内容 -->
      <div class="item_content item_content1">
        <!-- 列表 -->
        <vueSeamless
          :data="InProductionCont"
          class="vueSeamless"
          :class-option="defaultOption2"
        >
          <div
            v-for="(item, index) in InProductionCont"
            :key="index"
            class="item_content_item"
          >
            <!-- 名称 -->
            <div class="Content_title">
              <div class="NoText" style="max-width: 1rem">
                {{ item.workCode }}
              </div>
              <div class="NoText" style="max-width: 0.8rem">
                {{ `(${item.customerName})` }}
              </div>
              <div class="NoText" style="max-width: 1.3rem">
                {{ item.prodName }}
              </div>
            </div>
            <!-- 状态 -->
            <img
              style="width: 100%; height: 0.08rem"
              src="~@/assets/images/KanBan/kanban_Icon2-4.png"
              alt=""
            />
            <!-- 内容 -->
            <div class="item_status">
              <!-- 名称 -->
              <div class="item_box">
                <div class="NoText">{{ item.partName }}</div>
              </div>
              <!-- 工序 -->
              <div class="item_box1">
                <div class="NoText">{{ item.processName }}</div>
              </div>
              <div style="display: flex; align-items: center">
                <!-- 数量 -->
                <div style="width: 0.63rem; text-align: right">
                  {{ item.taskNum }}
                </div>
                <div class="gun">|</div>
                <!-- 时间 -->
                <div>{{ item.planEnd.split(" ")[0] }}</div>
              </div>
            </div>
          </div>
        </vueSeamless>
      </div>
    </div>
    <!-- 下边 -->
    <div class="item_Foot" style="height: 26%">
      <div class="Item_index" style="height: 100%; width: 11.1rem">
        <!-- 标题 -->
        <div class="item_title">
          <img
            style="width: 0.09rem; height: 0.09rem"
            src="~@/assets/images/KanBan/kanban_Icon2-1.png"
            alt=""
          />
          <div>超损任务</div>
          <img
            style="flex: 1; height: 0.02rem"
            src="~@/assets/images/KanBan/kanban_Icon2-2.png"
            alt=""
          />
          <img
            style="width: 0.07rem; height: 0.05rem"
            src="~@/assets/images/KanBan/kanban_Icon2-3.png"
            alt=""
          />
        </div>
        <!-- 内容 -->
        <div class="item_content item_content2">
          <!-- 列表 -->
          <vueSeamless
            :data="ExcessLossCont"
            class="vueSeamless"
            :class-option="defaultOption"
          >
            <div
              v-for="(item, index) in ExcessLossCont"
              :key="index"
              class="item_content_item"
            >
              <!-- 名称 -->
              <div class="Content_title">
                <div class="NoText" style="max-width: 1rem">
                  {{ item.workCode }}
                </div>
                <div class="NoText" style="max-width: 0.8rem">
                  {{ `(${item.customerName})` }}
                </div>
                <div class="NoText" style="max-width: 1.3rem">
                  {{ item.prodName }}
                </div>
              </div>
              <!-- 状态 -->
              <img
                style="width: 100%; height: 0.08rem"
                src="~@/assets/images/KanBan/kanban_Icon2-4.png"
                alt=""
              />
              <!-- 内容 -->
              <div class="item_status">
                <!-- 名称 -->
                <div class="item_box">
                  <div class="NoText">{{ item.partName }}</div>
                </div>
                <!-- 工序 -->
                <div class="item_box1">
                  <div class="NoText">{{ item.processName }}</div>
                </div>
                <div style="display: flex; align-items: center">
                  <!-- 数量 -->
                  <div style="width: 0.63rem; text-align: right">
                    {{ item.taskNum }}
                  </div>
                  <div class="gun">|</div>
                  <!-- 时间 -->
                  <div>{{ item.planEnd.split(" ")[0] }}</div>
                </div>
              </div>
            </div>
          </vueSeamless>
        </div>
      </div>
      <div class="Item_index" style="height: 100%; width: 7.43rem">
        <!-- 标题 -->
        <div class="item_title">
          <img
            style="width: 0.09rem; height: 0.09rem"
            src="~@/assets/images/KanBan/kanban_Icon2-1.png"
            alt=""
          />
          <div>挂起任务</div>
          <img
            style="flex: 1; height: 0.02rem"
            src="~@/assets/images/KanBan/kanban_Icon2-2.png"
            alt=""
          />
          <img
            style="width: 0.07rem; height: 0.05rem"
            src="~@/assets/images/KanBan/kanban_Icon2-3.png"
            alt=""
          />
        </div>
        <!-- 内容 -->
        <div class="item_content item_content3">
          <!-- 列表 -->
          <vueSeamless
            :data="PendingCont"
            class="vueSeamless"
            :class-option="defaultOption3"
          >
            <div
              v-for="(item, index) in PendingCont"
              :key="index"
              class="item_content_item"
            >
              <!-- 名称 -->
              <div class="Content_title">
                <div class="NoText" style="max-width: 1rem">
                  {{ item.workCode }}
                </div>
                <div class="NoText" style="max-width: 0.8rem">
                  {{ `(${item.customerName})` }}
                </div>
                <div class="NoText" style="max-width: 1.3rem">
                  {{ item.prodName }}
                </div>
              </div>
              <!-- 状态 -->
              <img
                style="width: 100%; height: 0.08rem"
                src="~@/assets/images/KanBan/kanban_Icon2-4.png"
                alt=""
              />
              <!-- 内容 -->
              <div class="item_status">
                <!-- 名称 -->
                <div class="item_box">
                  <div class="NoText">{{ item.partName }}</div>
                </div>
                <!-- 工序 -->
                <div class="item_box1">
                  <div class="NoText">{{ item.processName }}</div>
                </div>
                <div style="display: flex; align-items: center">
                  <!-- 数量 -->
                  <div style="width: 0.63rem; text-align: right">
                    {{ item.taskNum }}
                  </div>
                  <div class="gun">|</div>
                  <!-- 时间 -->
                  <div>{{ item.planEnd.split(" ")[0] }}</div>
                </div>
              </div>
            </div>
          </vueSeamless>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import vueSeamless from "vue-seamless-scroll";
export default {
  props: {
    UnproducedCont: {
      // 未生产数据列表
      type: Array,
      default: () => [],
    },
    InProductionCont: {
      // 生产中数据列表
      type: Array,
      default: () => [],
    },
    ExcessLossCont: {
      // 超损任务数据列表
      type: Array,
      default: () => [],
    },
    PendingCont: {
      // 挂起任务数据列表
      type: Array,
      default: () => [],
    },
  },
  components: {
    vueSeamless,
  },
  // 监听属性 类似于data概念
  computed: {
    defaultOption() {
      return {
        step: window.KANBANSEEP, // 数值越大速度滚动越快
        limitMoveNum: 3, // 开始无缝滚动的数据量 this.dataList.length
        hoverStop: true, // 是否开启鼠标悬停stop
        direction: 1, // 0向下 1向上 2向左 3向右
        openWatch: true, // 开启数据实时监控刷新dom
        singleHeight: 0, // 单步运动停止的高度(默认值0是无缝不停止的滚动) direction => 0/1
        singleWidth: 0, // 单步运动停止的宽度(默认值0是无缝不停止的滚动) direction => 2/3
        waitTime: 1000, // 单步运动停止的时间(默认值1000ms)
      };
    },
    defaultOption1() {
      return {
        step: window.KANBANSEEP, // 数值越大速度滚动越快 window.KANBANSEEP
        limitMoveNum: 16, // 开始无缝滚动的数据量 this.dataList.length
        hoverStop: true, // 是否开启鼠标悬停stop
        direction: 1, // 0向下 1向上 2向左 3向右
        openWatch: true, // 开启数据实时监控刷新dom
        singleHeight: 0, // 单步运动停止的高度(默认值0是无缝不停止的滚动) direction => 0/1
        singleWidth: 0, // 单步运动停止的宽度(默认值0是无缝不停止的滚动) direction => 2/3
        waitTime: 1000, // 单步运动停止的时间(默认值1000ms)
      };
    },
    defaultOption2() {
      return {
        step: window.KANBANSEEP, // 数值越大速度滚动越快
        limitMoveNum: 11, // 开始无缝滚动的数据量 this.dataList.length
        hoverStop: true, // 是否开启鼠标悬停stop
        direction: 1, // 0向下 1向上 2向左 3向右
        openWatch: true, // 开启数据实时监控刷新dom
        singleHeight: 0, // 单步运动停止的高度(默认值0是无缝不停止的滚动) direction => 0/1
        singleWidth: 0, // 单步运动停止的宽度(默认值0是无缝不停止的滚动) direction => 2/3
        waitTime: 1000, // 单步运动停止的时间(默认值1000ms)
      };
    },
    defaultOption3() {
      return {
        step: window.KANBANSEEP, // 数值越大速度滚动越快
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
  data() {
    return {};
  },
};
</script>

<style lang="scss" scoped>
.gun {
  font-size: 0.16rem;
  color: #7C7D81 !important;
  margin: 0 0.05rem;
}
.NoText {
  white-space: nowrap; /* 文本不换行 */
  overflow: hidden; /* 超出容器部分隐藏 */
  text-overflow: ellipsis; /* 超出部分显示省略号 */
}
::v-deep.vueSeamless {
  > div {
    > div {
      display: flex;
      flex-wrap: wrap;
    }
  }
}

.Index {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  //  justify-content: space-between;
  padding: 0.05rem 0;
  .item_Foot {
    width: 100%;
    display: flex;
    flex: 1;
    justify-content: space-between;
  }
  .Item_index {
    width: 100%;
    display: flex;
    flex-direction: column;
    .item_title {
      width: 100%;
      display: flex;
      align-items: center;
      font-weight: bold;
      font-size: 0.18rem;
      color: #e5f9ff;
      div {
        margin: 0 0.1rem 0 0.04rem;
      }
    }

    .item_content {
      width: 100%;
      display: flex;
      flex-wrap: wrap;
      overflow: auto;
      .item_content_item {
        display: flex;
        flex-direction: column;
        width: 3.63rem;
        height: 0.82rem;
        background: url("~@/assets/images/KanBan/kanban_Icon2_banner.png")
          no-repeat;
        background-size: 100% 100%;
        background-position: center;
        padding: 0.08rem 0.05rem 0.08rem 0.08rem;
        box-sizing: border-box;
        margin-right: 0.1rem;
        margin-top: 0.13rem;
        .Content_title {
          width: 100%;
          display: flex;
          font-size: 0.17rem;
          font-weight: bold;
          line-height: 1;
          background: linear-gradient(180deg, #ddf9ff 56%, #7bfaff 87%);
          -webkit-background-clip: text; /*将设置的背景颜色限制在文字中*/
          -webkit-text-fill-color: transparent; /*给文字设置成透明*/
        }
        .item_status {
          width: 100%;
          flex: 1;
          display: flex;
          align-items: center;

          div {
            font-size: 0.16rem;
            color: #ffffff;
          }
          .item_box {
            width: 0.93rem;
            height: 0.32rem;
            background: rgba(30, 195, 255, 0.2);
            border-radius: 0.01rem;
            border: 0.01rem solid #1cc5fd;
            font-size: 0.17rem;
            text-shadow: 0rem 0rem 0.03rem rgba(28, 197, 253, 0.72);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0 0.05rem;
            box-sizing: border-box;
            white-space: nowrap; /* 文本不换行 */
            overflow: hidden; /* 超出容器部分隐藏 */
            text-overflow: ellipsis; /* 超出部分显示省略号 */
            margin-right: 0.05rem;
          }
          .item_box1 {
            width: 0.93rem;
            height: 0.32rem;
            background: rgba(255, 154, 46, 0.2);
            border-radius: 0.01rem;
            border: 0.01rem solid #ff9a2e;
            text-shadow: 0px 0px 3px rgba(255, 154, 46, 0.72);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0 0.05rem;
            box-sizing: border-box;
          }
        }
      }
    }
    .item_content1 {
      .item_content_item:nth-child(5n) {
        margin-right: 0;
      }
    }
    .item_content2 {
      .item_content_item:nth-child(3n) {
        margin-right: 0;
      }
    }
    .item_content3 {
      .item_content_item:nth-child(2n) {
        margin-right: 0;
      }
    }
  }
}

::v-deep ::-webkit-scrollbar {
  width: 0.04rem;
  border-radius: 0.13rem;
}

::-webkit-scrollbar-thumb {
  background: #004eb2;
}
</style>
