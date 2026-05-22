<template>
  <div id="mesTaskList" v-loading="listDataLoading" class="title_select">
    <div class="option_head">
      <div class="num_box">
        任务数 :
        <el-tooltip
          class="item"
          :disabled="!tooltipDisabled"
          effect="dark"
          content="任务数"
          placement="top-start"
        >
          <span> {{ total }}</span>
        </el-tooltip>
        /
        <el-tooltip
          class="item"
          :disabled="!tooltipDisabled"
          effect="dark"
          content="总任务数"
          placement="top-start"
        >
          <span> {{ allMachineTasknum }}</span>
        </el-tooltip>
        <!-- 打开报工历史 -->
        <div class="artisanHistory" @click="$emit('workRecord')">
          <span>报工历史</span>
        </div>
      </div>
      <div class="option">
        <div class="search-box">
          <el-input
            v-model="queryParams.blurry"
            placeholder="搜索"
            @change="searchChange($event)"
            @keyup.enter.native="getData(selectedMach.id)"
          >
            <el-button
              slot="append"
              size="mini"
              icon="el-icon-search"
              @click="getData(selectedMach.id)"
            />
          </el-input>
        </div>
        <el-input
          v-model="selectedMach.deptName"
          readonly
          size="mini"
          placeholder="印刷车间"
          class="option_input center_input ml-15"
        />
        <el-select
          v-model="activeProcess"
          size="mini"
          placeholder="工艺"
          class="option_input ml-15 select_width"
          value-key="id"
          clearable
          @change="processChange"
        >
          <el-option
            v-for="item in processList"
            :key="item.id"
            :label="item.name"
            :value="item"
          />
        </el-select>
        <el-select
          v-model="activeMachine"
          size="mini"
          filterable
          placeholder="印刷设备"
          class="option_input ml-15 select_width"
          value-key="id"
          @change="machChange"
        >
          <el-option
            v-for="item in machineList"
            :key="item.id"
            :label="item.name"
            :value="item"
          />
        </el-select>
        <el-button class="ml-15" type="text" @click="setMachineId">
          <el-tooltip
            class="item"
            :disabled="!tooltipDisabled"
            effect="light"
            content="设置左侧默认机器"
            placement="top-start"
          >
            <i class="el-icon-setting" />
          </el-tooltip>
        </el-button>
      </div>
    </div>
    <ul>
      <li
        v-for="(item, index) in listData"
        :key="index"
        style="cursor: pointer"
      >
        <div
          :class="{ info: true, flex_row: true, check_task: item.isCheck }"
          @click="taskTap(item)"
        >
          <div class="task_state flex_column">
            <el-tooltip
              class="item"
              :disabled="item.emergState === 'NORMAL'"
              effect="dark"
              :content="handleEmergState(item)"
              placement="top-start"
            >
              <div
                :class="{
                  state: true,
                  stop: item.emergState === 'STOP',
                  emergy: item.emergState === 'URGENT'
                }"
              >
                {{
                  item.emergState === "STOP"
                    ? "挂起"
                    : item.emergState === "URGENT"
                    ? "加急"
                    : ""
                }}
              </div>
            </el-tooltip>
          </div>
          <div class="task_title flex_column">
            <el-tooltip
              class="item"
              :disabled="!tooltipDisabled"
              effect="light"
              content="工单号"
              placement="top-start"
            >
              <div class="title_item text_hidden">
                {{ item.workCode }} / {{ item.customerName }}
              </div>
            </el-tooltip>
            <el-tooltip
              class="item"
              :disabled="!tooltipDisabled"
              effect="light"
              :content="`成品名：${item.prodName}`"
              placement="top-start"
            >
              <div class="title_item text_hidden">
                {{ item.prodName }}
              </div>
            </el-tooltip>
            <el-tooltip
              class="item"
              effect="dark"
              :content="item.title"
              placement="top"
            >
              <div class="title_item font_weight text_hidden">
                {{ item.title }}
              </div>
            </el-tooltip>
          </div>
          <div class="task_desc flex_column">
            <div class="upper mat_item">
              <el-tooltip
                :disabled="
                  !tooltipDisabled ||
                  (item.materials && item.materials.length > 0)
                    ? false
                    : true
                "
                class="item"
                effect="light"
                :content="
                  item.materials && item.materials.length > 0
                    ? item.materials[0].materialName
                    : ''
                "
                placement="top-start"
              >
                <div>
                  用料：{{
                    item.materials && item.materials.length > 0
                      ? item.materials[0].materialName
                      : ""
                  }}
                </div>
              </el-tooltip>

              <div
                class="mat_state"
                :style="{
                  background: item.materialState === 0 ? 'gray' : 'green'
                }"
              >
                {{ item.materialState === 0 ? "未" : "到" }}
              </div>
            </div>
            <div class="down mat_item">
              <el-tooltip
                class="item"
                effect="light"
                :content="'说明:' + (item.printRemark ? item.printRemark : '')"
                placement="top-start"
              >
                <div class="explain">
                  {{ "说明:" + (item.printRemark || "") }}
                </div>
              </el-tooltip>
              <el-tooltip
                :disabled="!tooltipDisabled"
                class="item"
                effect="light"
                content="查看版辊"
                placement="top-start"
              >
                <div
                  class="open-pdf"
                  style="right:0.3rem;"
                  @click="showFileDialog(item, '版辊')"
                >
                  版辊
                </div>
              </el-tooltip>
              <el-tooltip
                :disabled="!tooltipDisabled"
                class="item"
                effect="light"
                content="查看烫金"
                placement="top-start"
              >
                <div
                  class="open-pdf"
                  style="right:0.3rem;top:0.22rem;"
                  @click="showFileDialog(item, '烫金')"
                >
                  烫金
                </div>
              </el-tooltip>
              <el-tooltip
                :disabled="!tooltipDisabled"
                class="item"
                effect="light"
                content="查看pdf"
                placement="top-start"
              >
                <div class="open-pdf" @click="showPDF(item, 'PDF')">PDF</div>
              </el-tooltip>
              <el-tooltip
                :disabled="!tooltipDisabled"
                class="item"
                effect="light"
                content="查看pdf"
                placement="top-start"
              >
                <div class="open-ppf" @click="showPDF(item, 'PPF')">PPF</div>
              </el-tooltip>
            </div>
          </div>
          <div class="task_size flex_column">
            <el-tooltip
              class="item"
              effect="light"
              :disabled="!tooltipDisabled"
              content="任务数量"
              placement="top-start"
            >
              <div class="num">{{ item.number }}</div>
            </el-tooltip>
            <el-tooltip
              class="item"
              :disabled="!tooltipDisabled"
              effect="light"
              content="成品尺寸"
              placement="top-start"
            >
              <div class="size">{{ item.prodSpec }}</div>
            </el-tooltip>
          </div>
          <div class="task_mat flex_row">
            <div
              v-for="(ele, idx) in item.printProcessList"
              :key="idx"
              :class="{
                finish: ele.finished,
                box: true,
                unfinish: !ele.finished
              }"
            >
              <el-tooltip
                :disabled="!tooltipDisabled"
                class="item"
                effect="light"
                content="完成数/任务数"
                placement="top-start"
              >
                <div class="inside_box">
                  {{ ele.finishNumber }}/{{ ele.number }}
                </div>
              </el-tooltip>
              {{ ele.processName }}
            </div>
          </div>
          <div class="task_time flex_column">
            <el-tooltip
              effect="light"
              :disabled="!tooltipDisabled"
              content="开始时间"
              placement="top-start"
            >
              <div class="time">开始时间:{{ item.start | timerFilter }}</div>
            </el-tooltip>
            <el-tooltip
              effect="light"
              :disabled="!tooltipDisabled"
              content="完成时间"
              placement="top-start"
            >
              <div class="time">完成时间:{{ item.end | timerFilter }}</div>
            </el-tooltip>
          </div>
          <div class="task_time flex_column">
            <el-tooltip
              effect="light"
              :disabled="!tooltipDisabled"
              content="计划耗时"
              placement="top-start"
            >
              <div class="time">计划耗时:{{ item.start | timerFilter }}</div>
            </el-tooltip>
            <el-tooltip
              effect="light"
              :disabled="!tooltipDisabled"
              content="预警偏离"
              placement="top-start"
            >
              <div class="time">预警偏离:{{ item.end | timerFilter }}</div>
            </el-tooltip>
          </div>
          <div class="task_Btns">
            <button style="cursor: pointer" @click="showSop(item)">SOP</button>
            <button style="cursor: pointer" @click="record(item)">档案</button>
            <button
              style="cursor: pointer"
              @click="showFileDialog(item, '刀模')"
            >
              刀模
            </button>
            <button style="cursor: pointer" @click="toFullView(item.workId)">
              全景
            </button>
          </div>
          <div class="opt_btn">
            <button
              v-if="!selectedMach.finishLimit || item.machFirst"
              v-permission="['admin', 'planprint:begin']"
              style="cursor: pointer"
              @click="getWork(item)"
            >
              {{ item.state ? (item.state === 1 ? "开工" : "生产") : "准备" }}
            </button>
          </div>
        </div>
        <div class="progress">
          <el-progress
            v-if="item.progress"
            :color="item.progressColor"
            :show-text="false"
            :stroke-width="10"
            :percentage="item.progress >= 0 ? item.progress : 0"
          />
        </div>
      </li>
    </ul>
    <el-pagination
      :current-page.sync="queryParams.current"
      :page-size.sync="queryParams.size"
      layout="total,prev, pager, next, jumper,sizes"
      :page-sizes="[10, 15, 20, 30]"
      :total="total"
      @current-change="pageChange"
      @size-change="handleSizeChange"
    />
    <!-- pdf弹窗 -->
    <div v-if="pdf.show" class="pdf-block">
      <div class="pdf-embed">
        <div class="close-pdf" @click="closePDF">
          <el-button icon="el-icon-close" circle />
        </div>
        <embed v-if="pdf.show" :src="pdf.current" width="800" height="100%" />
      </div>
      <div class="pdf-footer">
        <el-button
          :disabled="pdf.count === 0"
          icon="el-icon-arrow-left"
          circle
          @click="handlePre"
        />
        <el-button
          :disabled="pdf.count === pdf.files.length - 1"
          icon="el-icon-arrow-right"
          circle
          @click="handleNext"
        />
      </div>
    </div>
    <archiveIdForm ref="archiveIdForm" />
    <fileDialog ref="fileDialog" />
  </div>
