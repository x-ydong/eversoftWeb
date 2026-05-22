<template>
  <div class="Home_One" v-loading="loading">
    <div
      style="
        display: flex;
        width: 100%;
        justify-content: space-between;
        font-size: 0.3rem;
        color: #1d2129;
      "
    >
      <div
        style="
          font-size: 0.22rem;
          font-weight: bold;
          color: #1d2129;
        "
      >
        任务
      </div>
      <div class="">
        {{ totalElements }}
      </div>
    </div>
    <!-- 任务滚动 -->
    <div class="HomeThree_Cont">
      <vueSeamless :data="TaskList" :class-option="defaultOption">
        <div
          class="ThreeItem_bom"
          v-for="(item, index) in TaskList"
          :key="index"
        >
          <div class="ThreeItem_bom_L">
            <div
              :style="{ background: item.progressColor }"
              class="Item_Color"
            ></div>
            <el-tooltip
              class="item"
              effect="dark"
              :content="item.workCode"
              :visible-arrow="false"
            >
              <div class="ThreeItem1 NowrapText">
                {{ item.workCode }}
              </div>
            </el-tooltip>
          </div>
          <el-tooltip
            class="item"
            effect="dark"
            :content="item.prodName"
            :visible-arrow="false"
          >
            <div style="width: 1.1rem" class="NowrapText">
              {{ item.prodName }}
            </div>
          </el-tooltip>
          <el-tooltip
            class="item"
            effect="dark"
            :content="item.title"
            :visible-arrow="false"
          >
            <div style="width: 0.98rem" class="NowrapText">
              {{ item.title }}
            </div>
          </el-tooltip>
          <el-tooltip
            class="item"
            effect="dark"
            :content="JSON.stringify(item.number)"
            :visible-arrow="false"
          >
            <div style="width: 0.65rem" class="NowrapText">
              {{ item.number }}
            </div>
          </el-tooltip>
        </div>
      </vueSeamless>
    </div>
  </div>
</template>

<script>
import vueSeamless from "vue-seamless-scroll";
import * as HomeApi from "@/api/ipmProduction/home.js";
export default {
  props: {
    GroupType: {
      type: String,
      default: "",
    },
    MachineData: {
      type: Object,
      default: () => {},
    },
  },
  components: {
    vueSeamless,
  },
  // 监听属性 类似于data概念
  computed: {
    defaultOption() {
      return {
        step: 0.2, // 数值越大速度滚动越快
        limitMoveNum: 2, // 开始无缝滚动的数据量 this.dataList.length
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
    return {
      TaskList: [],
      loading: false,
      query: {
        current: 1,
        size: 20,
        blurry: ''
      },
      totalElements: 0,
    };
  },
  watch:{
    'MachineData.id'(value){
      this.getMachineTask()
    }
  },
  methods: {
    /**
     * 查询设备任务
     * */
    async getMachineTask() {
      if (this.GroupType && this.MachineData.id) {
        this.loading = true
        this.query.machId = this.MachineData.id;
        const res = await HomeApi.getTask(this.GroupType, this.query);
        if (res.success) {
          this.TaskList = res.data.content;
          this.totalElements = res.data.totalElements;
          this.loading = false
        }else{
          this.loading = false
        }
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.Tooltip {
  position: relative;

  .TooltipContent {
    z-index: 1;
    display: none;
    position: absolute;
    right: 0;
    border-radius: 0.08rem;
    color: #fff;
    font-size: 0.22rem;
    text-align: left;
    line-height: 0.16rem;
    padding: 0.05rem;
    background: #000;
  }
}

.Tooltip:hover {
  position: relative;

  .TooltipContent {
    display: block;
    white-space: nowrap;
  }
}

.HomeThree_Cont {
  width: 100%;
  height: calc(100% - 0.5rem);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .ThreeItem_bom {
    display: flex;
    font-size: 0.22rem;
    color: #1d2129;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0.15rem;
    cursor: pointer;

    .NowrapText {
      // width: 100%;
      white-space: nowrap;
      /* 不换行 */
      overflow: hidden;
      /* 隐藏超出部分 */
      text-overflow: ellipsis;
      /* 显示省略号 */
    }

    .ThreeItem1 {
      flex: 1;
    }

    .ThreeItem_bom_L {
      display: flex;
      align-items: center;
      width: 1.78rem;

      .Item_Color {
        width: 0.16rem;
        height: 0.16rem;
        border-radius: 50%;
        margin-right: 0.1rem;
      }
    }
  }
}
</style>
