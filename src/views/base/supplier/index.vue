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
        @toFullView="toFullView"
      >
        <!-- 选择checkbox根据需要添加 -->
        <!-- <template slot="selection">
          <el-table-column type="selection" width="55" />
        </template> -->
      </AdvancedForm>
    </div>
    <eForm
      :suppliers="suppliers"
      :supplier-type="supTypes"
      :counter-man="counterMan"
      :link-man="linkMan"
      @refresh="doSearch"
    />
    <!-- 联系人模态框 -->
    <linkMotal
      :link-motal-visible="linkMotalVisible"
      :link-man="linkMan"
      :supplier-id="supplierId"
    />

    <div v-if="subMotalVisible">
      <!-- 子公司模态框 -->
      <subMotal :sub-motal-visible="subMotalVisible" :customer-id="customerId" :gsname="gsname" />
    </div>
    <uploadFrom :row-id="rowId" :tail-form-flag.sync="uploadFlag" />
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { initData, download } from '@/api/data'
import {
  downloadFile
} from '@/utils/index'
import crudSupplier from '@/api/base/supplier'
import eForm from './module/form'
import linkMotal from './module/linkMotal'
import CRUD, { presenter } from '@crud/crud'
import { handleDisabled } from '@/utils'
import subMotal from './module/subMotal'
import uploadFrom from './module/uploadFrom'
import AdvancedForm from "@/components/AdvancedForm";
import { buttonDataPermission } from "@/utils/permission";
import { getToken } from '@/utils/auth';
import request from '@/utils/request';
export default {
  name: 'Supplier',
  components: {
    linkMotal,
    eForm,
    subMotal,
    uploadFrom,
    AdvancedForm
  },
  cruds() {
    return CRUD({
      title: '供应商',
      url: '/base/supplier',
      sort: ['id,desc'],
      crudMethod: { ...crudSupplier },
      query: {
        enabled: "true"
      }
    })
  },
  mixins: [presenter()],
  data() {
    return {
      baseUrl:
        process.env.NODE_ENV === 'development'
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      url: '/base/supplier',
      title: '供应商',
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
            btnPermissionSingle: "supplier:edit",
          },
        ],
      },
      // 自定义按钮
      buttonList: [
        {
          col: "primary",
          type: "add",
          text: "新增",
          btnPermissionSingle: "supplier:add",
          btnLoading: false,
          icon: 'el-icon-plus'
        },
        {
          col: "primary",
          type: "download",
          text: "导出",
          btnPermissionSingle: "supplier:add",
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
      },
      gsname: '',
      subMotalVisible: false,
      linkMotalVisible: false,
      // 获取的供应商信息
      suppliers: [],
      // 供应商类型
      supTypes: [],
      // 业务员
      counterMan: [],
      // 联系人
      linkMan: [],
      tableColumn: [],
      permission: {
        add: ['admin', 'supplier:add'],
        edit: ['admin', 'supplier:edit'],
        del: ['admin', 'supplier:del']
      },
      // 缓存当前选中的供应商id--便于子组件取值
      supplierId: '',
      // 禁用勾选的id
      switchId: [],
      uploadFlag: false,
      rowId: '',
      switchId: []
    }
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
    // this.getTableColumn()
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
      params.sort = ['id,desc'];
      params = this.removeEmptyValues(params);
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
      const mockData = findConfig("1240");
      const mockData2 = findConfig("1241");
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
        this.tableConfiguration.forEach(item => {
          if (item.fieldName == 'file') {
            item.icon = 'el-icon-upload';
            // item.fixed = 'right';
          }
          if (item.fieldName == 'enabled') {
            item.fixed = 'right';
          }
          if (item.fieldName == 'linkName') {
            item.icon = 'el-icon-user';
            item.fixed = 'right';
          }
          if (item.fieldName == 'subCompany') {
            item.icon = 'el-icon-office-building';
            item.fixed = 'right';
          }
        })
      })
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
    // 刷新数据后将禁用的id加入数组
    [CRUD.HOOK.afterRefresh](crud) {
      // 同步 crud.data 到 this.tableData，因为页面使用的是 tableData
      if (crud.data && crud.data.length >= 0) {
        this.tableData = {
          content: crud.data,
          totalElements: crud.page.total,
          totalPages: crud.page.totalPages
        };
      }
    },

    // 根据id查询联系人
    getLinkById(id) {
      crudSupplier.getLinkById(id).then(res => {
        if (res.success) {
          return res.data.content
        }
      })
    },

    // 打开子公司编辑模态框
    openSub(id, gsname) {
      this.customerId = id
      this.gsname = gsname
      this.subMotalVisible = true
    },

    // 关闭子公司弹窗
    closeSubMotal() {
      this.subMotalVisible = false
    },
    // 删除临时数据行
    delItem(index) {
      this.linkMan.splice(index, 1)
    },

    // 新增联系人--临时行可删除，并且√按钮执行新增操作
    addNewLink() {
      const link = {
        linkman: null,
        tel: null,
        friendId: this.supplierId,
        friendType: 0,
        isEdit: true,
        // 新增的临时项数据加一个临时数据标识，便于删除操作以及区别新增/修改操作
        del: true
      }
      this.linkMan.push(link)
    },

    // 打开联系人编辑模态框
    opneLink(id) {
      this.supplierId = id
      this.linkMotalVisible = true
      this.getLinkMan(id)
    },

    // 关闭联系人弹窗
    closeMotal() {
      this.linkMotalVisible = false
    },

    // 获取联系人
    getLinkMan(id) {
      crudSupplier.queryLinkById(id).then(res => {
        if (res.success) {
          this.linkMan = res.data.content.map(element => {
            // 每个联系人对象增加一个编辑标识，用于子组件中判断当前显示为span or input
            this.$set(element, 'isEdit', false)
            return element
          })
        }
      })
    },

    // 获取业务员
    getCounterman() {
      crudSupplier.getCounterman().then(res => {
        if (res.success) {
          this.counterMan = res.data.content
        }
      })
    },

    // 获取供应商类型
    async getSupplierType() {
      let res = await crudSupplier.getSupplierType();
      if (res.success) {
        this.supTypes = res.data.content;
        return this.supTypes;
      } else {
        return [];
      }
    },

    // 请求供应商数据
    getSupplier(query) {
      const supUrl = '/base/supplier'
      initData(supUrl, query).then(res => {
        if (res.success) {
          this.suppliers = res.data.content
        }
      })
    },

    // 获取表格列配置数据
    getTableColumn() {
      crudSupplier.tableColumn().then(res => {
        if (res.success) {
          this.tableColumn = res.data.content
        }
      })
    },

    // 改变状态
    changeEnabled(val, index) {
      let flag = ''
      val ? flag = '启用' : flag = '停用'
      this.$confirm('此操作将 "' + flag + '" ' + this.tableData.content[index].name + ', 是否继续？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        crudSupplier.edit(this.tableData.content[index]).then(() => {
          // 将禁用的id从数组中加入或删除
          if (this.tableData.content[index].enabled) {
            const idx = this.switchId.findIndex(item => item === this.tableData.content[index].id)
            if (idx >= 0) this.switchId.splice(idx, 1)
          } else {
            this.switchId.push(this.tableData.content[index].id)
          }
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
    uploading(row) {
      this.uploadFlag = true
      this.rowId = row.id
    },
    // 图标点击
    toFullView(row, fieldName, index) {
      switch (fieldName) {
        case "file":
          this.uploading(row);
          break;
        case "linkName":
          this.opneLink(row.id);
          break;
        case "subCompany":
          this.openSub(row.id, row.name);
          break;
        default:
          break;
      }
    },
  }
}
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
