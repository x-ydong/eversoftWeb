<template>
  <div class="app-container">
    <div class="dynamicForm">
      <!-- 顶部搜索栏 -->
      <AdvancedForm
        ref="searchForm"
        form-name="'searchForm'"
        :configuration="configuration"
        :configuration-arr="configurationArr"
        :delivery-button-data="buttonData"
        :fun-type="funType"
        @doSearch="doSearch"
        @doReset="doReset"
        @selectChange="searchSelectChange"
        @layout_refresh="hanleLayoutData"
      />
      <!-- 按钮 -->
      <div class="buttons">
        <el-dropdown trigger="click" @command="add($event)">
          <el-button type="primary" size="mini" icon="el-icon-plus"
            >新增</el-button
          >
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item
              v-for="ele in replenishType"
              :key="ele.value"
              :command="ele.value"
            >
              {{ ele.label }}
            </el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </div>
      <!-- table -->
      <AdvancedForm
        v-loading="loading"
        :configuration="tableConfiguration"
        :table-data="tableData"
        :pager.sync="pager"
        fun-type="search"
        :status-show-btn="true"
        :showIndex="false"
        @tableBtnClick="tableBtnClick"
        @queryTableData="getTableData"
      >
      </AdvancedForm>
    </div>
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { EnumToArray } from "@/utils/common-function";
import DateRangePicker from "@/components/DateRangePicker";
import crudAppend from "@/api/append";
import AdvancedForm from "@/components/AdvancedForm";
import { getToken } from "@/utils/auth";
const defaultQuery = {
  blurry: "",
  gmtCreate: "",
  states: ["SAVED", "REVIEWED"],
  sort: ["id,desc"],
  current: 1,
  size: 10,
};
export default {
  name: "Append",
  components: {
    DateRangePicker,
    AdvancedForm,
  },
  data() {
    return {
      title: "补纸补版",
      importLoading: false,
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 200,
        visible: true,
        type: 'statusShowDisa',
        buttonData: [
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看",
            status: ["保存", "审核", "作废"],
          },
          {
            type: "danger",
            icon: "el-icon-delete",
            handleType: "delete",
            text: "作废",
            status: ["保存"],
          },
        ],
      },
      configurationArr: [],
      buttonData: [],
      pager: {
        current: 1,
        size: 10,
      },
      loading: true,
      emptyColumn: {
        visible: true,
      },
      tableData: {},
      funType: "search",
      multipleSelection: [],
      formData: {
        states: ["SAVED", "REVIEWED"],
      },
      // 任务类型
      taskType: [
        { value: 0, label: "补纸" },
        {
          value: 1,
          label: "补版",
        },
      ],
      replenishType: [
        { value: 0, label: "补纸申请" },
        { value: 1, label: "补版申请" },
      ],
      sheetState: [],
      dialog: false,
      query: {
        blurry: "",
        gmtCreate: "",
        sort: ["id,desc"],
        states: ["SAVED", "REVIEWED"],
        current: 1,
        size: 10,
      },
      loading: true,
      total: 0,
      // 表格列数据
      tableColumn: [],
      taskTableColumn: [],
      materialTableColumn: [],
      btnDisable: false,
      dialogIdList: [],
      currentRow: {},
      currentDialogRowList: [],
    };
  },

  mounted() {
    this.hanleLayoutData();
    this.getTableColumn();
    // this.fetchData()
    // this.querySheetState()
  },
  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem("dbName"),
      };
    },
  },

  methods: {
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      this.formData = this.$refs["searchForm"].returnFormData();
      this.getTableData(this.pager);
    },
    /**
     * doReset（重置表单）
     */
    doReset() {
      this.$refs["searchForm"].copyFromData({
        states: ["SAVED", "REVIEWED"],
      });
      this.formData = this.$refs["searchForm"].returnFormData();
      this.pager.current = 1;
      this.getTableData({ current: 1, size: 10 });
    },
    // 获取表格数据
    async getTableData(paper) {
      this.loading = true;
      let params = Object.assign({}, paper, this.formData);
      params.sort = ["id,desc"];
      params.processTypeId = this.query.processTypeId;
      params = this.removeEmptyValues(params);
      const res = await crudAppend.queryTableData(params);
      this.switchId = [];
      this.loading = false;
      if (res.success) {
        this.tableData = res.data;
        this.tableData.content.forEach((item) => {
          if (!item.enabled) this.switchId.push(item.id);
        });
      }
    },
    // 处理空数据
    removeEmptyValues(obj) {
      return Object.entries(obj).reduce((acc, [key, value]) => {
        if (value !== null && value !== undefined && value !== "") {
          acc[key] = value;
        }
        return acc;
      }, {});
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 原始数据
      const mockData = findConfig("1660");
      const mockData2 = findConfig("1661");
      // 处理后数据(select数据+操作项添加)
      const data1 = JSON.parse(JSON.stringify(mockData));
      const data2 = JSON.parse(JSON.stringify(mockData2));
      data2.layoutDetailsDtos.push(this.tableOperate);
      data2.layoutDetailsDtos.push(this.emptyColumn);
      this.configuration = data1.layoutDetailsDtos;
      this.tableConfiguration = data2.layoutDetailsDtos;
      this.configurationArr = [mockData, mockData2];
      this.getTableData();
      getSelectData(data1.layoutDetailsDtos);
      this.$nextTick(() => {
        this.$refs["searchForm"].copyFromData(this.formData);
        this.formData = this.$refs["searchForm"].returnFormData();
      });
    },
    // 顶部搜索框选择变更
    searchSelectChange(val, item) {
      console.log(val, item);
    },
    stateLoading(type, state = true) {
      this.buttonList.some((v) => {
        if (v.type == type) {
          v.btnLoading = state;
        }
      });
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      console.log(row, handleType);
      switch (handleType) {
        case "review":
          // 打开form弹窗
          this.edit(row);
          break;
        case "delete":
          this.reject(row);
          break;
        default:
          break;
      }
    },
    reject(row) {
      this.$prompt("请输入原因", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(({ value }) => {
          const params = {
            creater: row.applicationId,
            id: row.id,
            code: row.code,
            reason: value,
            state: row.state,
          };
          if (row.taskType === "补纸") {
            crudAppend.refusePaper(params).then((res) => {
              if (res.success) {
                this.$message.success("操作成功！");
                this.crud.refresh();
              }
            });
          } else if (row.taskType === "补版") {
            crudAppend.refusePlate(params).then((res) => {
              if (res.success) {
                this.$message.success("操作成功！");
                this.crud.refresh();
              }
            });
          }
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消",
          });
        });
    },
    //   单据下拉状态改变
    selectChange(e) {
      if (e) {
        this.querySheetState();
      }
    },

    // 获取单据状态
    querySheetState() {
      crudAppend.queryState().then((res) => {
        if (res.success) {
          this.sheetState = EnumToArray(res.data);
        }
      });
    },

    // 获取列配置
    getTableColumn() {
      crudAppend.queryTableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content;
        }
      });
    },

    fetchData() {
      this.loading = true;
      crudAppend.queryTableData(this.query).then((res) => {
        if (res.success) {
          this.total = res.data.totalElements;
          this.tableData = res.data.content;
          this.loading = false;
        } else {
          this.loading = false;
        }
      });
    },
    // 创建补纸补版单
    async add(e) {
      if (e === 0) {
        this.addEditReview("Supper", {});
      } else {
        this.addEditReview("Supple", {});
      }
    },
    async edit(row) {
      if (row.taskType === "补纸") {
        this.addEditReview("Supper", { id: row.id });
      }
      if (row.taskType === "补版") {
        this.addEditReview("Supple", { id: row.id });
      }
    },
    addEditReview(name, query) {
      const route = this.$store.state.tagsView.visitedViews.find(
        (item) => item.name == name
      );
      if (route) {
        if (route.title.indexOf("编辑") !== -1) {
          this.$confirm("已打开的单据正在编辑中，是否放弃保存？", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          })
            .then(() => {
              this.$store
                .dispatch("tagsView/delView", route)
                .then(({ visitedViews }) => {
                  this.$router.push({ name, query });
                });
            })
            .catch(() => {
              //取消就跳转到已经打开的单据
              this.$router.push(route);
            });
        } else {
          this.$store
            .dispatch("tagsView/delView", route)
            .then(({ visitedViews }) => {
              this.$router.push({ name, query });
            });
        }
      } else {
        this.$router.push({ name, query });
      }
    },
  },
};
</script>
<style lang="scss" scoped>
.buttons {
  margin-top: 10px;
  display: flex;
  justify-content: flex-start;
  align-items: center;
}
.test {
  top: 15px;
}
.fresh_btn {
  position: absolute;
  right: 63px;
  top: 112px;
  z-index: 9;
}
</style>
<style>
.demo-table-expand {
  font-size: 0;
}
.demo-table-expand label {
  width: 70px;
  color: #99a9bf;
}
.demo-table-expand .el-form-item {
  margin-right: 0;
  margin-bottom: 0;
  width: 100%;
}
.demo-table-expand .el-form-item__content {
  font-size: 12px;
}
</style>

<style>
.vl-notify {
  /* z-index: 1003 !important; */
}

.vl-notify-mask {
  background-color: #000;
  opacity: 0.5;
}

/* .vl-notify.vl-notify-alert h2.vl-notice-title{
    width: calc(100% - 10px);
    margin: 5px;

} */
</style>
