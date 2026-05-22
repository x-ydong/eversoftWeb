<template>
  <div class="Middle" id="publishMain">
    <vueSeamless :data="TaskList" :class-option="defaultOption">
      <div class="scrolling-container" ref="roll">
        <div class="List_Item" v-for="(item, index) in TaskList" :key="index">
          <div style="display: flex; align-items: center">
            <div class="chengping">
              {{ item.taskNo }}
            </div>
            <div
              style="
                color: rgba(255, 255, 255, 0.8);
                font-size: 0.14rem;
                padding-top: 0.04rem;
              "
            >
              {{ `计划交期：${item.deliveryDate}` }}
            </div>
            <div
              :class="
                item.machineState == '运行'
                  ? 'Item_state'
                  : item.machineState == '关机'
                  ? 'Item_state RedBack'
                  : 'Item_state OrginBack'
              "
            >
              {{ item.machineState }}
            </div>
          </div>
          <!-- 上面内容 -->
          <div class="Item_Val">
            <!-- 左 -->
            <div class="Item_Val_L">
              <!-- 设备 -->
              <div class="Val_L_Name">
                <div class="Item_Name">{{ item.machineName }}</div>

                <!-- <div
                  :class="
                    item.machineState == '运行'
                      ? 'Item_state'
                      : item.machineState == '关机'
                      ? 'Item_state RedBack'
                      : 'Item_state OrginBack'
                  "
                >
                  {{ item.machineState }}
                </div> -->
              </div>

              <!-- <div class="chengping" style="margin-top: 0;" >{{ item.taskNo }}</div> -->
              <div class="gongyi">
                {{ item.partName + "、" + item.processName }}
              </div>
            </div>
            <!-- 中 -->
            <div class="Item_Val_C">
              <div class="Item_Val_C_Item" style="margin-right: 0.1rem">
                <div class="Item_Val_C_Item_List">
                  <span>工单状态：</span>
                  <div style="color: #048ee0">{{ item.prodStateDesc }}</div>
                </div>
                <div class="Item_Val_C_Item_List">
                  <span>任务数量：</span>
                  <div>{{ item.taskNum }}</div>
                </div>
              </div>
              <div class="Item_Val_C_Item">
                <div class="Item_Val_C_Item_List">
                  <span>生产人员：</span>
                  <div>{{ `${item.staple}` }}</div>
                </div>
                <div class="Item_Val_C_Item_List">
                  <!-- <span>交付日期</span>
                <div>{{ item.deliveryDate }}</div> -->
                  <span>已完成数：</span>
                  <div>{{ item.nonProdNum }}</div>
                </div>
              </div>
            </div>

            <!-- 右 -->
            <div class="Item_Val_R" style="width: 1.02rem; height: 0.75rem">
              <span>已完成</span>
              <div>{{ item.finishRate + "%" }}</div>
              <!-- <img
                style="width: 100%; height: 100%"
                src="~@/assets/images/KanBan/Kanban_icon13@2x.png"
                alt=""
              /> -->
            </div>
          </div>
          <!-- 下面进度条 -->
          <div
            class="Item_Line"
            :style="{ width: item.finishRate + '%' }"
          ></div>
        </div>
      </div>
      <div id="publishMain2"></div>
    </vueSeamless>
  </div>
</template>

<script>
import vueSeamless from "vue-seamless-scroll";
export default {
  components: {
    vueSeamless,
  },
  props: {
    TaskList: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      timer: null, //定时器
      roll: null, //获取容器的值
    };
  },
  // 监听属性 类似于data概念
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
  methods: {
    //鼠标移入事件
    // testMove() {
    //   clearTimeout(this.timer);
    // },
    //鼠标移出事件
    // testMend() {
    //   this.start();
    // },
    //开启定时器方法
    start() {
      return;
      //清除定时器
      clearTimeout(this.timer);
      //定时器触发周期,移动速度
      let speed = 10000;

      this.timer = setInterval(() => {
        //获取绑定的容器
        this.roll = this.$refs.roll;
        let test1 = this.roll;
        //判断组件是否渲染完成
        if (test1.offsetHeight == 0) {
          test1 = this.roll;
        } else {
          //如果列表数量过少不进行滚动
          if (test1.childNodes.length < 6) {
            clearTimeout(this.timer);
            return;
          }
          //组件进行滚动
          test1.scrollTop += 1;
          //判断滚动条是否滚动到底部

          if (test1.scrollTop == test1.scrollHeight - test1.clientHeight) {
            //获取组件第一个节点
            let a = test1.childNodes[0];
            let a1 = test1.childNodes[1];
            let a2 = test1.childNodes[2];
            let a3 = test1.childNodes[3];
            let a4 = test1.childNodes[4];
            let a5 = test1.childNodes[5];

            //删除节点
            test1.removeChild(a);
            test1.removeChild(a1);
            test1.removeChild(a2);
            test1.removeChild(a3);
            test1.removeChild(a4);
            test1.removeChild(a5);

            //将该节点拼接到组件最后
            test1.append(a);
            test1.append(a1);
            test1.append(a2);
            test1.append(a3);
            test1.append(a4);
            test1.append(a5);
          }
        }
      }, speed);
    },
  },
  mounted() {
    this.$nextTick(() => {
      // this.rollUp();
      // 在挂载完成后执行回调函数
      // this.start();
    });
  },
  //组件销毁前需清除定时器
  beforeDestroy() {
    //清除定时器
    clearTimeout(this.timer);
  },
  //组件销毁后需清除定时器
  destroyed() {
    //清除定时器
    clearTimeout(this.timer);
  },
};
</script>

