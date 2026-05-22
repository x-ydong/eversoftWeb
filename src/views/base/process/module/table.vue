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
        <el-upload
          class="file_upload"
          :action="baseUrl + '/' + url + '/importExcel'"
          :file-list="fileList"
          :headers="headers"
          :show-file-list="false"
          :on-success="uploadSuccess"
          :http-request="customUpload"
          :before-upload="beforeAvatarUpload"
          :on-error="uploadError"
        >
          <el-button
            v-if="handleDisabled($store, permission.add)"
            :loading="importLoading"
            class="filter-item"
            size="mini"
            type="primary"
            icon="el-icon-download"
            >导入</el-button
          >
        </el-upload>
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
        @switchChange="changeEnabled"
        @toFullView="toFullView"
      >
        <!-- 选择checkbox根据需要添加 -->
        <!-- <template slot="selection">
          <el-table-column type="selection" width="55" />
        </template> -->
        <template v-slot:sop="slotProps">
          <el-button
            icon="el-icon-edit-outline"
            @click="editFormula(slotProps.row, 'SOP')"
          />
        </template>
        <!-- 新增余放列的插槽 -->
        <template v-slot:remain="slotProps">
          <el-button
            icon="el-icon-edit-outline"
            @click="editFormula(slotProps.row, 'remain')"
          />
        </template>
        <template v-slot:defaultMachineId="slotProps">
          <span>{{ slotProps.row.defaultMachineName || "" }}</span>
        </template>
      </AdvancedForm>
    </div>

    <!--表单渲染-->
    <eForm ref="form" :work-group="workGroup" @refresh="doSearch" />
    <formulasEditor
      v-if="formulasEditorVisable"
      ref="formulasEditor"
      :formulas-data="formulas"
      :process-parameter="processParameter"
    />
    <printEditor
      v-if="printEditorVisable"
      ref="printEditor"
      :formulas-data="formulas"
      :process-parameter="processParameter"
    />
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import EnumInterface from "@/api/enum";
import CRUD, { presenter, header } from "@crud/crud";
import crudProces from "@/api/base/process";
import eForm from "./form";
import formulasEditor from "../../machine/module/formulasEditor";
import printEditor from "./printEditor";
import crudMachine from "@/api/base/machine";
import { handleDisabled } from "@/utils";
import { findUserById } from "@/api/order";
import sopForm from "./sopForm";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import AdvancedForm from "@/components/AdvancedForm";
import { buttonDataPermission } from "@/utils/permission";
import { getToken } from "@/utils/auth";
import request from "@/utils/request";
import { initData, download } from "@/api/data";
import { downloadFile } from "@/utils/index";
export default {
  name: "Process",
  components: {
    eForm,
    AdvancedForm,
    formulasEditor,
    printEditor,
  },
  cruds() {
    return CRUD({
      title: "工艺",
      url: "base/process",
      sort: ["id,desc"],
      crudMethod: { ...crudProces },
      query: {
        enabled: "true",
      },
    });
  },
  mixins: [presenter(), header()],
  props: {
    processTypeId: {
      type: String,
      required: true,
    },
    processGroupType: {
      type: String,
    },
  },
  data() {
    return {
      baseUrl:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      url: "/base/process",
      title: "工艺",
      fileList: [],
      importLoading: false,
      configuration: [],
      tableConfiguration: [],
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
            text: "查看/编辑",
            btnPermissionSingle: "process:edit",
          },
        ],
      },
      // 自定义按钮
      buttonList: [
        {
          col: "primary",
          type: "add",
          text: "新增",
          btnPermissionSingle: "process:add",
          btnLoading: false,
          icon: "el-icon-plus",
        },
        {
          col: "primary",
          type: "download",
          text: "导出",
          btnPermissionSingle: "process:add",
          btnLoading: false,
          icon: "el-icon-upload2",
        },
      ],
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
      },
      formulasEditorVisable: false,
      printEditorVisable: false,
      formulas: "",
      processParameter: [],
      // 工作组
      workGroup: [],
      // 工艺类别
      processTypes: [],
      tableColumn: [],
      permission: {
        add: ["admin", "process:add"],
        edit: ["admin", "process:edit"],
        del: ["admin", "process:del"],
      },
      // 禁用勾选的id
      switchId: [],
      // 公式类型
      formulaType: "",
    };
  },
  watch: {
    processTypeId(val) {
      this.query.processTypeId = val;
      let current = 1;
      this.pager.current = current;
      this.getTableData(this.pager);
    },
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
    // this.getTableColumn();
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
      params.processTypeId = this.query.processTypeId;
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
      const mockData = findConfig("1420");
      const mockData2 = findConfig("1421");
      // 1. 处理现有列的fixed
      mockData2.layoutDetailsDtos.forEach((item) => {
        if (item.fieldName == "sop") {
          item.fixed = "right";
        }
      });
      // 2. 新增余放列配置，放在sop后面
      const remainColumn = {
        label: "余放",
        fieldName: "remain", // 注意：和插槽v-slot的名字对应
        inputType: "fullView", // slot类型，表示使用自定义插槽
        width: 80,
        visible: true,
        fixed: "right", // 跟SOP列一样，固定在右侧
      };
      // 找到sop列的索引，插入在它后面
      const sopIndex = mockData2.layoutDetailsDtos.findIndex(
        (item) => item.fieldName === "sop"
      );
      if (sopIndex !== -1) {
        mockData2.layoutDetailsDtos.splice(sopIndex + 1, 0, remainColumn);
      } else {
        // 如果没找到sop列，就直接push到最后
        mockData2.layoutDetailsDtos.push(remainColumn);
      }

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
        this.tableConfiguration.forEach((item) => {
          if (item.fieldName == "enabled") {
            item.fixed = "right";
          }
        });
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
     *顶部点击事件
     */
    handleClick(val) {
      switch (val) {
        case "add":
          this.addForm();
          break;
        case "download":
          this.doExport(val);
          break;
      }
    },
    // 新增
    addForm() {
      this.crud.toAdd();
    },
    // 导出
    doExport(val) {
      let params = Object.assign(this.pager, this.formData);
      params.sort = ["id,desc"];
      params = this.removeEmptyValues(params);
      this.stateLoading(val);
      download(this.url + "/download", params)
        .then((result) => {
          downloadFile(result, this.title + "数据", "xlsx");
          this.stateLoading(val, false);
        })
        .catch(() => {
          this.stateLoading(val, false);
        });
    },

    // 上传成功后
    uploadSuccess(res, file, fileList) {
      if (!res) {
        this.$message.success("导入成功！");
        this.fileList = [];
        this.importLoading = false;
        this.doReset();
      } else {
        // this.$message.error('导入失败')
        downloadFile(res, this.title + "导入失败数据", "xlsx");
        this.importLoading = false;
      }
    },
    // 自定义上传
    customUpload(content) {
      const params = new FormData();
      params.append("file", content.file);
      request({
        url: content.action,
        method: "post",
        data: params,
        header: content.headers,
      })
        .then((res) => {
          if (res.code === 20002) {
            request({
              url: content.action.replace("importExcel", "failExcel"),
              method: "post",
              responseType: "blob",
            }).then((res2) => {
              downloadFile(res2, this.title + "导入失败数据", "xlsx");
              this.importLoading = false;
            });
          }
          if (res.code === 20000) {
            this.$message.success("导入成功！");
            this.fileList = [];
            this.importLoading = false;
            this.doReset();
          }
        })
        .catch((err) => {
          console.log(err, "err");
        });
    },

    // 文件上传前校验格式
    beforeAvatarUpload(file) {
      this.importLoading = true;
      const Xls = file.name.split(".");
      if (Xls[Xls.length - 1] === "xls" || Xls[Xls.length - 1] === "xlsx") {
        return file;
      } else {
        this.$message.error("上传文件只能是 xls/xlsx 格式!");
        this.importLoading = false;
        return false;
      }
    },

    // 上传失败
    uploadError(error) {
      if (error) {
        setTimeout(() => {
          this.importLoading = false;
          this.$message.error("发生一些未知的错误...请稍后重试");
        }, 300);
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
          let data = row;
          // 打开form弹窗
          this.crud.toEdit(data);
          break;
        default:
          break;
      }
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
    setFormulas(formulas, row) {
      const obj = {
        formula: formulas,
        processId: row.id,
        processName: row.name,
        type: this.formulaType,
      };
      crudProces.saveFormula(obj).then((res) => {
        if (res.success) {
          this.$message.success("保存成功！");
        }
      });
    },

    editFormula(row, type) {
      if (type == "SOP") {
        this.$layer.iframe({
          content: {
            content: sopForm,
            parent: this,
            data: {
              row: row,
            },
          },
          shadeClose: false,
          maxmin: false,
          shade: true,
          area: ["500px", "800px"],
          title: "SOP模板",
          backgroundColor: "#eee",
        });
        return;
      }
      // remain、订单、工单、成本 都走这里
      findUserById({ id: this.$store.getters.user.id }).then((res) => {
        if (res.success) {
          this.formulaType = type;
          let flag = res.data.content.roles.some((item) => {
            return (
              item.name == "admin" ||
              item.name == "最高权限" ||
              item.name.indexOf("核价") != -1
            );
          });
          if (!flag) {
            this.$message({
              message: "您暂无权限",
              type: "warning",
            });
            return;
          } else {
            // 12601  印刷类型的打开印刷核价计价
            if (row.processTypeName == "印刷" && type == "订单") {
              crudProces.queryPrintFormula(row.id, type).then((res) => {
                if (res.success) {
                  if (res.data.content) {
                    this.formulas = res.data.content.formula;
                  } else {
                    this.formulas = "";
                  }
                  this.printEditorVisable = true;
                  this.$nextTick(function () {
                    this.$refs.printEditor.initData(row, 1, 1);
                    this.$refs.printEditor.title = "印刷核价计价设置";
                    this.$refs.printEditor.allData = res.data.content;
                    this.$refs.printEditor.initAllData();
                    this.$refs.printEditor.formulaType = this.formulaType;
                  });
                }
              });
            } else {
              // 通用公式编辑（包含remain）
              crudProces.queryFormula(row.id, type).then((res) => {
                if (res.success) {
                  if (res.data.content) {
                    this.formulas = res.data.content.formula;
                  } else {
                    this.formulas = "";
                  }
                  this.formulasEditorVisable = true;
                  this.$nextTick(function () {
                    this.$refs.formulasEditor.initData(row, 1, 1);
                    // 弹窗标题根据type动态设置
                    if (type === "remain") {
                      this.$refs.formulasEditor.title = "余放公式编辑";
                    } else {
                      this.$refs.formulasEditor.title = "公式编辑";
                    }
                  });
                }
              });
            }

            /**
             * 不知道为什么要调用设备查询，所有屏蔽掉了
             */
            crudMachine.queryProcessParameter(row.groupType).then((res) => {
              if (res.success) {
                this.processParameter = res.data.content;
              }
            });
          }
        }
      });
    },

    // 刷新前置空switchId
    [CRUD.HOOK.beforeRefresh](crud) {
      this.switchId = [];
    },
    // 刷新后将禁用的id加入数组
    [CRUD.HOOK.afterRefresh](crud) {
      crud.data.forEach((item) => {
        if (!item.enabled) this.switchId.push(item.id);
      });
    },
    //   启用编辑
    [CRUD.HOOK.afterToCU](crud, form) {
      this.getGroup();
      if (form.id == null) {
        form.processTypeId = crud.query.processTypeId;
        form.groupType = this.processGroupType;
      }
      // this.getProcessTypes()
      // this.getSupProcessTypes(form.processTypeId)
    },
    // 获取工作组
    getGroup() {
      EnumInterface.queryPrintType().then((res) => {
        if (res.success) {
          this.workGroup = this.initArray(res.data);
        }
      });
    },

    // 拼接数组
    initArray(data) {
      const e = data;
      const list = [];
      // 拆分枚举，拼接成数组
      for (const key in e) {
        const obj = {};
        obj.value = key;
        obj.label = e[key];
        list.push(obj);
      }
      return list;
    },

    // 获取工艺类别
    // getProcessTypes() {
    //   crudProcesType.queryProcessType().then(res => {
    //     if (res.success) {
    //       console.log(res,'aaaaaaaadeee')

    //       this.processTypes = res.data.content.map(obj => {
    //         if (obj.leaf === false) {
    //           obj.children = null
    //         }
    //         return obj
    //       })
    //     }
    //   })
    // },

    // 获取上下级类别
    // getSupProcessTypes(pid) {
    //   crudProcesType.querySupProcesType(pid).then(res => {
    //     if (res.success) {
    //       console.log(res,'aaaa')

    //       const data = res.data.content
    //       this.buildTypes(data)
    //       // this.processTypes = data
    //     }
    //   })
    // },

    // buildTypes(data) {
    //   data.forEach(ele => {
    //     if (ele.children) {
    //       this.buildTypes(ele.children)
    //     }
    //     if (ele.leaf === false && !ele.children) {
    //       ele.children = null
    //     }
    //   })
    // },
    // 图标点击
    toFullView(row, fieldName, index) {
      let type = "";
      switch (fieldName) {
        case "pricing":
          type = "订单";
          this.editFormula(row, type);
          break;
        case "orderpricing":
          type = "工单";
          this.editFormula(row, type);
          break;
        case "cost":
          type = "成本";
          this.editFormula(row, type);
          break;
        case "sop":
          type = "SOP";
          this.editFormula(row, type);
          break;
        case "remain":
          type = "remain";
          this.editFormula(row, type);
          break;
        default:
          break;
      }
    },
    changeEnabled(val, index) {
      let flag = "";
      val ? (flag = "启用") : (flag = "停用");
      this.$confirm(
        '此操作将 "' +
          flag +
          '" ' +
          this.tableData.content[index].name +
          ", 是否继续？",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
        .then(() => {
          crudProces
            .edit(this.tableData.content[index])
            .then(() => {
              // 禁用加入数组 启用从数组删除
              if (this.tableData.content[index].enabled) {
                const idx = this.switchId.findIndex(
                  (item) => item === this.tableData.content[index].id
                );
                if (idx >= 0) this.switchId.splice(idx, 1);
              } else {
                this.switchId.push(this.tableData.content[index].id);
              }
              this.showMessage("成功", `${flag}成功`, "success");
              this.doSearch();
            })
            .catch((err) => {
              this.tableData.content[index].enabled = !val;
            });
        })
        .catch(() => {
          this.tableData.content[index].enabled = !val;
        });
    },
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type,
      });
    },

    // 获取表格列配置数据
    getTableColumn() {
      crudProces.tableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content;
        }
      });
    },
    // 禁用勾选
    checkboxT(row, rowIndex) {
      if (this.switchId.includes(row.id)) {
        return false;
      } else {
        return true;
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
  align-items: center;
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
