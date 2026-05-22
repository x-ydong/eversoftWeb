<template>
  <!-- eslint-disable -->
  <div class="Index">
    <VueSeamless :data="Content" :class-option="defaultOption">
      <div class="Item" v-for="(item, index) in Content" :key="index">
        <!-- 上 -->
        <div class="Item_Top_One">
          <div class="Item_Top">
            <div class="Top_One">
              <el-tooltip
                class="item"
                effect="light"
                :content="`产品名称：${item.prodName}`"
                placement="top-start"
              >
                <div class="title_item">{{ item.prodName }}</div>
              </el-tooltip>
              <!-- {{ item.prodName }} -->
            </div>
            <div v-for="column in tableColumn">
              <el-tooltip
                class="item"
                effect="light"
                :content="`${column.title}：${item[column.field]}`"
                placement="top-start"
              >
                <div
                  :style="{ width: column.width + 'px' }"
                  style="margin-right: 0"
                  class="NoText"
                  v-if="column.display"
                >
                  {{ column.title + ":" + item[column.field] }}
                </div>
                <!-- <div class="title_item">{{ item.prodName }}</div> -->
              </el-tooltip>
            </div>
            <!-- <div style="width: 2rem" class="NoText">
            {{ "工单号:" + item.workCode }}
          </div>
          <div style="width: 1.7rem" class="NoText">
            {{ "客户名称:" + item.customerName }}
          </div>
          <div style="width: 2.9rem" class="NoText">
            {{ "接单时间:" + item.orderTime }}
          </div>
          <div style="width: 2.9rem" class="NoText">
            {{ "交单时间:" + item.deliveryDate }}
          </div> -->
          </div>
          <!-- 中 -->
          <div class="Itme_Cent">
            <!-- 左边 -->
            <!-- <div class="Itme_Cent_L">
            <div class="Itme_Cent_L_One">{{ item.totalProdNum }}</div>
            <div class="Itme_Cent_L_Tow">总生产数</div>
          </div> -->
            <!-- 右边 -->
            <div class="Itme_Cent_R">
              <!-- 内容 -->
              <!-- <VueSeamless
              class="vueSeamless"
              :data="item.PartArr"
              style="height: 100%"
              :class-option="defaultOption"
            > -->
              <div
                class="Itme_Cent_R_item"
                v-for="(i, inx) in item.partVOS"
                :key="inx"
              >
                <!-- 标题 -->
                <div class="R_item_Tielt">
                  <div class="NoText" style="min-width: 0.2rem">
                    {{ i.partName }}
                  </div>
                  <div>:</div>
                  <div class="transparent_Text NoText" style="flex: 1">
                    {{ i.totalTaskNum }}
                  </div>
                </div>
                <!-- 内容2 -->
                <div class="R_item_R">
                  <div class="R_item_X" v-for="(X, Y) in i.processVOS" :key="Y">
                    <!-- 三角形 -->

                    <!-- 内容 -->
                    <div :class="'R_item_X_Box' + X.color" class="R_item_X_Box">
                      <div class="Box_L NoText_C" :class="'Box_L' + X.color">
                        <span
                          :style="
                            X.processName && String(X.processName).length > 5
                              ? 'line-height: 0.17rem'
                              : ''
                          "
                          >{{ X.processName }}</span
                        >
                      </div>
                      <!-- 绿色后方时间，上方时间是实际开始日期，旁边数量是任务数；下方是实际完成日期，旁边数量是完成数量。
                      橙色后方时间，上方时间是实际开始日期，旁边数量是任务数；下方是计划完成日期，旁边数量是已完成数量
                      灰色后方时间，上方时间是计划开始日期，旁边数量是任务数；下方是计划完成日期，旁边数量是已完成数量 -->
                      <div class="Box_R_Body">
                        <div class="Box_R_Body_T">
                          <div
                            class="transparent_Text Box_R"
                            style="font-weight: 100"
                          >
                            <!-- 外协任务状态不是null  日期选择就是外协时间 -->
                            {{
                              String(X.outTaskState) == "null"
                                ? X.color == "1" || X.color == "0"
                                  ? String(X.actualBegin) == "null"
                                    ? "  "
                                    : X.actualBegin
                                  : X.color == "2"
                                  ? ""
                                  : String(X.planBegin) == "null"
                                  ? "  "
                                  : X.planBegin
                                : X.outBegin
                            }}
                          </div>
                          <div class="transparent_Text Box_R">
                            {{ String(X.taskNum) == "null" ? 0 : X.taskNum }}
                          </div>
                        </div>
                        <div class="Box_R_Body_B">
                          <div
                            class="transparent_Text Box_R"
                            style="font-weight: 100"
                          >
                            <!-- 外协任务状态不是null  日期选择就是外协时间 -->
                            {{
                              String(X.outTaskState) == "null"
                                ? X.color == "1" || X.color == "0"
                                  ? String(X.actualEnd) == "null"
                                    ? "  "
                                    : X.actualEnd
                                  : X.color == "2"
                                  ? ""
                                  : String(X.planEnd) == "null"
                                  ? "  "
                                  : X.planEnd
                                : X.outEnd
                            }}
                          </div>
                          <div class="transparent_Text Box_R">
                            {{
                              String(X.prodNum) == "null"
                                ? String(X.outReceiveNum) == "null"
                                  ? 0
                                  : X.outReceiveNum
                                : X.prodNum
                            }}
                          </div>
                        </div>
                      </div>
                      <!-- <div class="transparent_Text Box_R">
                        {{ X.prodNum + "/" + X.taskNum }}
                      </div> -->
                    </div>
                    <img
                      class="icon_img"
                      src="~@/assets/images/KanBan/KanBan_Icon.png"
                      style="
                        width: 0.2rem;
                        height: 0.2rem;
                        margin-right: 0.1rem;
                        margin-top: 0.1rem;
                      "
                      alt=""
                    />
                  </div>
                </div>
              </div>
              <!-- 成型 -->
              <div
                style="height: 100%"
                v-if="item.formList && item.formList.length > 0"
              >
                <div class="Itme_Cent_R_item">
                  <!-- 标题 -->
                  <div class="R_item_Tielt">
                    <div class="NoText" style="min-width: 0.2rem">成型</div>
                    <div>:</div>
                    <!-- <div class="transparent_Text NoText" style="flex: 1">
                      {{ i.totalTaskNum }}
                    </div> -->
                  </div>
                  <!-- 内容2 -->
                  <div class="R_item_R">
                    <div
                      v-for="(i, inx) in item.formList"
                      :key="inx"
                      class="R_item_X"
                    >
                      <!-- 三角形 -->
                      <!-- 内容 -->
                      <div
                        :class="'R_item_X_Box' + i.color"
                        class="R_item_X_Box"
                      >
                        <div class="Box_L NoText_C" :class="'Box_L' + i.color">
                          <span
                            :style="
                              i.processName && String(i.processName).length > 5
                                ? 'line-height: 0.17rem'
                                : ''
                            "
                            >{{ i.processName }}</span
                          >
                        </div>
                        <!-- 绿色后方时间，上方时间是实际开始日期，旁边数量是任务数；下方是实际完成日期，旁边数量是完成数量。
                        橙色后方时间，上方时间是实际开始日期，旁边数量是任务数；下方是计划完成日期，旁边数量是已完成数量
                        灰色后方时间，上方时间是计划开始日期，旁边数量是任务数；下方是计划完成日期，旁边数量是已完成数量 -->
                        <div class="Box_R_Body">
                          <div class="Box_R_Body_T">
                            <div
                              class="transparent_Text Box_R"
                              style="font-weight: 100"
                            >
                              <!-- 外协任务状态不是null  日期选择就是外协时间 -->
                              {{
                                String(i.outTaskState) == "null"
                                  ? i.color == "1" || i.color == "0"
                                    ? String(i.actualBegin) == "null"
                                      ? "  "
                                      : i.actualBegin
                                    : i.color == "2"
                                    ? ""
                                    : String(i.planBegin) == "null"
                                    ? "  "
                                    : i.planBegin
                                  : i.outBegin
                              }}
                            </div>
                            <div class="transparent_Text Box_R">
                              {{ String(i.taskNum) == "null" ? 0 : i.taskNum }}
                            </div>
                          </div>
                          <div class="Box_R_Body_B">
                            <div
                              class="transparent_Text Box_R"
                              style="font-weight: 100"
                            >
                              <!-- 外协任务状态不是null  日期选择就是外协时间 -->
                              {{
                                String(i.outTaskState) == "null"
                                  ? i.color == "1" || i.color == "0"
                                    ? String(i.actualEnd) == "null"
                                      ? "  "
                                      : i.actualEnd
                                    : i.color == "2"
                                    ? ""
                                    : String(i.planEnd) == "null"
                                    ? "  "
                                    : i.planEnd
                                  : i.outEnd
                              }}
                            </div>
                            <div class="transparent_Text Box_R">
                              {{
                                String(i.prodNum) == "null"
                                  ? String(i.outReceiveNum) == "null"
                                    ? 0
                                    : i.outReceiveNum
                                  : i.prodNum
                              }}
                            </div>
                          </div>
                        </div>
                        <!-- <div class="transparent_Text Box_R">
                          {{ X.prodNum + "/" + X.taskNum }}
                        </div> -->
                      </div>
                      <img
                        class="icon_img"
                        src="~@/assets/images/KanBan/KanBan_Icon.png"
                        style="
                          width: 0.2rem;
                          height: 0.2rem;
                          margin-right: 0.1rem;
                          margin-top: 0.1rem;
                        "
                        alt=""
                      />
                    </div>
                  </div>
                </div>
              </div>
              <!-- 子工单 -->
              <div
                style="height: 100%"
                v-if="item.child && item.child.length > 0"
              >
                <div
                  class="Itme_Cent_R_item"
                  v-for="(Y, Index) in item.child"
                  :key="Index"
                >
                  <!-- 标题 -->
                  <div class="R_item_Tielt">
                    <div class="NoText" style="min-width: 0.2rem">
                      {{ Y.workCode }}
                    </div>
                    <div v-if="Y.childProcess && Y.childProcess.length > 0">
                      :
                    </div>
                    <!-- <div class="transparent_Text NoText" style="flex: 1">
                      {{ i.totalTaskNum }}
                    </div> -->
                  </div>
                  <!-- 内容2 -->
                  <div class="R_item_R">
                    <div
                      v-for="(t, I) in Y.childProcess"
                      :key="I"
                      class="R_item_X"
                    >
                      <!-- 三角形 -->
                      <!-- 内容 -->
                      <div
                        :class="'R_item_X_Box' + t.color"
                        class="R_item_X_Box"
                      >
                        <div class="Box_L NoText_C" :class="'Box_L' + t.color">
                          <span
                            :style="
                              t.processName && String(t.processName).length > 5
                                ? 'line-height: 0.17rem'
                                : ''
                            "
                            >{{ t.processName }}</span
                          >
                        </div>
                        <!-- 绿色后方时间，上方时间是实际开始日期，旁边数量是任务数；下方是实际完成日期，旁边数量是完成数量。
                        橙色后方时间，上方时间是实际开始日期，旁边数量是任务数；下方是计划完成日期，旁边数量是已完成数量
                        灰色后方时间，上方时间是计划开始日期，旁边数量是任务数；下方是计划完成日期，旁边数量是已完成数量 -->
                        <div class="Box_R_Body">
                          <div class="Box_R_Body_T">
                            <div
                              class="transparent_Text Box_R"
                              style="font-weight: 100"
                            >
                              <!-- 外协任务状态不是null  日期选择就是外协时间 -->
                              {{
                                String(t.outTaskState) == "null"
                                  ? t.color == "1" || t.color == "0"
                                    ? String(t.actualBegin) == "null"
                                      ? "  "
                                      : t.actualBegin
                                    : t.color == "2"
                                    ? ""
                                    : String(t.planBegin) == "null"
                                    ? "  "
                                    : t.planBegin
                                  : t.outBegin
                              }}
                            </div>
                            <div class="transparent_Text Box_R">
                              {{ String(t.taskNum) == "null" ? 0 : t.taskNum }}
                            </div>
                          </div>
                          <div class="Box_R_Body_B">
                            <div
                              class="transparent_Text Box_R"
                              style="font-weight: 100"
                            >
                              <!-- 外协任务状态不是null  日期选择就是外协时间 -->
                              {{
                                String(t.outTaskState) == "null"
                                  ? t.color == "1" || t.color == "0"
                                    ? String(t.actualEnd) == "null"
                                      ? "  "
                                      : t.actualEnd
                                    : t.color == "2"
                                    ? ""
                                    : String(t.planEnd) == "null"
                                    ? "  "
                                    : t.planEnd
                                  : t.outEnd
                              }}
                            </div>
                            <div class="transparent_Text Box_R">
                              {{
                                String(t.prodNum) == "null"
                                  ? String(t.outReceiveNum) == "null"
                                    ? 0
                                    : t.outReceiveNum
                                  : t.prodNum
                              }}
                            </div>
                          </div>
                        </div>
                        <!-- <div class="transparent_Text Box_R">
                          {{ X.prodNum + "/" + X.taskNum }}
                        </div> -->
                      </div>
                      <img
                        class="icon_img"
                        src="~@/assets/images/KanBan/KanBan_Icon.png"
                        style="
                          width: 0.2rem;
                          height: 0.2rem;
                          margin-right: 0.1rem;
                          margin-top: 0.1rem;
                        "
                        alt=""
                      />
                    </div>
                  </div>
                </div>
              </div>
              <!-- </VueSeamless> -->
            </div>
          </div>
        </div>
        <!-- 进度条 -->
        <div
          class="item_Progress"
          :class="'Progress' + item.rateColor"
          :style="{ width: item.rate + '%' }"
        ></div>
      </div>
    </VueSeamless>
  </div>
