<template>
  <div
    v-loading="loading"
    class="production_container"
    style="background-color: #fff"
  >
    <header>
      <div class="satate">
        <div v-if="success" class="success">已就绪</div>
        <div v-else class="error">未就绪</div>
        <!-- style="opacity: 0;" -->
        <el-input
          ref="planIdInput"
          style="opacity: 0;"
          v-model="planId"
          @change="planIdChange"
          @blur="planBlur"
        />
      </div>
      感谢您的辛勤付出!
      <!-- 长江印业欢迎您, 感谢您的辛勤付出! -->
    </header>
    <div class="main_container">
      <div class="left_con">
        <div class="img">
          <el-image :src="userInfo.picture" style="width: 55%; height: 3rem">
            <div slot="error" class="image-slot">
              <i class="el-icon-picture-outline" />
            </div>
          </el-image>
        </div>
        <div class="info">
          <div>
            工号: <span>{{ userInfo.employeeId }}</span>
          </div>
          <div>
            姓名: <span>{{ userInfo.username }}</span>
          </div>
        </div>
        <div class="time">
          <div>
            <div>{{ dataInfo.time }}</div>
            <div>{{ dataInfo.week }}</div>
          </div>
          <div>
            <div>温度: {{ dataInfo.temperature }} 度</div>
            <div>湿度: {{ dataInfo.humidity }} %</div>
          </div>
        </div>
      </div>
      <div class="right_con">
        <div class="mach_con">
          <!-- 第一行 -->
          <div class="mach_item flex_row">
            <div class="item_title item flex_column">
              <div>
                <div class="code">{{ task.workCode }}</div>
                <div class="name">{{ task.customerName }}</div>
              </div>
              <el-tooltip effect="dark" :content="task.title" placement="top">
                <div class="part_name">
                  {{ task.title || "------" }}
                </div>
              </el-tooltip>
            </div>
            <div class="mach_mat item flex_row">
              <div class="left">
                <div class="mat_title">纸张名称</div>
                <div class="mat_title">小料尺寸</div>
                <div class="mat_title">
                  {{ task.businessType == "GRAVURE" ? "成活尺寸" : "" }}
                </div>
                <div class="mat_title" />
                <div
                  v-show="
                    task.materialState === 1 || task.materialState === '1'
                  "
                  class="mat_title"
                >
                  自动计数
                </div>
              </div>
              <div id="none_bg_bor_sel" class="right">
                <!-- 纸张名称 -->
                <div class="input_item">
                  <el-input v-model="task.paper" readonly size="mini" />
                </div>
                <!-- 小料尺寸 -->
                <div class="input_item">
                  <el-input v-model="task.materialSpec" readonly size="mini" />
                </div>
                <div class="input_item">
                  <el-input
                    v-if="task.businessType == 'GRAVURE'"
                    v-model="task.moldingSize"
                    readonly
                    size="mini"
                  />
                  <el-input v-else v-model="value" readonly size="mini" />
                </div>
                <div class="input_item">
                  <el-input v-model="value" readonly size="mini" />
                </div>
                <div class="input_item">
                  <el-input
                    v-show="
                      task.materialState === 1 || task.materialState === '1'
                    "
                    v-model="task.arriveNumber"
                    readonly
                    size="mini"
                  />
                </div>
              </div>
            </div>
            <div class="mach_mat item flex_row">
              <div class="left">
                <div class="mat_title">印色信息</div>
                <div class="mat_title">成品名称</div>
                <div class="mat_title">成品尺寸</div>
              </div>
              <div id="none_bg_bor_sel" class="right">
                <div class="input_item">
                  <el-input v-model="task.colorStr" readonly size="mini" />
                </div>
                <div class="input_item">
                  <el-input v-model="task.prodName" readonly size="mini" />
                </div>
                <div class="input_item">
                  <el-input v-model="task.prodSpec" readonly size="mini" />
                </div>
                <div class="input_item">
                  <el-input v-model="value" readonly size="mini" />
                </div>
                <div class="input_item">
                  <el-input v-model="value" readonly size="mini" />
                </div>
              </div>
            </div>
            <div class="mach_plan_time flex_column">
              <div class="time_itme flex_row">
                <span>计划开始</span>
                <div class="time_input">
                  {{ task.start }}
                </div>
              </div>
              <div class="time_itme flex_row">
                <span>计划完成</span>
                <div class="time_input">
                  {{ task.end }}
                </div>
              </div>
              <div class="time_itme flex_row">
                <span>实际开始</span>
                <div class="time_input">
                  {{ task.beginModified }}
                </div>
              </div>
              <div class="time_itme flex_row">
                <span>生产耗时</span>
                <div class="time_input">
                  {{ task.parentUsedTime }}/{{ task.usedTimeTotal }}
                </div>
              </div>
            </div>
          </div>
          <!-- 第二行 -->
          <div class="mach_item flex_row">
            <div class="mach_desc item flex_column">
              <div class="desc_label">生产说明:</div>
              <div class="desc_con">
                {{ task.printRemark || "-" }}
              </div>
            </div>
            <div class="mach_los item flex_column taskfinish-block">
              <span class="tit">完成</span>
              <div class="num_box">
                <div class="num">
                  <span class="label">计划:</span
                  ><span class="val">{{ task.planFinishNumber }}</span>
                </div>
                <div class="num">
                  <span class="label">累计:</span
                  ><span class="val">{{ task.finishTotal }}</span>
                </div>
                <div class="num num-input">
                  <el-input
                    ref="taskFinish"
                    v-model="task.finish"
                    size="mini"
                    type="number"
                    placeholder="报工数量"
                    @input="check_price('finish', task.finish)"
                  />
                </div>
              </div>
            </div>
            <div class="mach_los item flex_column taskloss-block">
              <span class="tit">折损</span>
              <div class="num_box">
                <div class="num">
                  <span class="label">计划:</span
                  ><span class="val">{{ task.planLossNumber }}</span>
                </div>
                <div class="num">
                  <span class="label">累计:</span
                  ><span class="val">{{ task.lossTotal }}</span>
                </div>
                <div class="num num-input">
                  <el-input
                    ref="taskLoss"
                    v-model="task.loss"
                    placeholder="折损数量"
                    size="mini"
                    type="number"
                  />
                </div>
              </div>
            </div>
            <div
              id="none_bg_bor_sel"
              class="mach_los mach_optioner item flex_column taskpeople-block"
            >
              <span class="tit">工作信息</span>
              <div class="num_box task-peoples">
                <el-select
                  ref="taskPeoples"
                  v-model="task.peoples"
                  size="mini"
                  popper-class="peoples-select"
                  multiple
                  placeholder="请选择操作人"
                >
                  <el-option
                    v-for="item in opters"
                    :key="item.id"
                    :label="item.username"
                    :value="item.id"
                  />
                </el-select>
              </div>
            </div>
          </div>
          <!-- 第三行 -->
          <div class="mach_item flex_row">
            <div class="mach_master">
              <div
                v-for="item in machFinish.wagesItems"
                :key="item.id"
                class="master flex_row"
              >
                <div class="mas_item">
                  {{ item.peopleName }}
                </div>
                <div class="mas_item">日:{{ item.dayWages }}</div>
                <div class="mas_item">周:{{ item.weekWages }}</div>
                <div class="mas_item">月:{{ item.monthWages }}</div>
              </div>
            </div>
            <div class="mach_option">
              <div class="option_btn">
                <button
                  style="cursor: pointer"
                  @click="showOtherWorkload"
                >
                  其他工作量
                </button>
                <el-button  @click="finishWork"
                  >报工</el-button
                >
              </div>
            </div>
          </div>
          <div class="msg flex_row">
            <div class="con_input flex_row" style="width: 100%">
              <span> 通知公告: </span>
              <el-input
                v-model="jiaValue"
                type="textarea"
                readonly
                autosize
                placeholder="请输入内容"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- <footer class="flex_column">
      <div class="bottom_text">
        苏州久软信息科技有限公司<span></span>
      </div>
    </footer> -->
    <el-dialog
      class="dioShow"
      top="35vh"
      :visible.sync="dioShow"
      width="30%"
      :show-close="false"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
    >
      <div>
        <h2 style="margin-bottom: 15px">提示</h2>
        <span>请扫描生产任务码 </span>
      </div>
    </el-dialog>
    <otherworkload-form
      ref="otherworkload-form"
      :work-group="task.workGroup"
      :operators="opters"
    />
  </div>