</template>

<script>
import fileDialog from "../../components/fileDialog.vue";
import archiveIdForm from "../model/archiveForm";
import mesMethods from "@/api/production/mes-print";
import request from "@/utils/request";
import { openWindowsLink } from "@/utils";
import qs from "qs";
export default {
  filters: {
    timerFilter(val) {
      let str = val.substring(5, 16).split("");
      str[2] = "/";
      str = str.join("");
      return str;
    }
  },
  components: { archiveIdForm, fileDialog },
  props: {
    tooltipDisabled: {
      required: true,
      type: Boolean
    },
    // 对接api地址
    modelApi: {
      required: true,
      type: Array
    },
    // 设备下拉框
    machineList: {
      required: true,
      type: Array
    },
    // 选中的设备
    selectedMach: {
      required: true,
      type: Object
    },
    // 工艺下拉框
    processList: {
      required: true,
      type: Array
    },
    // 选中的工艺
    selectedProcess: {
      required: true,
      type: Object
    }
  },
  data() {
    return {
      queryParams: {
        size: 10,
        current: 1,
        isPress: false
      },
      // 任务数
      total: 0,
      // 总任务数
      allMachineTasknum: 0,
      // 列表
      listData: [],
      // 列表加载
      listDataLoading: false,
      // 准备开工加载
      getWorkLoading: false, // 开工限制按钮 避免快速点击开工按钮数据切换过快vue监控失常导致dom显示混乱
      // 选中的任务
      currentTask: null,
      // 选中的设备,如果需要用到选中设备使用selectedMach,emit中会修改父组件传值,activeMachine只是为了不直接修改父组件
      activeMachine: {},
      // 选中的工艺,如果需要用到选中设备使用selectedMach,emit中会修改父组件传值,activeMachine只是为了不直接修改父组件
      activeProcess: {},
      // pdf
      pdf: {
        show: false,
        current: 0,
        files: [],
        count: 0
      }
    };
  },
  watch: {
    // 工艺选择改变时
    selectedProcess: {
      handler(val) {
        if (val) {
          this.activeProcess = { ...this.selectedProcess };
        }
      },
      deep: true
    },
    // selectedMach选中设备改变时
    selectedMach: {
      handler(val) {
        if (val) {
          this.activeMachine = { ...this.selectedMach };
          this.getData(this.selectedMach.id);
        }
      },
      deep: true
    }
  },
  mounted() {
    this.queryMachineTasknum();
    // tabs切换显示时
    // 赋值父组件传过来的选中工艺
    if (this.selectedProcess.id) {
      this.activeProcess = { ...this.selectedProcess };
    }
    // 赋值父组件传过来的选中设备
    if (this.selectedMach.id) {
      this.activeMachine = { ...this.selectedMach };
      this.getData(this.selectedMach.id);
    }
  },
  methods: {
    pageChange(val) {
      this.queryParams.current = val;
      this.getData(this.selectedMach.id);
    },
    handleSizeChange(val) {
      this.queryParams.size = val;
      this.getData(this.selectedMach.id);
    },
    // 查看sop
    async showSop(row) {
      const res = await mesMethods.getWork(row.workId);
      if (res.success) {
        let i = 0;
        res.data.content.parts.some((item, index) => {
          if (row.partId === item.id) {
            i = index;
            return true;
          }
        });
        const params = {
          currentPart: res.data.content.parts[i],
          pricingFormingDtoList: res.data.content.formings,
          prodName: res.data.content.prodName,
          workCode: res.data.content.code,
          state: res.data.content.state
        };
        params.currentPart = Object.assign(params.currentPart, {
          pricingPrepressDtoList: params.currentPart.prepressDtos,
          pricingPrintDtoList: params.currentPart.printDtos,
          pricingAfterDtoList: params.currentPart.afterDtos
        });
        this.$emit("sopDialog", params, row.processName);
      }
    },
    // 查看档案
    async record(row) {
      console.log(row);
      if (!row.archiveId) {
        this.$message({
          message: "暂无文件",
          type: "warning"
        });
      } else {
        const res = await mesMethods.getArchive(row.archiveId);
        if (res.success) {
          console.log(res.data.contnet, "form");
          this.$refs.archiveIdForm.showArchiveDia(res.data.content);
        }
      }
    },
    // 查看刀模
    async showFileDialog(item, type) {
      let res = null;
      let title = "";
      if (type == "刀模") {
        res = await mesMethods.partDie(item.partId);
        title = "刀模信息";
      } else if (type == "烫金") {
        res = await mesMethods.partGold(item.partId);
        title = "烫金信息";
      } else {
        res = await mesMethods.getPartRoller(item.partId);
        title = "版辊信息";
      }
      if (res.success) {
        if (res.data.content.length < 1) {
          this.$message({
            message: `未查询到${title}`,
            type: "warning"
          });
        } else {
          this.$nextTick(() => {
            this.$refs.fileDialog.showDialog(title, res.data.content);
          });
        }
      }
    },
    // 跳转全景
    toFullView(id) {
      const text = this.$router.resolve({
        path: "/fullview",
        query: {
          id
        }
      });
      // 打开一个新的页面
      window.open(text.href, "_blank");
    },
    // 获取所有印刷设备任务数
    async queryMachineTasknum() {
      const res = await mesMethods.queryMachineTasknum();
      if (res.success) {
        this.allMachineTasknum = res.data.content;
      }
    },
    // 获取列表数据
    async getData(machId) {
      if (machId) {
        this.$set(this.queryParams, "machId", machId);
      }
      this.listDataLoading = true;
      // 列表最后一页最后一个生产后最后一页就没数据来 所以在请求数据的时候current页要往前减一页
      if (this.listData.length === 1 && this.queryParams.current >= 2) {
        this.queryParams.current--;
      }
      const res = await mesMethods.query(this.queryParams);
      if (res.success) {
        if (res.data.content.length > 0) {
          res.data.content.forEach(item => {
            let str = "";
            item.partName ? (str = str + item.partName) : "";
            item.processName ? (str = str + "/" + item.processName) : "";
            item.setNo ? (str = str + "-" + item.setNo) : "";
            item.face ? (str = str + "" + item.face) : "";
            this.$set(item, "title", str);
          });
        }
        this.listData = res.data.content;
        this.total = res.data.totalElements;
      }
      this.listDataLoading = false;
    },
    // 工艺改变
    processChange(e) {
      this.$emit("selectProcessChange", e);
    },
    // 设备改变
    machChange(e) {
      this.queryParams.current = 1;
      this.$emit("selectedMachChange", e);
    },
    // 保存当前的设备id只本地
    setMachineId() {
      if (this.selectedMach.id) {
        // 将选择的设备id存储到本地缓存
        localStorage.setItem("printMachId", this.selectedMach.id);
        this.$message({
          message: "缓存成功",
          type: "success"
        });
      }
    },
    // 处理加急挂起原因
    handleEmergState(data) {
      if (data.emergState === "STOP") {
        return `挂起原因：${data.emergRemark}`;
      }
      if (data.emergState === "URGENT") {
        return `加急原因：${data.emergRemark}`;
      }
      return "";
    },
    // 选中单条任务
    taskTap(task) {
      this.listData.forEach(item => {
        if (item.isCheck) {
          item.isCheck = false;
          this.currentTask = null;
        }
      });
      this.$set(task, "isCheck", true);
      this.$set(task, "groupEnum", "PRINT");
      this.currentTask = task;
      this.$emit("activeListItemChange", this.currentTask);
    },
    // pdf显示前的操作
    async showPDF(item, type) {
      // 演示代码 开始
      if (type === "PPF") {
        openWindowsLink(
          "/mes/pack/greenPack/baozhuang.ppf",
          `${item.workCode}_${item.partId}.ppf`
        );
      } else {
        window.open('/mes/pack/greenPack/daban.pdf');
        // openWindowsLink(
        //   "/mes/pack/greenPack/daban.pdf",
        //   `${item.workCode}_${item.partId}.pdf`
        // ); 
      }
      return;
      // 演示代码 结束

      const res = await mesMethods.getFiles(type, item.partId, item.workId);
      if (res.success) {
        if (res.data.content.length > 0) {
          if (type == "PDF") {
            res.data.content.forEach(item => {
              window.open(item.path);
            });
          } else {
            this.pdf.files = res.data.content;
            this.pdf.current = this.pdf.files[0].path;
            this.pdf.show = true;
          }
        } else {
          this.$message({
            message: "暂无文件",
            type: "warning"
          });
        }
      }
    },
    // pdf向左
    handlePre() {
      this.pdf.count -= 1;
      this.pdf.current = this.pdf.files[this.pdf.count].path;
    },
    // pdf向右
    handleNext() {
      this.pdf.count += 1;
      this.pdf.current = this.pdf.files[this.pdf.count].path;
    },
    // 关闭pdf时的操作
    closePDF() {
      this.pdf.count = 0;
      this.pdf.show = false;
    },
    // 任务准备开工
    async getWork(data) {
      if (this.getWorkLoading) return;
      // 调用执行报工设备维护人员信息
      // this.getMachFinish(this.selectedMach.id)
      // 点击准备
      if (data.state === 0) {
        this.getWorkLoading = true;
        const res = await mesMethods.workReady({
          machId: data.machId,
          planId: data.id
        });

        if (res.success) {
          // 把准备信息传给执行报工页面
          data.state = 1;
          if(this.selectedMach.boxCode){
            this.operationAbutment(this.selectedMach.boxCode,res.data.content.planId,'准备')
          }
          
          this.$emit("tabsChange", 1);
          if (this.modelApi) {
            this.modelApi.some(el => {
              // 准备
              if (el.triggerNode === "READY") {
                const params = {
                  planId: data.id,
                  group: "PRINT"
                };
                this.getApi({ url: el.url, params });
                return true;
              }
            });
          }
        }
        this.getWorkLoading = false;
      } else if (data.state === 1) {
        // 点击开工
        this.getWorkLoading = true;
        const res = await mesMethods.work({
          machId: data.machId,
          planId: data.id
        });
        if (res.success) {
          data.state = 2;
        }
        this.getWorkLoading = false;
      } else {
        // 点击生产
        this.$message({
          message: "该任务正在生产中",
          type: "success"
        });
      }
    },
    // 调用模块接口
    getApi(data) {
      request({
        url: `${data.url}?${qs.stringify(data.params, { indices: false })}`,
        method: "get"
      }).then(res => {
        console.log("我调用了", res);
      });
    },
    operationAbutment(boxcode,planId,type){
      axios(`${window.InstrumentData_URL}/${type=='准备'?'ready':'finish'}?boxcode=${boxcode}&planid=${planId}`);
    }
  }
};
</script>

