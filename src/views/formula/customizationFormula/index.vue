<template>
  <div class="app-container">
    <el-row :gutter="20">
      <!--侧边部门数据-->
      <el-col :xs="9" :sm="6" :md="5" :lg="4" :xl="4">
        <div class="head-container"></div>
        <div>类型</div>
        <el-tree
          :data="deptDatas"
          :props="defaultProps"
          :expand-on-click-node="false"
          @node-click="handleNodeClick"
        />
      </el-col>
      <el-col :xs="15" :sm="18" :md="19" :lg="20" :xl="20">
        <div class="dynamicForm">
          <!-- 顶部搜索栏 -->
          <AdvancedForm
            ref="searchForm"
            form-name="'searchForm'"
            :configuration="configuration"
            :configuration-arr="configurationArr"
            :delivery-button-data="buttonData"
            fun-type="search"
            @doSearch="doSearch"
            @doReset="doReset"
            @layout_refresh="hanleLayoutData"
          />
          <!-- 按钮 -->
          <div class="buttons">
            <el-button
              v-for="(item, index) in buttonList"
              :key="index"
              style="margin: 2px 10px 2px 0px"
              :type="item.col"
              size="mini"
              :loading="item.btnLoading"
              :icon="item.icon"
              @click="handleClick(item.type)"
            >
              {{ item.text }}
            </el-button>
          </div>
          <!-- table -->
          <AdvancedForm
            v-loading="loading"
            :configuration="tableConfiguration"
            :table-data="tableData"
            :pager.sync="pager"
            fun-type="search"
            :status-show-btn="false"
            @tableBtnClick="tableBtnClick"
            @queryTableData="getTableData"
            @selection_change="selectionChange"
            @cell_change="handleTableChange"
            @switchChange=""
          >
            <!-- 选择checkbox根据需要添加 -->
            <!-- <template slot="selection">
              <el-table-column type="selection" width="55" />
            </template> -->
          </AdvancedForm>
        </div>
      </el-col>
    </el-row>
    <!-- <eForm @refresh="doSearch" /> -->
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { initData } from "@/api/data";
import * as crudCustomizationFormula from "@/api/formula/customizationFormula";
// import eForm from "./module/form";
import CRUD, { presenter } from "@crud/crud";
import { handleDisabled } from "@/utils";
import AdvancedForm from "@/components/AdvancedForm";
import { buttonDataPermission } from "@/utils/permission";
import { getToken } from "@/utils/auth";
import AddEditReview from "./module/AddEditReview.vue";

