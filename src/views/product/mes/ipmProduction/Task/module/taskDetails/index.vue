<template>
  <div class="task_details" v-loading="loading">
    <header>
      <div class="header_left" @click="goList">
        <i class="el-icon-arrow-left"></i>
        返回列表
      </div>
      <div class="header_right">
        <el-button @click="showSupper" v-if="groupType !== 'PREPRESS'"
          >补纸</el-button
        >
        <el-button
          @click="showSupple"
          v-if="groupType !== 'POSTPRINT' && groupType !== 'FORMING'"
          >补版</el-button
        >
        <el-button
          :class="{ error: item.state }"
          v-for="(item, index) in errorStates"
          :key="index"
          @click="changeMachineState(item)"
          >{{ item.title }}</el-button
        >
        <el-button>一键报工</el-button>
        <el-input placeholder="搜索" readonly style="width: 9%">
          <i
            slot="prefix"
            class="el-input__icon el-icon-search"
            style="font-size: 0.3rem; line-height: 0.5rem; cursor: pointer"
          ></i>
        </el-input>
        <el-button>{{ machineData.deptName }}</el-button>
        <el-select
          v-model="activeGroupType"
          placeholder="请选择工艺类型"
          style="width: 8%"
          disabled
        >
          <el-option
            v-for="item in groupTypeList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
        <el-select
          v-model="activeMachineData"
          placeholder="请选择设备"
          style="width: 10%"
          value-key="id"
          disabled
        >
          <el-option
            v-for="item in machineList"
            :key="item.id"
            :label="item.name"
            :value="item"
          >
          </el-option>
        </el-select>
        <img
          src="@/assets/images/ipmProduction/set.png"
          alt=""
          @click="columnConfig"
        />
      </div>
    </header>
    <main>
      <div class="left">
        <img :src="machineData.image" alt="" />
        <p>{{ task.workCode }}</p>
        <p>{{ task.prodName }}</p>
        <div class="left_title">{{ task.title }}</div>
        <div class="left_sop">SOP</div>
        <div class="left_bot"></div>
      </div>
      <div class="right">
        <div class="right_top">
          <div class="top1 top_box">
            <!-- 开启高级报工 使用布局 -->
            <div
              v-if="machineData.seniorNewspaperWorker"
              style="height: 100%; overflow: auto"
            >
              <template v-for="(item, index) in taskDetailsLayout">
                <div :key="index" v-if="item.visible" class="top_box_item">
                  <div class="label">
                    {{ item.label ? item.label + ":" : "" }}
                  </div>
                  <div class="value">
                    <p>{{ item.fieldName ? task[item.fieldName] : "" }}</p>
                  </div>
                </div>
              </template>
            </div>
            <!-- 关闭高级报工 写死页面-->
            <template v-else>
              <div
                v-for="(item, index) in top1Content"
                :key="index"
                class="top_box_item"
              >
                <div class="label">
                  {{ item.label ? item.label + ":" : "" }}
                </div>
                <div class="value">
                  <p>{{ item.fieldName ? task[item.fieldName] : "" }}</p>
                </div>
              </div>
            </template>
          </div>
          <div class="top2">
            <!-- 开启高级报工 显示停机记录 -->
            <div v-if="machineData.seniorNewspaperWorker" class="top2_1">
              <div
                class="top2_1_item"
                v-for="(item, index) in stopRecord"
                :key="index"
              >
                <span :style="item.state ? '#01A507' : '#EF841A '">停</span>
                <div class="time">
                  <span>始: {{ item.begin }}</span>
                  <span>终: {{ item.end }}</span>
                </div>
                <el-button>维护停机</el-button>
                <el-button>待料停机</el-button>
                <el-button class="btn3">短时停机</el-button>
                <el-button class="btn3">其他</el-button>
              </div>
            </div>
            <template v-else>
              <div class="top_box">
                <div
                  v-for="(item, index) in top2Content"
                  :key="index"
                  class="top_box_item"
                >
                  <div class="label">
                    {{ item.label ? item.label + ":" : "" }}
                  </div>
                  <div class="value">
                    <p>{{ item.fieldName ? task[item.fieldName] : "" }}</p>
                  </div>
                </div>
              </div>
              <div class="top_box">
                <div class="top_box_item">
                  <div class="label">计划开始</div>
                  <div class="value">
                    <p>{{ task.start }}</p>
                  </div>
                </div>
                <div class="top_box_item">
                  <div class="label">计划完成</div>
                  <div class="value">
                    <p>{{ task.end }}</p>
                  </div>
                </div>
                <div class="top_box_item">
                  <div class="label">实际开始</div>
                  <div class="value">
                    <p>{{ task.beginModified }}</p>
                  </div>
                </div>
                <div class="top_box_item">
                  <div class="label">生产耗时</div>
                  <div class="value">
                    {{ task.parentUsedTime }}/{{ task.usedTimeTotal }}
                  </div>
                </div>
                <div class="top_box_item">
                  <div class="label"></div>
                  <div class="value"></div>
                </div>
                <div class="top_box_item">
                  <div class="label"></div>
                  <div class="value"></div>
                </div>
                <div class="top_box_item">
                  <div class="label"></div>
                  <div class="value"></div>
                </div>
                <div class="top_box_item">
                  <div class="label"></div>
                  <div class="value"></div>
                </div>
              </div>
            </template>
          </div>
        </div>
        <div
          :class="
            groupType == 'PREPRESS'
              ? 'right_center right_preCenter'
              : 'right_center'
          "
        >
          <template v-if="groupType == 'PREPRESS'">
            <div class="center_box">
              <p>所用板材</p>
              <div>
                <el-select
                  v-model="task.plateId"
                  filterable
                  clearable
                  placeholder="所用板材"
                >
                  <el-option
                    v-for="item in plateOptions"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"
                  >
                  </el-option>
                </el-select>
              </div>
            </div>
            <div class="center_box">
              <p>折损</p>
              <div>
                <div class="input_item">
                  <div class="label">计划:</div>
                  <div class="value">{{ task.planLossNumber }}</div>
                </div>
                <div class="input_item">
                  <div class="label">累计:</div>
                  <div class="value">{{ task.lossTotal }}</div>
                </div>
                <div class="input_item">
                  <div class="label">本次:</div>
                  <el-input
                    v-model="task.loss"
                    placeholder="请输入内容"
                  ></el-input>
                </div>
              </div>
            </div>
            <div class="center_box">
              <p>套数</p>
              <div>
                <div class="input_item">
                  <div class="label">计划:</div>
                  <div class="value">{{ task.planFinishNumber }}</div>
                </div>
                <div class="input_item">
                  <div class="label">累计:</div>
                  <div class="value">{{ task.finishTotal }}</div>
                </div>
                <div class="input_item">
                  <div class="label">本次:</div>
                  <el-input
                    v-model="task.finish"
                    placeholder="请输入内容"
                  ></el-input>
                </div>
              </div>
            </div>
            <div class="center_box">
              <p>版数</p>
              <div>
                <div class="input_item">
                  <div class="label">计划:</div>
                  <div class="value">{{ task.formeNumber }}</div>
                </div>
                <div class="input_item">
                  <div class="label">累计:</div>
                  <div class="value">{{ task.banFinishTotal }}</div>
                </div>
                <div class="input_item">
                  <div class="label">本次:</div>
                  <el-input
                    v-model="task.banFinish"
                    placeholder="请输入内容"
                  ></el-input>
                </div>
              </div>
            </div>
          </template>
          <template v-else>
            <div class="center_box">
              <p>折损</p>
              <div>
                <div class="input_item">
                  <div class="label">计划:</div>
                  <div class="value">{{ task.planLossNumber }}</div>
                </div>
                <div class="input_item">
                  <div class="label">累计:</div>
                  <div class="value">{{ task.lossTotal }}</div>
                </div>
                <div class="input_item">
                  <div class="label">本次:</div>
                  <el-input
                    v-model="task.loss"
                    placeholder="请输入内容"
                  ></el-input>
                </div>
              </div>
            </div>
            <div class="center_box">
              <p>完成</p>
              <div>
                <div class="input_item">
                  <div class="label">计划:</div>
                  <div class="value">{{ task.planFinishNumber }}</div>
                </div>
                <div class="input_item">
                  <div class="label">累计:</div>
                  <div class="value">{{ task.finishTotal }}</div>
                </div>
                <div class="input_item">
                  <div class="label">本次:</div>
                  <el-input
                    v-model="task.finish"
                    placeholder="请输入内容"
                  ></el-input>
                </div>
              </div>
            </div>
          </template>
          <div class="center_box">
            <p>操作人</p>
            <div style="justify-content: flex-start">
              <el-select
                v-model="task.peoples"
                multiple
                filterable
                placeholder="操作人"
                value-key="id"
              >
                <el-option
                  v-for="item in allPeoples"
                  :key="item.id"
                  :label="item.username"
                  :value="item"
                >
                </el-option>
              </el-select>
              <el-select
                v-model="task.processGrade"
                filterable
                clearable
                placeholder="工艺等级"
              >
                <el-option
                  v-for="item in grade"
                  :key="item"
                  :label="item"
                  :value="item"
                >
                </el-option>
              </el-select>
            </div>
          </div>
        </div>
        <div class="right_bottom">
          <el-select
            class="bottom1"
            v-model="task.overLossReasonIds"
            multiple
            filterable
            clearable
            placeholder="超损原因报工"
          >
            <el-option
              v-for="item in reason"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            >
            </el-option>
          </el-select>
          <el-button class="bottom2" @click="showOtherWorkload"
            >其他工作量</el-button
          >
          <el-button v-if="task.state" class="bottom3" @click="cancelFinish">{{
            task.state ? (task.state === 1 ? "取消准备" : "取消开工") : "准备"
          }}</el-button>
          <div v-else class="placeholder_bottom3"></div>
          <el-button class="bottom4" @click="taskBegin">{{
            task.state == 2 ? "报工" : task.state == 1 ? "开工" : "准备"
          }}</el-button>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