<style lang="scss" scoped>
#mesTaskList .search-box {
  font-size: 0.12rem;
  padding: 0.02rem;

  .el-input {
    ::v-deep .el-input__inner {
      border-top-left-radius: 0.15rem;
      border-bottom-left-radius: 0.15rem;
      background-color: #888888;
      height: 0.27rem;
      line-height: 0.27rem;
      font-size: 0.13rem !important;
    }

    ::v-deep .el-input-group__append {
      border-top-right-radius: 0.15rem;
      border-bottom-right-radius: 0.15rem;
      background-color: #888888;
      border: none;
      border-left: 1px solid #ccc;
      color: #fff;
    }
  }
}
.explain {
  width: calc(100% - 0.6rem);
  height: 100%;
  word-break: break-all;
  overflow: hidden;
}
// pdf按钮
.mat_item {
  position: relative;
  .open-pdf,
  .open-ppf {
    position: absolute;
    right: 0.04rem;
    top: 0.02rem;
    padding: 0.01rem 0.02rem;
    border: 0.01rem solid #969494;
    font-size: 0.1rem;
    border-radius: 0.05rem;
    cursor: pointer;
  }
  .open-ppf {
    top: 0.22rem;
  }
}

// pdf弹窗
.pdf-block {
  position: fixed;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(30, 30, 30, 0.4);
  .pdf-embed {
    position: relative;
    width: 800px;
    height: 910px;
    margin: 0 auto;
    .close-pdf {
      position: absolute;
      top: -36px;
      right: -40px;
    }
  }
  .pdf-footer {
    margin-top: 10px;
    display: flex;
    justify-content: center;
    align-items: center;
    .el-button:first-child {
      margin-right: 30px;
    }
  }
}

