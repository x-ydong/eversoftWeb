<template>
  <div class="HeaderCont">
    <div class="Logo">
      <img src="@/assets/images/ipmProduction/Header/logo.png" style="width: 1.49rem; height: 0.5rem" alt="" />
    </div>
    <div class="HeadCent">
      <div v-for="(item, index) in ContList" class="HeadCent_item" :key="index">
        <div class="Item_L">
          <img
            :src="item.url"
            :style="{
              width: item.width + 'rem',
              height: item.height + 'rem',
            }"
          />

          <div>
            {{ item.name }}
          </div>
        </div>
        <div class="Item_R">
          {{ ContVal[index] }}
        </div>
      </div>
    </div>

    <!-- 右边的 -->
    <div class="HeadRight">
      <!-- 到岗按钮 -->
      <el-button type="warning" class="HeadBut" @click="OnDuty">
        到岗
      </el-button>
      <!-- <screenfull id="screenfull" class="right-menu-item" /> -->
      <div class="Times">
        <div class="Time_top">
          {{ HMS }}
        </div>
        <div class="Times_Bom">
          <div>18℃</div>
          <div>66%</div>
        </div>
      </div>
    </div>
    <reportPeopleDialog ref="reportPeopleDialog" />
  </div>
</template>

<script>
import moment from "moment";
import bus from "@/utils/bus";
import axios from "axios";
import Screenfull from "../Screenfull";
import reportPeopleDialog from "../reportPeopleDialog";
export default {
  components: {
    Screenfull,
    reportPeopleDialog
  },
  data() {
    return {
      ContVal: ["--", "--", "--", "--", "--"],
      ContList: [
        {
          name: "状态",
          url: require("@/assets/images/ipmProduction/Header/head_icon1@2x.png"),
          width: 0.2,
          height: 0.22,
        },
        // {
        //   name: "开机时长",
        //   url: require("@/assets/images/ipmProduction/Header/head_icon1@2x.png"),
        //   width: 0.2,
        //   height: 0.22,
        // },
        {
          name: "速率",
          url: require("@/assets/images/ipmProduction/Header/head_icon2@2x.png"),
          width: 0.28,
          height: 0.2,
        },
        {
          name: "能耗",
          url: require("@/assets/images/ipmProduction/Header/head_icon3@2x.png"),
          width: 0.24,
          height: 0.24,
        },
        {
          name: "产量",
          url: require("@/assets/images/ipmProduction/Header/head_icon4@2x.png"),
          width: 0.22,
          height: 0.22,
        },
        {
          name: "总产量",
          url: require("@/assets/images/ipmProduction/Header/head_icon5@2x.png"),
          width: 0.19,
          height: 0.22,
        },
      ],
      HMS: moment().format("HH:mm:ss"),
      times: null,
      timeTwo: null,
      OnceMachine: null,
      CodeTimes: window.BOXCODETIME,
    };
  },
  created() {
    this.GetLockMachine();
    this.times = setInterval(() => {
      this.HMS = moment().format("HH:mm:ss");
    }, 1000);
    bus.$on("MachineBox", (val) => {
      this.OnceMachine = val;
      // clearInterval(this.timeTwo);
      // this.getBoxData(this.OnceMachine.boxCode);
      // this.timeTwo = setInterval(() => {
      //   this.getBoxData(this.OnceMachine.boxCode);
      // }, this.CodeTimes);
    });
  },
  destroyed() {
    clearInterval(this.times);
    clearInterval(this.timeTwo);

    bus.$off("MachineBox");
  },
  methods: {
    // 获取锁定设备
    GetLockMachine() {},
    OnDuty() {
      if(this.OnceMachine.id){
        this.$nextTick(() => {
          this.$refs.reportPeopleDialog.showDialog(this.OnceMachine.id);
        });
      }else{
        this,$message.warning('请先选择设备')
      }
    },
    getBoxData(box) {
      if (!box) {
        this.ContVal = ["--", "--", "--", "--", "--"];
        return;
      }

      axios({
        url: `http://123.60.49.164:9009/dataAcquisition/getBoxData?boxCode=ldx`,

        method: "get",
      }).then((res) => {
        if (res.data.success) {
          if (!res.data.data) {
            this.ContVal = ["--", "--", "--", "--", "--"];
            return;
          }

          this.ContVal = [
            res.data.data.machineState,
            res.data.data.currentStartDesc,
            res.data.data.speed,
            res.data.data.yield,
            res.data.data.totalYield,
          ]
        }
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.HeaderCont {
  width: 100%;
  display: flex;
  justify-content: space-between;
  font-size: 0.26rem;
  background: #242c39;

  .Logo {
    display: flex;
    align-items: center;
    color: #fff;
    padding: .2rem .68rem .3rem .59rem;
    font-weight: bold;
    box-sizing: border-box;
    background: #2d9aff;
    position: relative;

    .Header_H1 {
      margin-left: 0.21rem;
    }
  }

  .Logo::after {
    content: "";
    /* 必需属性，表示内容为空 */
    position: absolute;
    /* 将伪元素定位到相对于其父元素的绝对位置 */
    bottom: 0;
    /* 调整伪元素与长方形底部边界之间的距离 */
    right: 0;

    /*2.除右边都变透明色，实边*/
    border-color: transparent #242c39 transparent transparent;
    border-style: solid;
    border-width: 1rem 0.3rem 0 0;
    /*3.上边宽100，右边宽50，下左边宽0*/
  }

  .HeadCent {
    flex: 1;
    display: flex;
    justify-content: space-between;
    padding: 0 1rem;
    box-sizing: border-box;

    .HeadCent_item {
      display: flex;
      align-items: center;

      .Item_L {
        display: flex;
        flex-direction: column;
        align-items: center;
        font-size: 0.18rem;
        color: #fff;

        > div {
          margin-top: 0.08rem;
        }
      }

      .Item_R {
        font-size: 0.26rem;
        color: #ffffff;
        margin-left: 0.16rem;
      }
    }
  }

  .HeadRight {
    display: flex;
    align-items: center;

    .right-menu-item {
      cursor: pointer;
      margin-left: 0.23rem;
    }

    .HeadBut {
      width: 1.03rem;
      height: 0.65rem;
      background: #ce7424;
      border: 0;
      border-radius: 0.04rem 0.04rem 0.04rem 0.04rem;
      font-size: 0.32rem;
      font-weight: bold;
      color: #ffffff;
      padding: 0;
    }

    .Times {
      display: flex;
      flex-direction: column;
      margin-left: 0.2rem;
      margin-right: 0.28rem;
      width: 1.05rem;
      overflow: hidden;
      .Time_top {
        font-size: 0.26rem;
        color: #ffffff;
      }

      .Times_Bom {
        font-size: 0.2rem;
        color: #ffffff;
        display: flex;
        justify-content: space-between;
      }
    }
  }
}
</style>