<style lang="scss" scoped>
.chengping {
  width: 1.8rem;
  font-size: 0.18rem;
  font-weight: bold;
  color: #ffffff;
  // margin: 0.08rem 0 0.06rem 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
/**
 

*/
.Middle {
  width: 100%;
  display: flex;
  flex-direction: column;
  margin-top: 0.14rem;

  height: calc(100% - 0.14rem);
  overflow: hidden;
  .List_Item {
    width: 100%;
    display: flex;
    flex-direction: column;
    background: url("~@/assets/images/KanBan/kanban_icon34@2x.png") no-repeat;
    background-size: 100% 100%;
    background-position: center;
    margin-bottom: 0.16rem;

    .Item_Val {
      width: 100%;
      display: flex;
      // padding-top: 0.03rem;
      .Item_Val_L {
        width: 1.8rem;
        // min-width: 1.8rem;
        display: flex;
        flex-direction: column;
        line-height: 1;
        padding: 0.25rem 0 0.05rem;
        justify-content: space-between;
        box-sizing: border-box;
        .Val_L_Name {
          display: flex;
          align-items: center;
          > div {
            height: 0.2rem;
            font-weight: bold;
            font-size: 0.17rem;
            color: #fff;
            line-height: 0.2rem;
          }
          .Item_Name {
            // width: 1.03rem;
            // max-width: 1.1rem;
            height: 0.2rem;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
            font-size: 0.18rem;
            font-weight: normal;
          }
          .Item_state {
            width: 0.37rem;
            height: 0.16rem;
            border-radius: 0.02rem;
            margin-left: 0.15rem;
            font-size: 0.13rem;
            color: #fff;
            background: #048ee0;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .RedBack {
            background: #d6443b;
          }
          .OrginBack {
            background: #f9a04a;
          }
        }

        .gongyi {
          font-weight: bold;
          font-size: 0.24rem;
          color: #ffffff;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }
      }
      .Item_Val_C {
        flex: 1;
        // margin-left: 0.1rem;
        margin-right: 0.1rem;
        display: flex;
        justify-content: space-between;
        .Item_Val_C_Item {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 0.2rem 0 0;
          box-sizing: border-box;
          .Item_Val_C_Item_List {
            height: 0.29rem;
            display: flex;
            align-items: center;
            padding-left: 0.15rem;
            padding-right: 0.08rem;
            background: rgba(31, 198, 255, 0.12);
            clip-path: polygon(
              0.1rem 0,
              100% 0,
              100% 0,
              100% 100%,
              0 100%,
              0 100%,
              0 calc(100% - 0.1rem),
              0 0.1rem
            );

            span {
              font-size: 0.16rem;
              color: #ffffff;
              margin-right: 0.07rem;
            }
            div {
              font-weight: bold;
              font-size: 0.16rem;
              color: #ffffff;
            }
          }
        }
      }
    }
    /***
  
    */
    .Item_Val_R {
      margin-top: 0.15rem;
      background: url("~@/assets/images/KanBan/kanban_icon66@2x.png") no-repeat;
      background-size: 100% 100%;
      background-position: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      span {
        font-weight: bold;
        font-size: 0.18rem;
        color: #ffffff;
        line-height: 1;
      }
      div {
        font-weight: bold;
        font-size: 0.18rem;
        color: #ffffff;
      }
    }

    .Item_Line {
      height: 0.09rem;
      margin-top: 0.08rem;
      background: linear-gradient(90deg, #0365db, #04f1eb);
      border-radius: 0.02rem;

      border-image: linear-gradient(90deg, #0365db, #04f1eb) 1 1;
    }
    .cheng {
      background: #d6443b !important;
    }
    .huang {
      background: #f9a24c !important;
    }
  }
}
img {
  vertical-align: top;
}
.Item_state {
  width: 0.4rem;
  height: 0.2rem;
  border-radius: 0.02rem;
  margin-left: 0.15rem;
  font-size: 0.14rem;
  line-height: 0.2rem;
  color: #fff;
  background: #048ee0;
  display: flex;
  align-items: center;
  justify-content: center;
}
.RedBack {
  background: #d6443b;
}
.OrginBack {
  background: #f9a04a;
}
</style>
