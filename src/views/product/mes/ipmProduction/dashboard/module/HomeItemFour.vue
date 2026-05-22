<template>
  <div class="Home_One">
    <div
      style="
        font-size: 0.22rem;
        font-weight: bold;
        color: #1d2129;
      "
    >
      保障
    </div>
    <!-- 任务滚动 -->

    <div class="HomeThree_Cont">
      <vueSeamless :data="List" :class-option="defaultOption">
        <div class="ThreeItem_bom" v-for="(item, index) in List" :key="index">
          <div class="ThreeItem_bom_L">项目</div>
          <el-tooltip
            class="item"
            effect="dark"
            :content="item.gmtCreate"
            :visible-arrow="false"
          >
            <div class="ThreeItem_bomOne">
              {{ item.gmtCreate }}
            </div>
          </el-tooltip>
          <el-tooltip
            class="item"
            effect="dark"
            :content="item.projects"
            :visible-arrow="false"
          >
            <div class="ThreeItem_bomTow">
              {{ item.projects }}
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
import moment from 'moment'
export default {
  components: {
    vueSeamless,
  },
  props: {
    MachineData: {
      type: Object,
      default: () => {},
    },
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
      List: [],
      query:{
        current: 1,
        size: 20
      }
    };
  },
  watch:{
    'MachineData.id'(value){
      this.getMaintenanceTask()
    }
  },
  methods: {
    /**
     * 查询设备保养任务
     * */
    async getMaintenanceTask() {
      this.query.machineId = this.MachineData.id
      const res = await HomeApi.maintenanceTask(this.query)
      if (res.success) {
        res.data.content.forEach(item=>{
          item.gmtCreate = moment(item.gmtCreate).format('YYYY/MM/DD')
        })
        this.List = res.data.content;
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.HomeThree_Cont {
  width: 100%;
  height: calc(100% - 0.4rem);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  padding: 0 0.17rem;
  overflow: hidden;

  .ThreeItem_bom {
    display: flex;
    font-size: 0.22rem;
    color: #1d2129;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0.15rem;

    .ThreeItem_bom_L {
      width: 0.54rem;
      height: 0.24rem;
      background: #409eff;
      border-radius: 0.04rem 0.04rem 0.04rem 0.04rem;
      font-size: 0.18rem;
      color: #ffffff;
      text-align: center;
      line-height: 0.24rem;
    }

    .ThreeItem_bomOne {
      flex: 1;
      white-space: nowrap;
      /* 不换行 */
      overflow: hidden;
      /* 隐藏超出部分 */
      text-overflow: ellipsis;
      /* 显示省略号 */
      margin: 0 0.2rem;
    }

    .ThreeItem_bomTow {
      width: 50%;
      // width: 100%;
      white-space: nowrap;
      /* 不换行 */
      overflow: hidden;
      /* 隐藏超出部分 */
      text-overflow: ellipsis;
      /* 显示省略号 */
    }
  }
}
</style>