</template>

<script>
/* eslint-disable */
import VueSeamless from "vue-seamless-scroll";
export default {
  props: {
    tableColumn: {
      type: Array,
      required: true,
    },
    Content: {
      // 数据列表
      type: Array,
      default: () => [],
    },
  },
  components: {
    VueSeamless,
  },
  // 监听属性 类似于data概念
  computed: {
    defaultOption() {
      return {
        step: 1, // 数值越大速度滚动越快
        limitMoveNum: 4, // 开始无缝滚动的数据量 this.dataList.length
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
.transparent_Text {
  color: rgba(255, 255, 255, 0.8);
}
.NoText {
  white-space: nowrap; /* 文本不换行 */
  overflow: hidden; /* 超出容器部分隐藏 */
  text-overflow: ellipsis; /* 超出部分显示省略号 */
}
.NoText_C {
  span {
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-height: 0.34rem;
  }
}
::v-deep.vueSeamless {
  > div {
    // height: 35%;
    > div {
      height: 100%;
      display: flex;
      flex-wrap: wrap;
    }
  }
}

.Index {
  width: 100%;
  // height: 100%;
  display: flex;
  flex-direction: column;
  // overflow: scroll;
  //  justify-content: space-between;
  padding: 0.05rem 0;
  .Item {
    width: 100%;
    // flex: 1;
    // height: 19.5%;
    min-height: 17.92vh;
    margin-top: 0.3%;
    padding-top: 0.09rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    border-radius: 0.06rem;
    border: 0.01rem solid;
    border-image: linear-gradient(
        90deg,
        rgba(48, 111, 255, 1),
        rgba(21, 150, 168, 1)
      )
      2 2;

    box-sizing: border-box;
    // overflow: hidden;
    // margin-top: 0.1rem;
    /**上面 */
    .Item_Top_One {
      width: 100%;
      height: 97%;
      // flex: 1;
      display: flex;
      flex-direction: column;
      padding: 0 0.18rem;
    }
    .Item_Top {
      width: 100%;
      display: flex;
      align-items: baseline;
      font-weight: bold;
      font-size: 0.18rem;
      color: #ffffff;
      text-shadow: 0px 0px 0.02rem #071e31;
      line-height: 1;
      overflow: hidden;
      div {
        margin-right: 0.2rem;
      }
      .Top_One {
        min-width: 3.3rem;
        font-weight: bold;
        font-size: 0.25rem;
        color: #ffffff;
        white-space: nowrap; /* 文本不换行 */
        overflow: hidden; /* 超出容器部分隐藏 */
        text-overflow: ellipsis; /* 超出部分显示省略号 */
        margin-right: 1rem;
      }
    }
    /**中 */
    .Itme_Cent {
      // flex: 1;
      width: 100%;
      height: calc(100% - 0.35rem);
      // height: 30%;
      // overflow: hidden;

      margin: 0.05rem 0;
      padding: 0 0.18rem;
      background: url("~@/assets/images/KanBan/KanBan_Banner@2x.png") no-repeat;
      background-size: 100% 100%;
      background-position: center;
      box-sizing: border-box;
      // display: flex;
      padding: 0.06rem 0.2rem;
      padding-right: 0;
      .Itme_Cent_R {
        flex: 1;
        height: 100%;
        display: flex;
        flex-direction: column;
        // overflow: auto;

        .Itme_Cent_R_item {
          height: 100%;
          display: flex;
          align-items: flex-start;
          width: 100%;
          // height: 100%;
          .R_item_Tielt {
            height: 100%;
            width: 2.2rem;
            display: flex;
            align-items: center;
            font-weight: bold;
            font-size: 0.18rem;
            color: #ffffff;
            line-height: 0.35rem;
            // margin-right: 0.2rem;
          }
          .R_item_R {
            flex: 1;
            display: flex;
            flex-wrap: wrap;
            height: 100%;
          }
          .R_item_X {
            display: flex;
            height: 100%;
            margin-bottom: 0.12rem;

            .R_item_X_Box {
              width: 2.7rem;
              height: 100%;
              display: flex;
              align-items: center;
              // justify-content: space-between;
              padding-right: 0.1rem;
              box-sizing: border-box;
              border-radius: 0.01rem;
              margin-right: 0.1rem;
              // margin-bottom: 0.14rem;
              line-height: 0.34rem;
            }
            // .R_item_X_Box0 {
            //   border: 0.01rem solid #869ef6;
            // }
            .R_item_X_Box0 {
              border: 0.01rem solid #23a401;
            }
            .R_item_X_Box1 {
              border: 0.01rem solid #ffb800;
            }
            // .R_item_X_Box3 {
            //   border: 0.01rem solid #fe0000;
            // }
            .R_item_X_Box2 {
              border: 0.01rem solid #0c3755;
            }
            .R_item_X_Box3 {
              border: 0.01rem solid #445166;
            }

            .Box_L {
              width: 0.74rem;
              height: 100%;
              font-weight: bold;
              font-size: 0.14rem;
              color: #ffffff;
              // padding-left: 0.1rem;
              box-sizing: border-box;
              display: flex;
              align-items: center;
              justify-content: center;
            }
            .Box_L0 {
              background: #23a401;
            }
            .Box_L1 {
              background: #ffb800;
            }
            // .Box_L3 {
            //   background: #fe0000;
            // }
            .Box_L2 {
              background: #0c3755;
            }
            .Box_L3 {
              background: #445166;
            }
            .Box_R {
              font-weight: bold;
              font-size: 0.15rem;
            }
            .Box_R_Body {
              display: flex;
              flex-direction: column;
              width: 66%;
              margin-left: 4%;
              .Box_R_Body_T {
                display: flex;
                justify-content: space-between;
                align-items: center;
                .transparent_Text {
                  line-height: normal;
                  color: rgba(255, 255, 255, 0.8);
                  font-size: 0.12rem;
                }
                .NoText {
                  white-space: nowrap; /* 文本不换行 */
                  overflow: hidden; /* 超出容器部分隐藏 */
                  text-overflow: ellipsis; /* 超出部分显示省略号 */
                }
              }
              .Box_R_Body_B {
                display: flex;
                justify-content: space-between;
                align-items: center;
                .transparent_Text {
                  line-height: normal;
                  color: rgba(255, 255, 255, 0.8);
                  font-size: 0.12rem;
                }
                .NoText {
                  white-space: nowrap; /* 文本不换行 */
                  overflow: hidden; /* 超出容器部分隐藏 */
                  text-overflow: ellipsis; /* 超出部分显示省略号 */
                }
              }
            }
            &:last-child {
              > img {
                display: none;
              }
            }
          }
        }
      }
      // .Itme_Cent_L {
      //   width: 1.28rem;
      //   display: flex;
      //   flex-direction: column;
      //   align-items: center;
      //   justify-content: center;
      //   font-weight: bold;
      //   font-size: 0.28rem;
      //   margin-right: 0.3rem;
      //   .Itme_Cent_L_One {
      //     text-shadow: 0px 0px 0.08rem rgba(0, 150, 255, 0.4);
      //     text-transform: none;
      //     background: linear-gradient(180deg, #ffffff 42%, #bce7ff 81%);
      //     -webkit-background-clip: text; /*将设置的背景颜色限制在文字中*/
      //     -webkit-text-fill-color: transparent; /*给文字设置成透明*/
      //   }
      //   .Itme_Cent_L_Tow {
      //     font-weight: bold;
      //     font-size: 0.23rem;
      //     color: #ffffff;
      //     text-shadow: 0px 0px 0.03px rgba(28, 197, 253, 0.72);
      //   }
      // }
    }

    .item_Progress {
      height: 3%;

      border-radius: 0.02rem;
      border: 0.01rem solid;
    }

    .Progress1 {
      background: linear-gradient(90deg, #0364db 0%, #04f5ec 100%);
      border-image: linear-gradient(
          90deg,
          rgba(4, 114, 229, 1),
          rgba(3, 255, 255, 1)
        )
        1 1;
    }
    .Progress2 {
      background: linear-gradient(90deg, #f89945 0%, #fcbb5f 100%);
    }
    .Progress3 {
      background: linear-gradient(90deg, #c33c2a 0%, #e94d4d 100%);
    }

    &:nth-child(1) {
      margin: 0;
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
.item {
  border-radius: 4px;
  // border: solid 1px #6990d1;
  padding: 0.04rem;
}
.title_item {
  width: 100%;
  font-size: 0.17rem;
  font-family: SimSun;
}
</style>