import otherworkloadForm from "@/views/product/otherWorkload/module/AddEditReview";
import ColumnConfig from "@/components/ColumnConfig";
import { findConfig } from "@/utils/configuration.js";
import { iframeLocation } from "@/utils/index.js";
import * as HomeApi from "@/api/ipmProduction/home.js";
import bus from "@/utils/bus";

export default {
  props: {
    groupType: {
      type: String,
      default: "",
    },
    machineData: {
      type: Object,
      default: () => {},
    },
    groupTypeList: {
      type: Array,
      default: () => [],
    },
    machineList: {
      type: Array,
      default: () => [],
    },
    errorStates: {
      type: Array,
      default: () => [],
    },
    planId: {
      type: String,
      default: null,
    },
  },
  watch: {
    planId: {
      handler(val) {
        if (val) {
          this.getTask();
        }
      },
      immediate: true,
      deep: true,
    },
    groupType: {
      handler(val) {
        if (val) {
          this.getLayout();
        }
      },
      immediate: true,
      deep: true,
    },
  },
  computed: {
    activeGroupType: {
      get() {
        return this.groupType;
      },
      set(value) {
        this.$emit("update:groupType", value);
      },
    },
    activeMachineData: {
      get() {
        return this.machineData;
      },
      set(value) {
        this.$emit("update:machineData", value);
      },
    },
    // 未开启高级报工时  top1显示的数据
    top1Content() {
      let arr = [];
      switch (this.groupType) {
        case "PREPRESS":
          arr = [
            {
              label: "纸张名称",
              fieldName: "paper",
            },
            {
              label: "小料尺寸",
              fieldName: "materialSpec",
            },
            {
              label: "套数",
              fieldName: "setNumber",
            },
            {
              label: "版数",
              fieldName: "formeNumber",
            },
            {
              label: "印机",
              fieldName: "machName",
            },
          ];
          break;
        case "CUTTING":
          arr = [
            {
              label: "纸张名称",
              fieldName: "paper",
            },
            {
              label: "原料尺寸",
              fieldName: "materialSize",
            },
            {
              label: "原料数量",
              fieldName: "planNumber",
            },
            {
              label: "小料尺寸",
              fieldName: "materialSpec",
            },
          ];
          break;
        case "PRINT":
          arr = [
            {
              label: "纸张名称",
              fieldName: "paper",
            },
            {
              label: "小料尺寸",
              fieldName: "materialSpec",
            },
            {
              label: "瓦楞尺寸",
              fieldName: "materialSize",
            },
          ];
          break;
        case "POSTPRINT":
          arr = [
            {
              label: "纸张名称",
              fieldName: "paper",
            },
            {
              label: "小料尺寸",
              fieldName: "materialSpec",
            },
          ];
          break;
        case "FORMING":
          arr = [
            {
              label: "纸张名称",
              fieldName: "paper",
            },
            {
              label: "小料尺寸",
              fieldName: "materialSpec",
            },
          ];
          break;
      }
      while (arr.length < 8) {
        arr.push({
          label: "",
          fieldName: "",
        });
      }
      return arr;
    },
    // 未开启高级报工时  top2显示的数据
    top2Content() {
      let arr = [];
      switch (this.groupType) {
        case "PREPRESS":
          arr = [
            {
              label: "印色信息",
              fieldName: "colorStr",
            },
            {
              label: "成品名称",
              fieldName: "prodName",
            },
            {
              label: "成品尺寸",
              fieldName: "prodSpec",
            },
            {
              label: "版号",
              fieldName: "archiveCode",
            },
          ];
          break;
        case "CUTTING":
          arr = [
            {
              label: "小料数量",
              fieldName: "printNumber",
            },
            {
              label: "小料开数",
              fieldName: "openNumber",
            },
            {
              label: "成品尺寸",
              fieldName: "prodSpec",
            },
            {
              label: "成品名称",
              fieldName: "prodName",
            },
          ];
          break;
        case "PRINT":
          arr = [
            {
              label: "印色信息",
              fieldName: "colorStr",
            },
            {
              label: "成品名称",
              fieldName: "prodName",
            },
            {
              label: "成品尺寸",
              fieldName: "prodSpec",
            },
            {
              label: "模号",
              fieldName: "dieCodes",
            },
            {
              label: "版号",
              fieldName: "archiveCode",
            },
          ];
          break;
        case "POSTPRINT":
          arr = [
            {
              label: "印色信息",
              fieldName: "colorStr",
            },
            {
              label: "成品名称",
              fieldName: "prodName",
            },
            {
              label: "成品尺寸",
              fieldName: "prodSpec",
            },
            {
              label: "模号",
              fieldName: "dieCodes",
            },
            {
              label: "版号",
              fieldName: "archiveCode",
            },
          ];
          break;
        case "FORMING":
          arr = [
            {
              label: "印色信息",
              fieldName: "colorStr",
            },
            {
              label: "成品名称",
              fieldName: "prodName",
            },
            {
              label: "成品尺寸",
              fieldName: "prodSpec",
            },
          ];
          break;
      }
      while (arr.length < 8) {
        arr.push({
          label: "",
          fieldName: "",
        });
      }
      return arr;
    },
  },
  data() {
    return {
      task: {},
      taskDetailsLayout: [],
      configurationArr: [],
      loading: false,
      reason: [],
      plateOptions: [],
      grade: [],
      allPeoples: [],
      stopRecord: [
        {
          state: 1,
          begin: "4/17 14:00",
          end: "4/17 18:00",
        },
        {
          state: 1,
          begin: "4/17 14:00",
          end: "4/17 18:00",
        },
        {
          state: 1,
          begin: "4/17 14:00",
          end: "4/17 18:00",
        },
        {
          state: 1,
          begin: "4/17 14:00",
          end: "4/17 18:00",
        },
      ],
    };
  },
  created() {
    this.getPlateOptions();
    bus.$on("getWorkPeoples", (val) => {
      this.getWorkPeoples();
    });
    bus.$on("refresh", this.getLayout);
  },
  destroyed() {
    bus.$off("refresh");
    bus.$off("getWorkPeoples");
  },
  methods: {
    goList() {
      this.$emit("goList");
    },
    // 获取高级报工显示的任务详情布局
    getLayout() {
      let layoutId = null;
      switch (this.groupType) {
        case "PREPRESS":
          layoutId = "1901";
          break;
        case "CUTTING":
          layoutId = "1902";
          break;
        case "PRINT":
          layoutId = "1903";
          break;
        case "POSTPRINT":
          layoutId = "1904";
          break;
        case "FORMING":
          layoutId = "1905";
          break;
      }
      if (layoutId) {
        const layout = findConfig(layoutId);
        this.configurationArr = [layout];

        this.taskDetailsLayout = JSON.parse(
          JSON.stringify(layout.layoutDetailsDtos)
        );
      }
    },
    async getTask() {
      this.loading = true;
      const res = await HomeApi.fastDetail(this.planId);
      if (res.success) {
        this.task = res.data.content;
        this.finishCount();
        this.getReason(this.task.machId);
        this.getProcess(this.task.processId);
        this.getPeoples();
        this.loading = false;
      } else {
        this.loading = false;
      }
    },
    // 计算剩余完成数
    finishCount() {
      // 折损
      if (this.task.planId) {
        // 套数:套数计划-套数累计-折损累计-折损实际
        this.task.finish =
          (this.task.planFinishNumber || 0) -
          (this.task.finishTotal || 0) -
          (this.task.lossTotal || 0) -
          (this.task.loss || 0);
        // 版数:版数计划-版数累计
        this.task.banFinish =
          (this.task.formeNumber || 0) - (this.task.banFinishTotal || 0);
      }
    },
    changeMachineState(item) {
      if (this.machineData.id) {
        this.$emit("changeMachineState", item);
      }
    },
    // 查询超损原因
    async getReason() {
      const res = await HomeApi.getMachDamage(this.machineData.id);
      if (res.success) {
        this.reason = res.data.content;
      }
    },
    // 查询所用板材
    async getPlateOptions() {
      const res = await HomeApi.getPlateOptions();
      if (res.success) {
        this.plateOptions = res.data.content;
      }
    },
    // 根据工艺id查询工艺等级
    async getProcess(processId) {
      if (processId) {
        const res = await HomeApi.getProcess(processId);
        if (res.success) {
          this.grade = res.data.content.grade;
        }
      } else {
        this.grade = [];
      }
    },
    //获取设备下所有操作人
    async getPeoples() {
      const res = await HomeApi.getOperator(this.groupType, {
        machId: this.task.machId,
      });
      if (res.success) {
        this.allPeoples = res.data.content;
        this.getWorkPeoples();
      }
    },
    //获取该设备设置的到岗人员
    async getWorkPeoples() {
      const res = await HomeApi.getWorkPeoples(this.task.machId);
      if (res.success) {
        let peoples = [];
        this.allPeoples.forEach((item) => {
          res.data.content.some((el) => {
            if (item.id == el.id) {
              peoples.push(item);
              return true;
            }
          });
        });
        this.task.peoples = peoples;
      }
    },
    // 取消开工
    async cancelFinish() {
      this.loading = true;
      const res = await HomeApi.cancelFinish(this.groupType, {
        id: this.task.planId,
      });
      if (res.success) {
        this.$message.success("取消成功!");
        this.loading = false;
        this.getTask();
      } else {
        this.loading = false;
      }
    },
    // 准备,开工,报工
    async taskBegin() {
      this.loading = true;
      if (this.task.state === 0) {
        //准备
        const res = await HomeApi.workReady(this.groupType, {
          machId: this.task.machId,
          planPreId: this.task.planId,
          planId: this.task.planId,
        });
        if (res.success) {
          this.$message.success("准备成功!");
          this.task = res.data.content;
          this.getWorkPeoples();
          this.finishCount();
          this.loading = false;
        } else {
          this.loading = false;
        }
      } else if (this.task.state === 1) {
        //开工
        const res = await HomeApi.workBegin(this.groupType, {
          machId: this.task.machId,
          planPreId: this.task.planId,
          planId: this.task.planId,
        });
        if (res.success) {
          this.$message.success("开工成功!");
          this.task = res.data.content;
          this.finishCount();
          this.getWorkPeoples();
          this.loading = false;
        } else {
          this.loading = false;
        }
      } else {
        //报工
        const res = await HomeApi.workFinish(this.groupType, this.task);
        if (res.success) {
          this.$message.success("报工成功");
          this.loading = false;
          this.goList();
        } else {
          this.loading = false;
        }
      }
    },
    // 显隐其他工作量
    showOtherWorkload() {
      let data = {
        workGroup: this.workGroup,
        oprate: "add",
      };
      if (this.task.workId) {
        data.workId = this.task.workId;
        data.workCode = this.task.workCode;
        data.prodName = this.task.prodName;
        data.prodId = this.task.prodId;
      }
      this.$layer.iframe({
        content: {
          content: otherworkloadForm,
          parent: this,
          data,
        },
        area: ["480px", "750px"],
        title: "其他工作量",
        shade: true,
        shadeClose: false,
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
        backgroundColor: "#fff",
      });
    },
    showSupper() {
      if (this.task.planId) {
        bus.$emit("showSupper", {
          id: this.task.planId,
          partId: this.task.partId,
          groupEnum: this.task.workGroup,
        });
      }
    },
    showSupple() {
      if (this.task.planId) {
        bus.$emit("showSupple", {
          id: this.task.planId,
          partId: this.task.partId,
          groupEnum: this.task.workGroup,
        });
      }
    },
    columnConfig() {
      this.$layer.iframe({
        content: {
          content: ColumnConfig,
          parent: this,
          data: {
            formData: this.configurationArr,
            // funType: this.funType,
          },
        },
        area: ["1000px", "650px"],
        title: "栏目设置",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(1000, 650),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.task_details {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.15rem 0;
  header {
    width: 100%;
    height: 0.7rem;
    flex-shrink: 0;
    padding: 0 0.2rem;
    background: #ffffff;
    display: flex;
    align-items: center;
    .header_left {
      flex: 0 0 15%;
      font-weight: bold;
      font-size: 0.3rem;
      color: #1d2129;
      white-space: nowrap;
      .el-icon-arrow-left {
        font-weight: bold;
        font-size: 0.3rem;
      }
    }
    .header_right {
      flex-grow: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      .el-button {
        margin: 0;
        padding: 0 0.2rem;
        height: 0.47rem;
        font-weight: bold;
        font-size: 0.22rem;
        color: #1d2129;
        background: #ebeef4;
        border-radius: 0.5rem;
        border: 1px solid #e8e8e8;
      }
      .el-button:active {
        background-color: #ccc;
      }
      .error {
        color: #f41717;
        background: #f89d9d;
        border: 1px solid #f41f1f;
      }
      ::v-deep.el-input__inner {
        height: 0.47rem;
        padding: 0 0.2rem;
        border-radius: 0.3rem;
        font-weight: bold;
        font-size: 0.22rem;
        color: #1d2129;
        background: #ebeef4;
      }
      .el-input {
        ::v-deep.el-input__inner {
          padding: 0 0.2rem 0 0.4rem;
        }
      }
      .el-select {
        ::v-deep.el-input__inner {
          padding: 0 0.4rem 0 0.3rem;
        }
        ::v-deep.el-select__caret {
          font-size: 0.3rem;
          line-height: 0.4rem;
        }
      }
      img {
        width: 0.47rem;
        height: 0.47rem;
        cursor: pointer;
      }
    }
  }
  main {
    width: 100%;
    flex-grow: 1;
    overflow: hidden;
    display: flex;
    gap: 0 0.2rem;
    .left {
      width: 3.95rem;
      flex-shrink: 0;
      height: 100%;
      padding: 0.2rem;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      img {
        width: 100%;
        height: 24%;
        display: block;
      }
      p {
        font-size: 0.22rem;
        color: #1d2129;
      }
      .left_title {
        font-weight: bold;
        font-size: 0.3rem;
        color: #1d2129;
        text-align: right;
      }
      .left_sop {
        width: 1rem;
        height: 0.46rem;
        margin: 0.15rem 0;
        font-weight: bold;
        font-size: 0.28rem;
        color: #ffffff;
        background: #ef841a;
        border-radius: 0.04rem;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .left_bot {
        flex-grow: 1;
        background: #ffffff;
        box-shadow: 0px 0px 0.06rem 0px rgba(0, 0, 0, 0.15);
        border-radius: 0.04rem;
      }
    }
    .right {
      flex-grow: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      > div {
        width: 100%;
        display: flex;
        gap: 0 0.2rem;
      }
      .right_top {
        height: 49%;
        .top_box {
          height: 100%;
          padding: 0.24rem;
          background: #ffffff;
          .top_box_item {
            display: flex;
            align-items: center;
            font-size: 0.2rem;
            height: 12.5%;
            > div {
              display: flex;
              align-items: center;
              height: 100%;
            }
            .label {
              flex: 0 0 30%;
              color: #4e5969;
            }
            .value {
              flex-grow: 1;
              color: #1d2129;
              border-bottom: 1px dashed #b9bcc7;
              overflow: hidden;
              p {
                width: 100%;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
              }
            }
          }
        }
        .top1 {
          width: 4.73rem;
          width: calc(33.33% - 0.4rem / 3);
        }
        .top2 {
          flex-grow: 1;
          display: flex;
          gap: 0 0.2rem;
          .top2_1 {
            width: 100%;
            height: 100%;
            padding: 0.24rem;
            background: #ffffff;
            display: flex;
            flex-direction: column;
            .top2_1_item {
              height: 25%;
              display: flex;
              align-items: center;
              justify-content: space-between;
              font-size: 0.22rem;
              > span {
                width: 0.34rem;
                height: 0.34rem;
                display: flex;
                align-items: center;
                justify-content: center;
                background: #01a507;
                border-radius: 0.3rem;
                color: #ffffff;
              }
              .time {
                color: #000000;
                display: flex;
                flex-direction: column;
                span {
                  line-height: 1;
                }
              }
              .el-button {
                width: 1.4rem;
                height: 68%;
                font-size: 0.22rem;
                color: #ffffff;
                background: #409eff;
                border-radius: 0.04rem;
                padding: 0;
                text-align: center;
              }
              .btn3 {
                background: #ebeef4;
                color: #1d2129;
              }
            }
          }
          .top_box {
            flex: 0 0 calc(50% - 0.1rem);
            width: calc(50% - 0.1rem);
          }
        }
      }
      .right_center {
        height: 31.92%;
        .center_box {
          width: 4.73rem;
          width: calc(33.33% - 0.4rem / 3);
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          p {
            padding: 0 0.1rem;
            height: 24%;
            display: flex;
            align-items: center;
            background: #409eff;
            font-weight: bold;
            font-size: 0.3rem;
            color: #ffffff;
          }
          > div {
            height: calc(100% - 24%);
            overflow: auto;
            background: #ffffff;
            padding: 0.1rem 0.2rem;
            gap: 0.1rem 0;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            .el-select {
              ::v-deep.el-input {
                .el-input__inner {
                  border: none;
                  font-weight: bold;
                  font-size: 0.22rem;
                  color: #1d2129;
                  margin: 0;
                  padding-left: 0;
                }
                .el-input__inner::placeholder {
                  color: #1d2129;
                  opacity: 1;
                }
                .el-select__caret {
                  font-size: 0.3rem;
                  font-weight: bold;
                  display: flex;
                  align-items: center;
                }
              }
            }
            .input_item {
              display: flex;
              align-items: center;
              .label {
                flex: 0 0 30%;
                width: 30%;
                white-space: nowrap;
                font-size: 0.22rem;
                color: #4e5969;
              }
              .value{
                font-weight: bold;
                font-size: 0.22rem;
              }
              .el-input {
                ::v-deep.el-input__inner {
                  border: none;
                  text-align: right;
                  padding: 0;
                  font-weight: bold;
                  font-size: 0.3rem;
                  color: #1d2129;
                }
              }
            }
          }
        }
      }
      .right_preCenter {
        .center_box {
          width: calc(25% - 0.8rem / 5);
        }
      }
      .right_bottom {
        height: 13.1%;
        justify-content: space-between;
        .el-button {
          margin: 0;
          width: 3.44rem;
          height: 100%;
          padding: 0;
          font-weight: bold;
          font-size: 0.4rem;
          box-shadow: 4px 4px 5px 0px rgba(0, 0, 0, 0.15);
          border-radius: 0.08rem;
        }
        .bottom1 {
          width: 3.44rem;
          height: 100%;
          background: #ffffff;
          box-shadow: 4px 4px 5px 0px rgba(0, 0, 0, 0.15);
          border-radius: 0.08rem;
          ::v-deep.el-input {
            height: 100%;
            .el-input__inner {
              height: 100% !important;
              font-weight: bold;
              font-size: 0.4rem;
              color: #4e5969;
              border: none;
            }
            .el-input__inner::placeholder {
              color: #4e5969;
              opacity: 1;
            }
            .el-input__suffix {
              right: 0.2rem;
            }
            .el-select__caret {
              font-size: 0.4rem;
              font-weight: bold;
              display: flex;
              align-items: center;
            }
          }
        }
        .bottom2 {
          color: #4e5969;
        }
        .bottom3,
        .bottom4 {
          color: #ffffff;
          background: #409eff;
          border: 1px solid #0073de;
        }
        .placeholder_bottom3 {
          width: 3.44rem;
        }
      }
    }
  }
}
</style>
