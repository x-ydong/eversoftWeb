<template>
  <div class="task_list">
    <header>
      <div class="header_left">任务列表: {{ page.totalElements }}</div>
      <div class="header_right">
        <!-- 印前不显示补纸 其他都显示 -->
        <el-button @click="showSupper" v-if="groupType !== 'PREPRESS'"
          >补纸</el-button
        >
        <!-- 印后成型不显示补版 其他都显示 -->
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
        <el-input
          placeholder="搜索"
          v-model="query.blurry"
          style="width: 9%"
          @change="search"
        >
          <i
            slot="prefix"
            class="el-input__icon el-icon-search"
            style="font-size: 0.3rem; line-height: 0.5rem; cursor: pointer"
            @click="search"
          ></i>
        </el-input>
        <el-button>{{ machineData.deptName }}</el-button>
        <el-button @click="showHistory">报工历史</el-button>
        <el-select
          v-model="activeGroupType"
          placeholder="请选择工艺类型"
          style="width: 8%"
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
    <main v-loading="loading">
      <ul ref="scrollContainer" @scroll="handleScroll">
        <li
          v-for="(item, index) in taskList"
          :key="index"
          class="task_item"
          :style="item.checked ? 'background-color:#DFEFFF;' : ''"
          @click="taskClick(item)"
          @dblclick="goDetails(item)"
        >
          <div class="task_item_main">
            <div class="task_item_left">
              <div
                class="task_state"
                :style="{
                  backgroundColor:
                    item.planEmergState === 'STOP'
                      ? '#ff8e1e'
                      : item.planEmergState === 'URGENT'
                      ? '#FF0000'
                      : '',
                }"
              >
                {{
                  item.planEmergState === "STOP"
                    ? "挂起"
                    : item.planEmergState === "URGENT"
                    ? "加急"
                    : ""
                }}
              </div>
              <div class="task_names">
                <el-tooltip :content="item.workCode" placement="top-start">
                  <div class="code">{{ item.workCode }}</div>
                </el-tooltip>
                <el-tooltip :content="item.customerName" placement="top-start">
                  <div style="font-size: 0.22rem; color: #4e5969">
                    {{ item.customerName }}
                  </div>
                </el-tooltip>
                <el-tooltip :content="item.prodName" placement="top-start">
                  <div style="font-size: 0.22rem; color: #4e5969">
                    {{ item.prodName }}
                  </div>
                </el-tooltip>
                <el-tooltip :content="item.title" placement="top-start">
                  <div class="title">
                    {{ item.title }}
                  </div>
                </el-tooltip>
              </div>
              <div class="task_material">
                <div class="task_material_t">
                  <el-tooltip
                    :content="
                      item.materials && item.materials.length > 0
                        ? item.materials[0].materialName
                        : ''
                    "
                    placement="top-start"
                  >
                    <span
                      >用料:
                      {{
                        item.materials && item.materials.length > 0
                          ? item.materials[0].materialName
                          : ""
                      }}</span
                    >
                  </el-tooltip>

                  <div
                    :style="{
                      background: item.materialState === 0 ? 'gray' : 'green',
                    }"
                  >
                    {{ item.materialState === 0 ? "未" : "到" }}
                  </div>
                </div>
                <div class="task_material_b">
                  <el-tooltip :content="item.remark" placement="top-start">
                    <div class="remark">
                      说明:
                      {{ item.remark }}
                    </div>
                  </el-tooltip>

                  <div class="btns" @click.stop>
                    <div>
                      <div @click="showFile(item, '刀模')">刀模</div>
                      <div @click="showFile(item, '版辊')">版辊</div>
                      <div @click="showFile(item, 'PDF')">PDF</div>
                      <div @click="showFile(item, '烫金')">烫金</div>
                      <div @click="showFile(item, 'SOP')">SOP</div>
                      <div @click="showFile(item, 'PPF')">PPF</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="task_item_center">
              <div class="center_left" v-if="showRrintProcessList">
                <div
                  v-for="(ele, idx) in item.printProcessList"
                  class="process_item"
                  :key="idx"
                >
                  <el-tooltip
                    effect="light"
                    content="完成数/任务数"
                    placement="top-start"
                  >
                    <div
                      class="number"
                      :style="
                        ele.finished
                          ? 'background: #23a400;'
                          : 'background: #969494;'
                      "
                    >
                      {{ ele.finishNumber }}/{{ ele.number }}
                    </div>
                  </el-tooltip>
                  <div class="name">
                    {{ ele.processName }}
                  </div>
                </div>
              </div>
              <div class="center_right">
                <template v-for="(layoutItem, layoutIndex) in layout">
                  <div
                    :key="layoutIndex"
                    :style="`flex: 0 0 ${layoutItem.width * 4.16}%;`"
                  >
                    <div class="label">{{ layoutItem.label }}:</div>
                    <el-tooltip
                      :content="
                        layoutItem.label + ':' + item[layoutItem.fieldName]
                      "
                      placement="top-start"
                    >
                      <div class="value">{{ item[layoutItem.fieldName] }}</div>
                    </el-tooltip>
                  </div>
                </template>
              </div>
            </div>
            <el-button
              class="task_item_right"
              @click.stop="taskBegin(item)"
              :loading="item.loading"
              >{{
                item.state ? (item.state === 1 ? " 开工" : "生产") : "准备"
              }}</el-button
            >
          </div>
          <div class="task_item_schedule">
            <el-progress
              v-if="item.progress"
              :color="item.progressColor"
              :show-text="false"
              :stroke-width="10"
              :percentage="item.progress"
              define-back-color="#ffffff"
            />
          </div>
        </li>
      </ul>
    </main>
    <!-- 查看版昆 -->
    <fileDialog ref="fileDialog" />
    <!-- 查看sop -->
    <sopDialog ref="sopDialog" :read-only="true" />
  </div>