export default {
  name: "CustomizationFormula",
  components: {
    AdvancedForm,
    AddEditReview,
  },
  cruds() {
    return CRUD({
      title: "自定义公式",
      url: "base/formula/pageQueryList",
      sort: ["id,desc"],
      crudMethod: { ...crudCustomizationFormula },
      query: {
        enabled: "true",
      },
    });
  },
  mixins: [presenter()],
  data() {
    return {
      baseUrl:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      url: "base/formula/pageQueryList",
      title: "自定义公式",
      fileList: [],
      deptDatas: [],

      importLoading: false,
      configuration: [],
      tableConfiguration: [],
      typeConfiguration: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 150,
        visible: true,
        buttonData: [
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "编辑",
            btnPermissionSingle: "customizationFormula:edit",
          },
          {
            type: "danger",
            icon: "el-icon-view",
            handleType: "del",
            text: "作废",
            btnPermissionSingle: "customizationFormula:del",
          },
        ],
      },
      // 自定义按钮
      buttonList: [
        {
          col: "primary",
          type: "add",
          text: "新增",
          btnPermissionSingle: "customizationFormula:add",
          btnLoading: false,
          icon: "el-icon-plus",
        },
      ],
      typeSelect: null,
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
        enabled: "true",
        type: null,
      },
      gsname: "",
      subMotalVisible: false,
      linkMotalVisible: false,
      tableColumn: [],
      permission: {
        add: ["admin", "customizationFormula:add"],
        edit: ["admin", "customizationFormula:edit"],
        del: ["admin", "customizationFormula:del"],
      },
      // 缓存当前选中的供应商id--便于子组件取值
      supplierId: "",
      // 禁用勾选的id
      switchId: [],
      uploadFlag: false,
      rowId: "",
      defaultProps: {
        label: "label",
        children: "children",
      },
    };
  },
  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem("dbName"),
      };
    },
  },
  created() {
    // this.getTableColumn()
    this.getDeptDatas();
    this.hanleLayoutData();
    this.buttonList = buttonDataPermission(
      this.buttonList,
      "btnPermissionSingle"
    );
    this.tableOperate.buttonData = buttonDataPermission(
      this.tableOperate.buttonData,
      "btnPermissionSingle"
    );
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
        enabled: "true",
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
      params = this.removeEmptyValues(params);
      const res = await initData(this.url, params);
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
      const mockData = findConfig("1961");
      const mockData2 = findConfig("1962");
      const mockData3 = findConfig("1963");
      console.log("mockData", mockData);
      console.log("mockData2", mockData2);
      console.log("mockData3", mockData3);
      // 处理后数据(select数据+操作项添加)
      const data1 = JSON.parse(JSON.stringify(mockData));
      const data2 = JSON.parse(JSON.stringify(mockData2));
      const data3 = JSON.parse(JSON.stringify(mockData3));
      data2.layoutDetailsDtos.push(this.tableOperate);
      data2.layoutDetailsDtos.push(this.emptyColumn);
      this.configuration = data1.layoutDetailsDtos;
      this.tableConfiguration = data2.layoutDetailsDtos;
      this.typeConfiguration = data3.layoutDetailsDtos;
      this.configurationArr = [mockData, mockData2, mockData3];
      console.log("configurationArr", this.configurationArr);
      console.log("tableConfiguration", this.tableConfiguration);
      console.log("typeConfiguration", this.typeConfiguration);

      this.getTableData();
      getSelectData(data1.layoutDetailsDtos);
      this.$nextTick(() => {
        this.$refs["searchForm"].copyFromData(this.formData);
        this.formData = this.$refs["searchForm"].returnFormData();
        this.tableConfiguration.forEach((item) => {
          if (item.fieldName == "file") {
            item.icon = "el-icon-upload";
            // item.fixed = 'right';
          }
          if (item.fieldName == "enabled") {
            item.fixed = "right";
          }
          if (item.fieldName == "linkName") {
            item.icon = "el-icon-user";
            item.fixed = "right";
          }
          if (item.fieldName == "subCompany") {
            item.icon = "el-icon-office-building";
            item.fixed = "right";
          }
        });
      });
    },
    stateLoading(type, state = true) {
      this.buttonList.some((v) => {
        if (v.type == type) {
          v.btnLoading = state;
        }
      });
    },
    /**
     *顶部点击事件
     */
    handleClick(val) {
      console.log(val, "val");
      switch (val) {
        case "add":
          this.addEditReview({id: null});
          break;
      }
    },
    // 新增
    addForm() {
      this.crud.toAdd();
    },
    addEditReview(query) {
      if (
        this.$store.state.tagsView.visitedViews.find(
          (item) => item.name == "CustomizationFormula"
        )
      ) {
        this.$message.warning("单据已经打开!");
      } else {
        this.$router.push({ name: "CustomizationFormula", query });
      }
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      console.log(row, handleType);
      switch (handleType) {
        case "review":
          // 接口获取信息 row替换为接口获取的信息
          const data = row;
          // 打开form弹窗
          this.addEditReview(data);
          break;
        case "del":
          this.delete(row);
          break;
        default:
          break;
      }
    },
    delete(row) {
      this.$confirm("是否作废该自定义公式?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          console.log(row, "删除");
          crudCustomizationFormula.del(row.id).then((res) => {
            console.log(res);
            if (res.success) {
              this.showMessage("提示", "作废成功", "success");
              this.getTableData(this.pager);
            } else {
              this.showMessage("提示", res.message, "error");
            }
          });
        })
        .catch(() => {});
    },
    /**
     * selectionChange
     */
    selectionChange(val) {
      // console.log(val)
      this.multipleSelection = val;
    },
    /**
     * 修改table单元格
     */
    handleTableChange(val, tableData) {},
    saveColumn(data) {
      this.tableColumn = data;
      this.crud.refresh();
    },
    handleDisabled,
    // 刷新前置空switchId
    [CRUD.HOOK.beforeRefresh](crud) {
    },
    // 刷新数据后将禁用的id加入数组
    [CRUD.HOOK.afterRefresh](crud) {},

    // 删除临时数据行
    delItem(index) {
      this.linkMan.splice(index, 1);
    },

    // 获取表格列配置数据
    getTableColumn() {
      crudSupplier.tableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content;
        }
      });
    },
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type,
      });
    },
    // 切换类型
    handleNodeClick(data) {
      if (data.key === "") {
        this.crud.query.type = null
        this.typeSelect = null;
      } else {
        this.crud.query.type = data.key;
        this.typeSelect = JSON.parse(JSON.stringify(data.key));
        console.log(this.typeSelect, "this.typeSelect");
      }
      this.getTableData({ current: 1, size: 10, type: data.key });
    },
    getDeptDatas(node, resolve) {
      console.log(node, resolve, "node");
      const sort = "id,desc";
      const params = { sort: sort };
      // if (typeof node !== "object") {
      //   if (node) {
      //     params["label"] = node;
      //   }
      // } else if (node.key !== '') {
      //   params["type"] = node.data.key;
      // }
      params.size = 1000;
      params.current = 1;
      setTimeout(() => {
        crudCustomizationFormula.getFormulaType(params).then((res) => {
          if (resolve) {
            resolve(res.data.content);
          } else {
            this.deptDatas = res.data.content;
            console.log(this.deptDatas, "this.deptDatas");
          }
        });
      }, 100);
    },
  },
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
  align-items: center;
}

::v-deep .el-input-number .el-input__inner {
  text-align: left;
}

::v-deep .el-table__header {
  .cell {
    min-width: 40px;
    word-break: keep-all;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }
}
</style>