#mesTaskList > ul {
  height: calc(100% - 0.36rem - 30px);
  overflow-y: auto;
  li {
    margin-top: 0.02rem;
    margin-bottom: 0.04rem;
    box-shadow: 0px 0.02rem 0.01rem 0px #818181,
      inset 0px 0.01rem 0px 0px rgba(245, 245, 245, 0.35);
    height: 0.84rem;
    border-radius: 4px;
    widows: 100%;
    //background-color: #d1d1d1;

    .info {
      justify-content: space-around;
      height: 0.72rem;
      color: #666666;

      .task_state {
        justify-content: unset;
        min-width: 0.54rem;
        width: 4%;
        height: 100%;
        padding: 0.04rem 0.06rem;

        .state {
          color: white;
          font-size: 0.1rem;
          height: 0.16rem;
          line-height: 0.16rem;
          border-radius: 10px;
          width: 100%;
          text-align: center;
        }

        .stop {
          background-color: rgb(240, 105, 56);
        }

        .emergy {
          background-color: red;
        }

        .qj_btn {
          margin-top: 0.24rem;
          background-color: #666666;
          padding: 0.04rem;
        }
      }

      .task_title {
        min-width: 1.3rem;
        width: 16%;
        padding: 0.04rem;
        height: 100%;
        align-items: flex-start;

        .title_item {
          width: 100%;
          font-size: 0.17rem;
          font-family: SimSun;
        }

        .font_weight {
          font-family: MicrosoftYaHei;
          font-size: 0.19rem;
          font-weight: bold;
        }
      }

      .task_desc {
        height: 100%;
        min-width: 2.5rem;
        width: 26%;

        @media screen and (max-width: 1680px) {
          min-width: 2.2rem;
        }

        padding: 0.04rem;
        font-size: 0.16rem;
        font-family: SimSun;

        .mat_item {
          min-width: 2.4rem;

          @media screen and (max-width: 1680px) {
            min-width: 2.1rem;
          }

          width: 100%;
          background-color: #d2d2d2;
          box-shadow: inset 0px 1px 0px 0px rgba(0, 0, 0, 0.18);
          border-radius: 4px;
        }

        .upper {
          padding: 0 0.05rem;
          line-height: 0.2rem;
          height: 0.18rem;
          position: relative;

          .mat_state {
            position: absolute;
            top: 0;
            right: 1px;
            height: 100%;
            width: 14px;
            min-width: 14px;
            padding: 0 1px;
            font-size: 12px;
            color: #fff;
            border-radius: 3px;
          }
        }

        .down {
          padding: 0.05rem;
          height: 0.42rem;
        }
      }

      .task_size {
        min-width: 0.7rem;
        width: 8%;
        flex-shrink: 0;
        height: 100%;
        flex-direction: column;
        justify-content: space-around;
        align-items: center;

        .num {
          width: 100%;
          text-align: center;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          font-family: Impact;
          font-size: 0.25rem;
        }

        .size {
          max-width: 100%;
          text-overflow: ellipsis;
          white-space: nowrap;
          overflow: hidden;
          font-size: 0.15rem;
          font-family: TimesNewRomanPSMT;
        }
      }

      .task_mat {
        width: 18%;
        min-width: 18%;
        height: 100%;
        font-size: 0.14rem;
        //justify-content: space-evenly;
        .finish {
          .inside_box {
            background-color: #23a400;
          }
        }

        .unfinish {
          .inside_box {
            background-color: #969494;
          }
        }

        .box {
          text-align: center;
          width: 0.92rem;
          height: 0.54rem;
          line-height: 0.3rem;
          background-color: #d7d7d7;
          border-radius: 4px;
          margin-right: 0.1rem;
          .inside_box {
            color: #fff;
            width: 0.92rem;
            font-size: 0.14rem;
            height: 0.26rem;
            line-height: 0.26rem;
            border-radius: 4px;
          }
        }
      }

      .task_time {
        height: 100%;
        min-width: 1.5rem;

        @media screen and (max-width: 1680px) {
          min-width: 1.8rem;
        }

        width: 16%;
        justify-content: center;

        .time {
          height: 0.24rem;
          line-height: 0.24rem;
          min-height: 12px;
          overflow: hidden;
          font-size: 0.16rem;
        }
      }
      .task_Btns {
        min-width: 2.72rem;
        width: 21%;
        padding: 0.02rem 0;
        height: 0.6rem;
        display: flex;
        align-items: center;
        justify-content: space-between;
        button {
          display: block;
          font-family: SimSun;
          font-size: 0.18rem;
          color: #fff;
          font-weight: bold;
          height: 100%;
          width: 0.6rem;
          background-color: #c6c6c6;
          box-shadow: 0.01rem 0.01rem 0.02rem 0.02rem rgba(102, 102, 102, 0.5);
          border-width: 0.01rem;
          border: none;
          outline: none;

          &:active {
            box-shadow: 0.01rem 0.01rem 0.01rem 0.01rem rgba(88, 88, 88, 0.5);
          }
        }
      }
      .opt_btn {
        min-width: 0.8rem;
        width: 8%;
        padding: 0.02rem 0.1rem;
        height: 0.65rem;
        button {
          margin: 0 auto;
          display: block;
          font-family: SimSun;
          font-size: 0.24rem;
          color: #fff;
          font-weight: 600;
          height: 100%;
          width: 0.8rem;
          background-color: #c6c6c6;
          box-shadow: 0.01rem 0.01rem 0.02rem 0.02rem rgba(102, 102, 102, 0.5);
          border-width: 0.01rem;
          border: none;
          outline: none;

          &:active {
            box-shadow: 0.01rem 0.01rem 0.01rem 0.01rem rgba(88, 88, 88, 0.5);
          }
        }
      }
    }

    .check_task {
      background: #9ebbec;
    }

    .progress {
      height: 0.12rem;
      padding: 0.01rem;
    }
  }
}
</style>