</template>

<script>
import axios from "axios";
import moment from "moment";
import {
  getDetaills,
  fastFinish,
  getUserDetails,
  getByUserId,
  getByUserHeadImg,
} from "@/api/production/appearPart";
import mesMethods from "@/api/production/mes-plate";
import { mapState } from "vuex";
import otherworkloadForm from "@/components/otherWorkload";
(function (win) {
  var tid;
  function refreshRem() {
    const designSize = 1920; // 设计图尺寸
    const html = document.documentElement;
    const wW = html.clientWidth; // 窗口宽度
    const rem = (wW * 100) / designSize;
    document.documentElement.style.fontSize = rem + "px";
  }
  win.addEventListener(
    "resize",
    function () {
      clearTimeout(tid);
      if (document.documentElement.clientWidth < 1380) {
        return false;
      } else {
        tid = setTimeout(refreshRem, 300);
      }
    },
    false
  );
  win.addEventListener(
    "pageshow",
    function (e) {
      if (e.persisted) {
        // 浏览器后退的时候重新计算
        clearTimeout(tid);
        tid = setTimeout(refreshRem, 300);
      }
    },
    false
  );
  refreshRem();
})(window);

export default {
  name: "PrintMes",
  filters: {
    timerFilter(val) {
      let str = val.substring(5, 16).split("");
      str[2] = "/";
      str = str.join("");
      return str;
    },
  },
  components: {
    otherworkloadForm,
  },
  data() {
    return {
      success: false,
      opters: [],
      dataInfo: {
        week: "",
        time: "",
        temperature: "23",
        humidity: "73",
      },
      userInfo: {
        picture: "",
      },
      task: {},
      jiaValue: "",
      info: {},
      machFinish: { wagesItems: [] },
      taskCopy: {
        afterRemark: "",
        businessType: "",
        beginModified: null,
        colorStr: "",
        colors: null,
        customerName: "",
        deputyPeoples: null,
        dieId: null,
        end: "",
        finish: null,
        finishTotal: null,
        formRemark: null,
        loss: null,
        lossTotal: null,
        machId: "",
        workTime: "",
        materialSpec: "",
        paper: "",
        parentUsedTime: null,
        partId: "",
        partName: "",
        peoples: [],
        planPrintId: "",
        planFinishNumber: null,
        planLossNumber: null,
        processDesc: "",
        processId: "",
        processName: "",
        prodId: "",
        prodName: "",
        prodSpec: "",
        setNo: null,
        start: "",
        state: null,
        title: "",
        usedTime: null,
        usedTimeTotal: null,
        workAfterId: "",
        workCode: "",
        workFormId: null,
        workId: "",
        workGroup: "",
      },
      value: "",
      time: null,
      dioShow: false,
      planId: "",
      loading: false,
      selectInputName: "",
    };
  },
  created() {
    this.getEnvironmentInfo();
    this.task = this.taskCopy;
    this.dataInfo.week = this.getWeek(Date.now());
    this.dataInfo.time = moment().format("YYYY年MM月DD日");
  },
  mounted() {
    this.$refs.planIdInput.focus();
    this.success = true;
    document.onkeydown = (e) => {
      const _key = window.event.keyCode;
      // 触发回车
      if (_key === 13) {
        this.$refs.planIdInput.focus();
        this.success = true;
      }
    };
  },
  computed: {
    ...mapState({
      tooltipDisabled: (state) => state.settings.showTip,
    }),
  },
  methods: {
    getWeek(date) {
      // 参数时间戳
      const week = moment(date).day();
      switch (week) {
        case 1:
          return "星期一";
        case 2:
          return "周星期二";
        case 3:
          return "星期三";
        case 4:
          return "星期四";
        case 5:
          return "星期五";
        case 6:
          return "星期六";
        case 0:
          return "星期天";
      }
    },
    // 输入框数字保留两位小数
    check_price(name, num) {
      var price = "" + num;
      price = price
        .replace(/[^\d.]/g, "") // 清除“数字”和“.”以外的字符
        .replace(/\.{2,}/g, ".") // 只保留第一个. 清除多余的
        .replace(".", "$#$")
        .replace(/\./g, "")
        .replace("$#$", ".")
        .replace(/^(\-)*(\d+)\.(\d\d).*$/, "$1$2.$3"); // 只能输入两个小数
      if (price.indexOf(".") < 0 && price != "") {
        // 以上已经过滤，此处控制的是如果没有小数点，首位不能为类似于 01、02的金额
        price = parseFloat(price);
      }
      this.task[name] = price;
    },
    // 操作人查询
    queryOpter(machId) {
      mesMethods.queryOptioner(machId).then((res) => {
        if (res.success) {
          res.data.content.forEach((item) => {
            item.peopleId = item.id;
          });
          this.opters = res.data.content;
          if (localStorage.getItem("activePeoples")) {
            const peoples = JSON.parse(localStorage.getItem("activePeoples"));
            const arr = [];
            peoples.forEach((item) => {
              this.opters.forEach((elItem) => {
                if (item == elItem.id) {
                  arr.push(elItem.id);
                }
              });
            });
            this.task.peoples = arr;
          }
        }
      });
    },
    handleLoss() {
      // 折损
      if (this.task) {
        this.task.loss = 0;
        // 套数:套数计划-套数累计
        let tao =
          (this.task.planFinishNumber || 0) - (this.task.finishTotal || 0);
        if (tao < 0) {
          tao = 0;
        }
        this.task.finish = tao;
        // 版数
        let ban =
          (this.task.formeNumber || 0) - (this.task.banFinishTotal || 0);
        if (ban < 0) {
          ban = 0;
        }
        this.task.banFinish = ban;
      }
    },
    // 任务id输入框失去焦点
    planBlur() {
      this.success = false;
    },
    async planIdChange(val) {
      this.planId = "";
      if (val.length == 19) {
        this.loading = true;

        this.userInfo = {};
        const res = await getDetaills(val);
        if (res.success) {
          this.task = res.data.content;
          this.queryOpter(this.task.machId || null);
          this.handleLoss();
          this.loading = false;
          this.dioShow = false;
        } else {
          this.loading = false;
        }
      } else if (val.length == 12) {
        this.finishWork();
      } else if (val.length <= 10) {
        // 代表扫描了工号
        const res = await getUserDetails(val);
        if (res.data.content) {
          console.log(this.opters, "?x");
          let flag = false;
          this.opters.some((item) => {
            if (item.id == res.data.content[0].id) {
              if (this.task.peoples == null) {
                this.task.peoples = [item.id];
              } else {
                if (!this.task.peoples.includes(item.id)) {
                  this.task.peoples.push(item.id);
                }
              }
              this.userInfo = res.data.content[0];
              flag = true;
              return true;
            }
          });
          if (!flag) {
            this.$message({
              message: "操作人不包含该员工信息",
              type: "warning",
            });
          } else {
            const res2 = await getByUserId(this.userInfo.id);
            if (res2.success) {
              getByUserHeadImg(res2.data.content.id).then((r3) => {
                if (r3.data.content) {
                  this.$set(this.userInfo, "picture", r3.data.content[0].path);
                } else {
                  this.$set(this.userInfo, "picture", "");
                }
              });
            }
          }
        }
      }
    },
    // 报工
    async finishWork() {
      // 12位 专门报工的条码
      if (!this.task.workId) {
        this.$message({
          showClose: true,
          message: "请先录入任务",
          type: "warning",
        });
        return;
      }
      if (!this.task.finish) {
        this.$message({
          showClose: true,
          message: "请输入正确报工数量",
          type: "warning",
        });
        return;
      }
      if (!this.task.peoples.length > 0) {
        this.$message({
          showClose: true,
          message: "请选择操作人",
          type: "warning",
        });
        return;
      }
      this.loading = true;
      const res = await fastFinish(this.task);
      if (res.success) {
        window.localStorage.setItem(
          "activePeoples",
          JSON.stringify(this.task.peoples)
        );

        this.$message({
          showClose: true,
          message: "报工完成",
          type: "success",
        });
        this.task = this.taskCopy;
        this.loading = false;
      } else {
        this.loading = false;
      }
    },
    // 显隐其他工作量
    showOtherWorkload() {
      this.$refs["otherworkload-form"].isShow =
        !this.$refs["otherworkload-form"].isShow;
    },
    selectInput(name) {
      this.selectInputName = name;
    },
    peoplesChange(val) {
      if (this.selectInputName) {
        this.$nextTick(() => {
          this.$refs[this.selectInputName][0].focus();
          this.selectInputName = "";
        });
      }
    },
    getEnvironmentInfo() {
      axios
        .get(`${window.InstrumentData_URL}/GetInstrumentData?key=${window.InstrumentData_CODE}`)
        .then((res) => {
          if (res.data.success) {
            Object.keys(res.data.data).forEach((key) => {
              if (key.indexOf("温度") > -1) {
                this.dataInfo.temperature = res.data.data[key];
              } else if (key.indexOf("湿度") > -1) {
                this.dataInfo.humidity = res.data.data[key];
              }
            });
          }
        });
    },
  },
};
</script>

