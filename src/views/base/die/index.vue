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
          >导入</el-button>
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
      >
        <!-- 选择checkbox根据需要添加 -->
        <!-- <template slot="selection">
          <el-table-column type="selection" width="55" />
        </template> -->
        <template v-slot:activate="slotProps">
          <el-button
            type="primary"
            @click="dieActivate(slotProps.row)"
          >
            激活
          </el-button>
        </template>
      </AdvancedForm>
    </div>
    <!--表单渲染-->
    <eForm ref="form" :customers="customers" />

    <el-dialog title="提示" :visible.sync="dialogFormVisible" width="25%">
      <el-form :model="dieForm">
        <el-form-item label="报废阈值">
          <el-input v-model="dieForm.number" autocomplete="off" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取 消</el-button>
        <el-button type="primary" @click="dieActivateSubmit">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { initData, download } from '@/api/data';
import {
  downloadFile
} from '@/utils/index';
import crudDie from "@/api/base/die";
import eForm from "./module/form";
import CRUD, { presenter, crud } from "@crud/crud";
import { parseTime, handleDisabled } from "@/utils/index";
import AdvancedForm from "@/components/AdvancedForm";
import { buttonDataPermission } from "@/utils/permission";
import { getToken } from '@/utils/auth';
import request from '@/utils/request';
export default {
  name: "Die",
  components: {
    eForm,
    AdvancedForm
  },
  cruds() {
    return CRUD({
      title: "",
      url: "base/die/page",
      sort: ["id,desc"],
      crudMethod: { ...crudDie },
      query: {
        enabled: "true",
      },
    });
  },
  mixins: [presenter(), crud()],
  data() {
    return {
      baseUrl:
        process.env.NODE_ENV === 'development'
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      url: '/base/die/page',
      title: '刀模',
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
            btnPermissionSingle: "die:edit",
          },
        ],
      },
      activeOperate: {
        dataSource: "",
        fieldName: "activate",
        gmtCreate: "2021-04-13 16:08:02",
        gmtModified: "2021-04-27 16:40:03",
        id: "111002001",
        inputType: "button",
        label: "",
        layoutId: "",
        layoutType: "table",
        readonly: false,
        sort: 1,
        userId: "1",
        validateRules: null,
        visible: true,
        width: 200
      },
      // 自定义按钮
      buttonList: [
        {
          col: "primary",
          type: "add",
          text: "新增",
          btnPermissionSingle: "die:add",
          btnLoading: false,
          icon: 'el-icon-plus'
        },
        {
          col: "primary",
          type: "download",
          text: "导出",
          btnPermissionSingle: "die:add",
          btnLoading: false,
          icon: 'el-icon-upload2',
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
        dateType: "制单日期"
      },
      dialogFormVisible: false,
      // 获取的客户信息
      customers: [],
      tableColumn: [],
      permission: {
        add: ["admin", "die:add"],
        edit: ["admin", "die:edit"],
        del: ["admin", "die:del"],
      },
      dieForm: {
        id: "",
        number: "",
      },
    };
  },
  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem('dbName')
      }
    }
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
          dateType: "制单日期"
      });
        this.searchSelectChange("制单日期", {fieldName: "dateType"});
      this.formData = this.$refs["searchForm"].returnFormData();
      this.pager.current = 1;
      this.getTableData({ current: 1, size: 10 });
    },
    // 获取表格数据
    async getTableData(paper) {
      this.loading = true;
      let params = Object.assign({}, paper, this.formData);
      params.sort = ['id,desc'];
      params = this.removeEmptyValues(params);
      delete params.dateType;
      const res = await initData(this.url, params);
      this.switchId = []
      this.loading = false;
      if (res.success) {
        this.tableData = res.data;
        this.tableData.content.forEach(item => {
          if (!item.enabled) this.switchId.push(item.id)
        })
      }
    },
    // 处理空数据
    removeEmptyValues(obj) {
      return Object.entries(obj).reduce((acc, [key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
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
      const mockData = findConfig("1320");
      const mockData2 = findConfig("1321");
      // 处理后数据(select数据+操作项添加)
      const data1 = JSON.parse(JSON.stringify(mockData));
      const data2 = JSON.parse(JSON.stringify(mockData2));
      data2.layoutDetailsDtos.push(this.activeOperate);
      data2.layoutDetailsDtos.push(this.tableOperate);
      data2.layoutDetailsDtos.push(this.emptyColumn);
      this.configuration = data1.layoutDetailsDtos;
      this.tableConfiguration = data2.layoutDetailsDtos;
      this.configurationArr = [mockData, mockData2];
      this.getTableData();
      getSelectData(data1.layoutDetailsDtos);
      this.$nextTick(() => {
        this.$refs["searchForm"].copyFromData(this.formData);
        this.searchSelectChange("制单日期", {fieldName: "dateType"});
        this.formData = this.$refs["searchForm"].returnFormData();
        this.tableConfiguration.forEach(item => {
          if (item.fieldName == 'enabled') {
            item.fixed = 'right';
          }
        })
      })
    },
    // 顶部搜索框选择变更
    searchSelectChange(val, item) {
      console.log(val, item);
      let params = {};
      if (item.fieldName == 'dateType') {
        switch (val) {
          case "制单日期":
            this.formData = this.$refs["searchForm"].returnFormData();
            params = Object.assign(this.formData, {
              lastUseCreate: []
            });
            this.$refs["searchForm"].copyFromData(params);
            // 按创建日期查询
            this.configuration.forEach(item1 => {
              if (item1.fieldName == 'gmtCreate') {
                item1.visible = true;
              }
              if (item1.fieldName == 'lastUseCreate') {
                item1.visible = false;
              }
            })
            break;
          case "使用日期":
            // 按近期使用时间查询
            this.formData = this.$refs["searchForm"].returnFormData();
            params = Object.assign(this.formData, {
              gmtCreate: []
            });
            this.$refs["searchForm"].copyFromData(params);
            this.configuration.forEach(item1 => {
              if (item1.fieldName == 'gmtCreate') {
                item1.visible = false;
              }
              if (item1.fieldName == 'lastUseCreate') {
                item1.visible = true;
              }
            })
            break;
          default:
            break;
        }
      }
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
      params.sort = ['id,desc'];
      params = this.removeEmptyValues(params);
      delete params.dateType;
      this.stateLoading(val)
      download(this.url + '/download', params)
        .then(result => {
          downloadFile(result, this.title + '数据', 'xlsx')
          this.stateLoading(val, false)
        })
        .catch(() => {
          this.stateLoading(val, false)
        })
    },

    // 上传成功后
    uploadSuccess(res, file, fileList) {
      if (!res) {
        this.$message.success('导入成功！')
        this.fileList = []
        this.importLoading = false
        this.doReset();
      } else {
        // this.$message.error('导入失败')
        downloadFile(res, this.title + '导入失败数据', 'xlsx')
        this.importLoading = false
      }
    },
    // 自定义上传
    customUpload(content) {
      const params = new FormData()
      params.append('file', content.file)
      request({
        url: content.action,
        method: 'post',
        data: params,
        header: content.headers
      })
        .then((res) => {
          if (res.code === 20002) {
            request({
              url: content.action.replace('importExcel', 'failExcel'),
              method: 'post',
              responseType: 'blob'
            }).then((res2) => {
              downloadFile(res2, this.title + '导入失败数据', 'xlsx')
              this.importLoading = false
            })
          }
          if (res.code === 20000) {
            this.$message.success('导入成功！')
            this.fileList = []
            this.importLoading = false
            this.doReset()
          }
        })
        .catch((err) => {
          console.log(err, 'err')
        })
    },

    // 文件上传前校验格式
    beforeAvatarUpload(file) {
      this.importLoading = true
      const Xls = file.name.split('.')
      if (Xls[Xls.length - 1] === 'xls' || Xls[Xls.length - 1] === 'xlsx') {
        return file
      } else {
        this.$message.error('上传文件只能是 xls/xlsx 格式!')
        this.importLoading = false
        return false
      }
    },

    // 上传失败
    uploadError(error) {
      if (error) {
        setTimeout(() => {
          this.importLoading = false
          this.$message.error('发生一些未知的错误...请稍后重试')
        }, 300)
      }
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      console.log(row, handleType);
      switch (handleType) {
        case 'review':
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
      this.crud.refresh()
    },
    handleDisabled,
    // 刷新前同步分页参数
    [CRUD.HOOK.beforeRefresh](crud) {
      // 将当前的分页参数同步到 crud.page，确保刷新时使用正确的页码
      crud.page.current = this.pager.current;
      crud.page.size = this.pager.size;
    },
    [CRUD.HOOK.afterRefresh](crud, form) {
      // 同步 crud.data 到 this.tableData，因为页面使用的是 tableData
      if (crud.data && crud.data.length >= 0) {
        this.tableData = {
          content: crud.data,
          totalElements: crud.page.total,
          totalPages: crud.page.totalPages
        };
      }
      console.log("afterRefresh", crud.data);
      for (const item of crud.data) {
        if (item.imgPath !== "" || item.imgPath !== null) {
          const list = [];
          list.push(item.imgPath);
          item.imgList = list;
        }
      }
    },
    [CRUD.HOOK.beforeSubmit](crud) {
      console.log("beforeSubmit", crud.form);
      crud.form.validityDate = parseTime(crud.form.validityDate);
    },
    [CRUD.HOOK.afterEditCancel](crud, form) {
      console.log("afterEditCancel");
      this.$refs.form.imgs = [];
    },

    [CRUD.HOOK.beforeToEdit](crud, form) {
      console.log("beforeToEdit", form);
      if (form.imgPath) {
        this.$nextTick(() => {
          crud.row.imgPath.forEach((item) => {
            this.$refs.form.imgs.push({ url: item });
          });
          this.$refs.form.disabledUp = true;
        });
      } else {
        this.$nextTick(() => {
          this.$refs.form.imgs = [];
        });
      }
    },

    [CRUD.HOOK.afterSubmit](crud, form) {
      console.log("afterSubmit", crud, form);
      this.$nextTick(() => {
        this.$refs.form.imgs = [];
        this.$refs.form.disabledUp = false;
      });
    },

    [CRUD.HOOK.beforeToAdd](crud, form) {
      console.log("afterSubmit", crud, form);
      this.$nextTick(() => {
        this.$refs.form.disabledUp = false;
      });
    },
    // 请求客户数据
    getCustomer(query) {
      const cusUrl = "/acl/combo/customer";
      initData(cusUrl, query).then((res) => {
        if (res.success) {
          this.customers = res.data.content;
        }
      });
    },

    // 获取表格列配置数据
    getTableColumn() {
      crudDie.tableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content;
        }
      });
    },

    // 改变状态
    changeEnabled(val, index) {
      let flag = ''
      val ? flag = '启用' : flag = '停用'
      this.$confirm(
        '此操作将 "' + flag + '" ' + this.tableData.content[index].name + "刀模, 是否继续？",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
      .then(() => {
        crudDie.edit(this.tableData.content[index]).then(() => {
          this.showMessage("成功", `${flag}成功`, "success");
          this.doSearch();
        }).catch(err => {
         this.tableData.content[index].enabled = !val
        })
      }).catch(() => {
        this.tableData.content[index].enabled = !val
      })
    },
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type,
      })
    },

    dieActivate(row) {
      this.dialogFormVisible = true;
      this.dieForm.id = row.id;
      this.dieForm.number = row.number;
    },
    dieActivateSubmit() {
      crudDie.activateDie(this.dieForm).then((res) => {
        if (res.success) {
          this.crud.refresh();
        }
        console.log(res);
      });
      this.dialogFormVisible = false;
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