</template>

<script>
import * as HomeApi from "@/api/ipmProduction/home.js";
import { getWork } from "@/api/production/plan";
import mesMethods from "@/api/production/mes-print";
import { iframeLocation } from "@/utils/index.js";
import fileDialog from "@/views/product/mes/components/fileDialog.vue";
import sopDialog from "@/views/product/mes/components/sopDialog";
import ColumnConfig from "@/components/ColumnConfig";
import { findConfig } from "@/utils/configuration.js";
import bus from "@/utils/bus";
export default {
  components: {
    fileDialog,
    sopDialog,
    ColumnConfig,
  },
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
  },
  data() {
    return {
      taskList: [],
      loading: false,
      query: {
        machId: "",
        blurry: "",
      },
      page: {
        size: 10,
        current: 1,
        totalElements: 0,
        totalPages: 0,
      },
      activeTask: {},
      // 布局是否显示上道工艺
      showRrintProcessList: false,
      layout: [],
      configurationArr: [],
    };
  },
  watch: {
    "machineData.id": {
      handler(val) {
        if (val) {
          this.query.machId = val;
          this.search();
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
    hasMore() {
      return this.page.current < this.page.totalPages;
    },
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
  },
  created() {
    bus.$on("refresh", this.getLayout);
  },
  destroyed() {
    bus.$off("refresh");
  },
  methods: {
    // 获取布局
    getLayout() {
      let layoutId = null;
      switch (this.groupType) {
        case "PREPRESS":
          layoutId = "1911";
          break;
        case "CUTTING":
          layoutId = "1912";
          break;
        case "PRINT":
          layoutId = "1913";
          break;
        case "POSTPRINT":
          layoutId = "1914";
          break;
        case "FORMING":
          layoutId = "1915";
          break;
      }
      if (layoutId) {
        const layout = findConfig(layoutId);
        this.configurationArr = [layout];
        const copyLayout = JSON.parse(JSON.stringify(layout.layoutDetailsDtos));
        copyLayout.forEach((item) => {
          item.width > 24 ? (item.width = 24) : null;
        });
        const findIndex = copyLayout.findIndex((item) => {
          return item.fieldName === "printProcessList";
        });
        if (findIndex !== -1) {
          this.showRrintProcessList = copyLayout[findIndex].visible;
        }
        copyLayout.splice(findIndex, 1);
        this.layout = copyLayout;
      } else {
        this.showRrintProcessList = false;
      }
    },
    columnConfig() {
      this.$layer.iframe({
        content: {
          content: ColumnConfig,
          parent: this,
          data: {
            formData: this.configurationArr,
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
    search() {
      this.taskList = [];
      this.page.current = 1;
      this.getTaskList();
      this.activeTask = {};
    },
    //获取任务列表
    async getTaskList() {
      this.loading = true;
      const query = {
        ...this.page,
        ...this.query,
      };
      const res = await HomeApi.getTask(this.groupType, query);
      if (res.success) {
        res.data.content.forEach((item) => {
          //因为不用工序字段不一样 所以统一赋值
          item.remark =
            item.preRemark ||
            item.cutRemark ||
            item.printRemark ||
            item.afterRemark;
          item.progress = Number(item.progress);
          if (item.progress < 0 || item.progress > 100) {
            item.progress = 0;
          }
        });

        this.taskList = [...this.taskList, ...res.data.content];
        this.page.totalElements = res.data.totalElements;
        this.page.totalPages = res.data.totalPages;
        this.loading = false;
      } else {
        this.loading = false;
      }
    },
    handleScroll() {
      if (this.loading || !this.hasMore || this.throttleTimer) return;

      this.throttleTimer = setTimeout(() => {
        const ul = this.$refs.scrollContainer;
        const distanceToBottom =
          ul.scrollHeight - ul.scrollTop - ul.clientHeight;

        if (distanceToBottom < 200) {
          this.page.current++;
          this.getTaskList();
        }
        this.throttleTimer = null;
      }, 300);
    },
    taskClick(item) {
      if (this.activeTask.id == item.id) return;
      //去除之前的选中
      this.activeTask.checked = false;
      //添加本次选中
      this.$set(item, "checked", true);
      this.activeTask = item;
    },
    changeMachineState(item) {
      if (this.query.machId) {
        this.$emit("changeMachineState", item);
      }
    },
    async taskBegin(data) {
      if (data.state === 0) {
        //准备
        this.$set(data, "loading", true);
        const res = await HomeApi.workReady(this.groupType, {
          machId: data.machId,
          planPreId: data.id,
          planId: data.id,
        });
        if (res.success) {
          data.state = 1;
          this.$message.success("准备成功!");
          this.$set(data, "loading", false);
        } else {
          this.$set(data, "loading", false);
        }
      } else if (data.state === 1) {
        //开工
        this.$set(data, "loading", true);
        const res = await HomeApi.workBegin(this.groupType, {
          machId: data.machId,
          planPreId: data.id,
          planId: data.id,
        });
        if (res.success) {
          data.state = 2;
          this.$message.success("开工成功!");
          this.goDetails(data);
          this.$set(data, "loading", false);
        } else {
          this.$set(data, "loading", false);
        }
      } else {
        this.goDetails(data);
      }
    },
    goDetails(data) {
      this.$emit("goTaskDetails", data.id);
    },
    async showFile(item, type) {
      const types = ["刀模", "版辊", "烫金"];
      if (types.includes(type)) {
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
              type: "warning",
            });
          } else {
            this.$nextTick(() => {
              this.$refs.fileDialog.showDialog(title, res.data.content);
            });
          }
        }
      } else if (type == "PDF" || type == "PPF") {
        const res = await mesMethods.getFiles(type, item.partId, item.workId);
        if (res.success) {
          if (res.data.content.length > 0) {
            if (type == "PDF") {
              res.data.content.forEach((item) => {
                window.open(item.path);
              });
            }
          } else {
            this.$message({
              message: "暂无文件",
              type: "warning",
            });
          }
        }
      } else if (type == "SOP") {
        this.showSop(item);
      }
    },
    // 查看sop
    async showSop(row) {
      const res = await getWork(row.workId);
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
          state: res.data.content.state,
        };
        params.currentPart = Object.assign(params.currentPart, {
          pricingPrepressDtoList: params.currentPart.prepressDtos,
          pricingPrintDtoList: params.currentPart.printDtos,
          pricingAfterDtoList: params.currentPart.afterDtos,
        });
        this.$refs.sopDialog.openDialog(params, "print", row.processName);
      }
    },
    showSupper() {
      if (this.activeTask.id) {
        bus.$emit("showSupper", {
          id: this.activeTask.id,
          partId: this.activeTask.partId,
          groupEnum: this.activeTask.groupType,
        });
      } else {
        this.$message.warning("请先选择任务");
      }
    },
    showSupple() {
      if (this.activeTask.id) {
        bus.$emit("showSupple", {
          id: this.activeTask.id,
          partId: this.activeTask.partId,
          groupEnum: this.activeTask.groupType,
        });
      } else {
        this.$message.warning("请先选择任务");
      }
    },
    showHistory(){
      this.$emit("showHistory", {
        machId: this.query.machId,
        workGroup: this.groupType,
      });
    }
  },
};
</script>

<style lang="scss" scoped>
.task_list {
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
    ul {
      width: 100%;
      height: 100%;
      overflow: auto;
      display: flex;
      flex-direction: column;
      gap: 0.1rem 0;

      .task_item {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        width: 100%;
        flex: 0 0 2.05rem;
        height: 2.05rem;
        background: #ffffff;
        box-shadow: 4px 4px 4px 0px rgba(0, 0, 0, 0.15);
        border-radius: 0.08rem;
        .task_item_main {
          height: calc(100% - 10px);
          padding: 0.15rem;
          display: flex;
          justify-content: space-between;
          .task_item_left {
            display: flex;
            .task_state {
              flex: 0 0 0.7rem;
              width: 0.7rem;
              height: 0.33rem;
              display: flex;
              align-items: center;
              justify-content: center;
              border-radius: 0.08rem;
              font-weight: bold;
              font-size: 0.22rem;
              color: #ffffff;
            }
            .task_names {
              flex: 0 0 2.2rem;
              width: 2.2rem;
              margin: 0 0.3rem 0 0.1rem;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              > div {
                font-size: 0.3rem;
                color: #4e5969;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                line-height: 1;
              }
              .code {
                height: 0.33rem;
                margin-bottom: 0.1rem;
              }
              .title {
                margin-top: 0.2rem;
                font-weight: bold;
                font-size: 0.3rem;
                color: #1d2129;
              }
            }
            .task_material {
              flex: 0 0 3.52rem;
              width: 3.52rem;
              .task_material_t {
                width: 100%;
                height: 0.33rem;
                display: flex;
                align-items: center;
                justify-content: space-between;
                font-size: 0.22rem;
                color: #4e5969;
                span {
                  flex-grow: 1;
                  white-space: nowrap;
                  overflow: hidden;
                  text-overflow: ellipsis;
                }
                div {
                  width: 0.53rem;
                  height: 0.25rem;
                  border-radius: 0.04rem;
                  font-size: 0.18rem;
                  color: #ffffff;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                }
              }
              .task_material_b {
                width: 100%;
                height: calc(100% - 0.33rem);
                padding: 0.08rem 0.1rem;
                background: #ebeef4;
                box-shadow: 2px 2px 2px 0px rgba(0, 0, 0, 0.1);
                border-radius: 0.08rem;
                border: 1px solid #dcdfe6;
                display: flex;
                position: relative;
                .remark {
                  width: calc(100% - 1.2rem);
                  height: 100%;
                  font-size: 0.18rem;
                  color: #86909c;
                  overflow: auto;
                }
                .btns {
                  width: 1.14rem;
                  height: 1.24rem;
                  position: absolute;
                  top: 0.08rem;
                  right: 0.08rem;
                  > div {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 0.08rem;
                    > div {
                      width: 0.53rem;
                      height: 0.25rem;
                      background: #f1f3f6;
                      border-radius: 2px 2px 2px 2px;
                      border: 1px solid #86909c;
                      display: flex;
                      align-items: center;
                      justify-content: center;
                      font-size: 0.18rem;
                      color: #86909c;
                      cursor: pointer;
                    }
                  }
                }
              }
            }
          }
          .task_item_center {
            flex: 0 0 9.47rem;
            width: 9.47rem;
            height: 100%;
            padding: 0.15rem;
            background: #ffffff;
            box-shadow: 2px 2px 2px 0px rgba(0, 0, 0, 0.1);
            border-radius: 0.08rem;
            border: 1px solid #f1f1f1;
            display: flex;
            align-items: center;
            gap: 0 0.1rem;
            .center_left {
              display: flex;
              gap: 0 0.1rem;
              height: 100%;
              .process_item {
                flex: 0 0 1.4rem;
                width: 1.4rem;
                background: #f1f3f6;
                border-radius: 4px 4px 4px 4px;
                display: flex;
                flex-direction: column;
                overflow: hidden;
                .number {
                  font-weight: bold;
                  font-size: 0.26rem;
                  color: #ffffff;
                  background: #43c814;
                  text-align: center;
                }
                .name {
                  flex-grow: 1;
                  font-weight: bold;
                  font-size: 0.26rem;
                  color: #1d2129;
                  background: #f1f3f6;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                }
              }
            }
            .center_right {
              flex-grow: 1;
              height: 100%;
              overflow-y: auto;
              display: flex;
              flex-wrap: wrap;
              justify-content: space-between;
              font-size: 0.22rem;
              color: #4e5969;
              > div {
                display: flex;
                align-items: center;
                // flex: 0 0 48%;
                white-space: nowrap;
                overflow: hidden;
                gap: 0 0.1rem;
                .value {
                  flex-grow: 1;
                  white-space: nowrap;
                  overflow: hidden;
                  text-overflow: ellipsis;
                }
              }
            }
          }
          .task_item_right {
            flex: 0 0 8%;
            width: 8%;
            height: 100%;
            font-weight: bold;
            font-size: 0.4rem;
            color: #ffffff;
            background: #409eff;
            box-shadow: 2px 2px 5px 0px rgba(0, 0, 0, 0.15);
            border-radius: 0.08rem;
            border: 1px solid #0073de;
            display: flex;
            align-items: center;
            justify-content: center;
          }
        }
        .task_item_schedule {
          width: 100%;
          height: 10px;
        }
      }
      .task_item:last-child {
        margin-bottom: 0;
      }
    }
  }
}
</style>