<style lang="scss" scoped>
@import "@/assets/styles/pageStyle/reportWorkload.scss";
.selectTitle {
  display: flex;
  span {
    display: inline-block;
    min-width: 100px;
    font-weight: 600;
    font-size: 16px;
    text-align: center;
    padding: 5px 0;
  }
}
.selectInput ::v-deep .el-input-group__append {
  padding: 0 5px;
}
.production_container header {
  position: relative;

  .satate {
    position: absolute;
    left: 5%;
    top: 36%;
    font-size: 24px;
    font-weight: 500;
  }

  .success {
    color: green;
  }

  .error {
    color: red;
  }
}

.dioShow ::v-deep .el-dialog__header {
  display: none;
}

::v-deep .el-textarea__inner {
  resize: none;
}

::-webkit-scrollbar-thumb {
  background-color: #b5b1b1;
}

.num-input {
  justify-content: flex-end;
  position: relative;

  .el-input {
    ::v-deep .el-input__inner {
      color: #9d9d9d;
      border: none;
      background-color: #efefef;
      font-size: 30px;
      text-align: right;
      height: 35px;
      line-height: 35px;
    }
  }

  .loss-div,
  .finish-div {
    position: absolute;
    right: 0;
    text-align: right;
    top: -5px;
    width: 100%;
    font-size: 34px;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
    border: none !important;
    padding: 0 !important;
  }
}
</style>
<style>
/* 消息提示 */
.el-message .el-icon-success {
  font-size: 20px !important;
}

.el-message .el-icon-warning {
  font-size: 20px !important;
}
</style>
<style rel="stylesheet/scss" lang="scss">
@import "@/assets/styles/pageStyle/reportWorkload-ele-recover.scss";

// 提示框图表大小
.el-message--warning {
  font-size: 14px;
}

.peoples-select {
  min-width: 100px !important;
}

.taskloss-block,
.taskfinish-block,
.taskpeople-block:hover {
  cursor: pointer;
}
</style>
