<template>
  <div class="S_BomTwo">
    <!-- 保养内容 -->
    <ul
      v-infinite-scroll="load"
      :infinite-scroll-immediate="false"
      style="overflow: auto; width: 100%; height: 100%"
    >
      <li class="BomTwoItem" v-for="(item, index) in tableList" :key="index">
        <!-- <div
          class="BomTwoItem"
          v-for="(item, index) in ContentList"
          :key="index"
        > -->
        <div class="Item_val">
          <!-- 第一个 -->
          <div class="valItem">
            <!-- 左边标题 -->
            <div class="Item_lable">项目：</div>
            <!-- 右边内容 -->
            <div class="ItemCont">
              <div>
                {{ tabName == 0 ? item.machName : item.project }}
              </div>
            </div>
          </div>
          <!-- 第二个 -->
          <div class="valItem">
            <!-- 左边标题 -->
            <div class="Item_lable">时间：</div>
            <!-- 右边内容 -->
            <div class="ItemCont">
              <div>
                {{
                  tabName == 0
                    ? (item.begin || "") + "-" + (item.end || "")
                    : (item.beginTime || "") + "-" + (item.endTime || "")
                }}
              </div>
            </div>
          </div>
          <!-- 第三个 -->
          <div class="valItem">
            <!-- 左边标题 -->
            <div class="Item_lable">说明：</div>
            <!-- 右边内容 -->
            <div class="ItemCont">
              <div>
                {{ tabName == 0 ? item.faultPhenomenon : item.maintainDetail }}
              </div>
            </div>
          </div>
          <!-- 第四个 -->
          <div class="valItem">
            <!-- 左边标题 -->
            <div class="Item_lable">负责人：</div>
            <!-- 右边内容 -->
            <div class="ItemCont">
              <div>
                {{ tabName == 0 ? item.repairer : item.people }}
              </div>
            </div>
          </div>
        </div>
        <el-button class="Item_Btn" @click="HandClick(item)">完成</el-button>
        <!-- </div> -->
      </li>
    </ul>
  </div>
</template>

<script>
export default {
  props: {
    tabName: {
      type: String,
      default: "",
    },
    MachineActive: {
      type: Object,
      default: () => {},
    },
    tableList: {
      type: Array,
      default: () => [],
    },
  },

  data() {
    return {
      ContentList: [],
      query: {
        current: 1,
        size: 10,
        createPeopleId: "1",
        state: "REVIEWED",
        machineId: null,
        isFinish: false,
      },
      totalPages: "",
      downOption: {
        auto: false,
      },
      upOption: {
        auto: false,
        noMoreSize: 4,
      },
    };
  },

  methods: {
    load() {
      this.$emit("HeadClick", "触底加载", true);
    },
    /**
     * 报修
     */
    HandClick(item) {
      this.$emit("HeadClick", "完成按钮", item);
    },
  },
};
</script>

<style lang="scss" scoped>
.S_BomTwo {
  width: 100%;
  height: 100%;
  padding: 0 0 0 0.2rem;
  box-sizing: border-box;
  overflow-y: scroll;

  .BomTwoItem {
    width: 98%;
    box-shadow: 0 0 0.05rem 0.02rem rgba(0, 0, 0, 0.07);
    border-radius: 0.08rem;
    border: 0.01rem solid #f8faff;
    padding: 0.2rem;
    margin-bottom: 0.03rem;
    margin-left: 0.02rem;
    margin-top: 0.2rem;
    box-sizing: border-box;
    display: flex;
    align-items: center;

    .Item_val {
      flex: 1;
      display: flex;
      flex-direction: column;

      .valItem {
        display: flex;
        align-items: baseline;
        background: #f8faff;
        padding-left: 0.2rem;

        .Item_lable {
          width: 0.9rem;
          font-size: 0.22rem;
          color: #1d2129;
        }

        .ItemCont {
          flex: 1;
          font-size: 0.22rem;
          color: #4e5969;
          background: #f8faff;
          padding: 0.1rem 0.22rem 0 0.1rem;
          box-sizing: border-box;

          > div {
            min-height: 0.2rem;
            border-bottom: 0.01rem dashed #b9bcc7;
          }
        }

        .ItemCont:nth-child(4) {
          padding: 0.1rem 0.22rem 0.1rem 0.1rem;
          box-sizing: border-box;
        }
      }

      .valItem:nth-child(1) .ItemCont {
        padding: 0.1rem 0.22rem 0 0.1rem;
        box-sizing: border-box;
        border-top-left-radius: 0.08rem;
        border-top-right-radius: 0.08rem;
      }

      .valItem:nth-child(4) .ItemCont {
        padding: 0.1rem 0.22rem 0.1rem 0.1rem;
        box-sizing: border-box;
        border-bottom-left-radius: 0.08rem;
        border-bottom-right-radius: 0.08rem;
      }
    }

    .Item_Btn {
      width: 1.56rem;
      height: 2rem;
      background: #409eff;
      box-shadow: 0.04rem 0.04rem 0.05rem 0 rgba(0, 0, 0, 0.15);
      border-radius: 0.08rem;
      border: 0.01rem solid #0073de;
      padding: 0;
      margin-left: 0.26rem;
      font-size: 0.4rem;
      font-weight: bold;
      color: #ffffff;
    }
  }
}
</style>
