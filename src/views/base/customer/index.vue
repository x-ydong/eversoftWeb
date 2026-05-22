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
        @layout_refresh="hanleLayoutData"
      >
        <!-- 选择checkbox根据需要添加 -->
        <!-- <template slot="selection">
          <el-table-column type="selection" width="55" />
        </template> -->
      </AdvancedForm>
    </div>
    <eform
      :customers="customers"
      :customer-type="cusTypes"
      :counter-man="counterMan"
      :link-man="linkMan"
      :follow-man="followman"
      :customer="customer"
      :customer-lv-array="customerLvArray"
      :customer-region-array="customerRegionArray"
      :trade-array="tradeArray"
      @refresh="doSearch"
      :customer-adress="address"
    />

    <!-- 联系人模态框 -->
    <linkMotal :link-motal-visible="linkMotalVisible" :link-man="linkMan" :customer-id="customerId" />


    <addressMotal
      :address-motal-visible="addressMotalVisible"
      :address="address"
      :customer-id="customerId"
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
import crudCustomer from '@/api/base/customer'
import uploadFrom from './module/uploadFrom'
import linkMotal from './module/linkMotal'
import subMotal from './module/subMotal'
import { handleDisabled } from '@/utils'
import AdvancedForm from "@/components/AdvancedForm";
import { buttonDataPermission } from "@/utils/permission";
import { getToken } from '@/utils/auth';
import request from '@/utils/request';
import eform from "./module/form";
import CRUD, { presenter } from '@crud/crud'
import addressMotal from "./module/addressMotal";
export default {
  name: 'Customer',
  components: {
    addressMotal,
    linkMotal,
    subMotal,
    uploadFrom,
    AdvancedForm,
    eform
  },
  cruds() {
    return CRUD({
      title: '客户',
      url: '/base/customer',
      sort: ['id,desc'],
      crudMethod: { ...crudCustomer },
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
      url: '/base/customer',
      title: '客户',
      addressMotalVisible: false,
      // 客户地址
      address: [],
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
            btnPermissionSingle: "customer:edit",
          },
        ],
      },
      // 自定义按钮  按钮权限视情况保留
      buttonList: [
        {
          col: "primary",
          type: "add",
          text: "新增",
          btnPermissionSingle: "customer:add",
          btnLoading: false,
          icon: 'el-icon-plus'
        },
        {
          col: "primary",
          type: "download",
          text: "导出",
          btnPermissionSingle: "customer:add",
          btnLoading: false,
          icon: 'el-icon-upload2',
        },
        // {
        //   col: "info",
        //   type: "import",
        //   btnPermissionSingle: "customer:import",
        //   text: "导入",
        //   btnLoading: false,
        //   icon: 'el-icon-upload2',
        // },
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
      linkMotalVisible: false,
      subMotalVisible: false,
      // 获取的客户信息
      customers: [],
      // 客户类型
      cusTypes: [],
      // 业务员
      counterMan: [],
      // 跟单员
      followman: [],
      // 客户来源
      customer: [],
      // 联系人
      linkMan: [],
      tableColumn: [],
      customerLvArray: [],
      customerRegionArray: [],
      tradeArray: [],
      permission: {
        add: ['admin', 'customer:add'],
        edit: ['admin', 'customer:edit'],
        del: ['admin', 'customer:del']
      },
      // 存当前选中的客户id--便于子组件取值
      customerId: '',
      uploadFlag: false,
      rowId: ''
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
    // this.getCustomerType();
    this.hanleLayoutData();
    this.buttonList = buttonDataPermission(
      this.buttonList,
      "btnPermissionSingle"
    );
    this.tableOperate.buttonData = buttonDataPermission(
      this.tableOperate.buttonData,
      "btnPermissionSingle"
    );
    this.getTableColumn()
  },
  mounted() {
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
      this.pager.current = 1;
      this.formData = this.$refs["searchForm"].returnFormData();
      this.getTableData({ current: 1, size: 10 });
    },
    // 获取表格数据
    async getTableData(paper) {
      this.loading = true;
      let params = Object.assign({}, paper, this.formData);
      params.sort = ['id,desc'];
      params = this.removeEmptyValues(params);
      const res = await initData(this.url, params);
      this.loading = false;
      if (res.success) {
        this.tableData = res.data;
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
     * 订单管理-自定义布局数据处理
     */
    hanleLayoutData() {
      // 原始数据 届时可直接替换为layout
      const mockData = findConfig("1220");
      const mockData2 = findConfig("1221");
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
        // 默认搜索启用状态的数据
        this.$refs["searchForm"].copyFromData(this.formData);
        // 添加表单图标或靠右显示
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
          if (item.fieldName == 'customerAddress') {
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
    // 刷新后同步数据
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
    // 根据id联系人
    getLinkById(id) {
      crudCustomer.getLinkById(id).then(res => {
        if (res.success) {
          return res.data.content
        }
      })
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
        friendId: this.customerId,
        friendType: 0,
        isEdit: true,
        // 新增的临时项数据加一个临时数据标识，便于删除操作以及区别新增/修改操作
        del: true
      }
      this.linkMan.push(link)
    },

    // 打开联系人编辑模态框
    openLink(id) {
      this.customerId = id
      this.linkMotalVisible = true
      this.getLinkMan(id)
    },

    // 关闭联系人弹窗
    closeMotal() {
      this.linkMotalVisible = false;
      this.addressMotalVisible = false;
    },

    // 获取联系人
    async getLinkMan(id) {
      let res = await crudCustomer.queryLinkById(id)
      if (res.success) {
        this.linkMan = res.data.content.map(element => {
          // 每个联系人对象增加一个编辑标识，用于子组件中判断当前显示为span or input
          this.$set(element, 'isEdit', false)
          return element
        });
        return this.linkMan;
      } else {
        return [];
      }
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

    // 获取业务员
    async getCounterman() {
      let res = await crudCustomer.getCounterman()
      if (res.success) {
        this.counterMan = res.data.content;
        return this.counterMan;
      } else {
        return [];
      }
    },
    // 获取跟单员
    async getFollowman() {
      let res = await crudCustomer.getFollowman()
      if (res.success) {
        this.followman = res.data.content;
        return this.followman;
      } else {
        return [];
      }
    },

    // 客户来源
    async getCustomerSource() {
      let res = await crudCustomer.getCustomerSource()
      if (res.success) {
        this.customer = res.data.content;
        return this.customer;
      } else {
        return [];
      }
    },

    // 获取客户类型
    async getCustomerType() {
      let res = await crudCustomer.getCustomerType();
      if (res.success) {
        this.cusTypes = res.data.content;
        return this.cusTypes;
      } else {
        return [];
      }
    },

    // 请求客户数据
    async getCustomer(query) {
      let res = await initData(this.url, query)
      if (res.success) {
        this.customers = res.data.content;
        return this.customers;
      } else {
        return [];
      }
    },

    // 获取表格列配置数据
    getTableColumn() {
      crudCustomer.tableColumn().then(res => {
        if (res.success) {
          this.tableColumn = res.data.content
        }
      })
    },

    // 获取客户等级字典
    async getCustomerLvDict() {
      let res = await crudCustomer.getCustomerLvDict()
      if (res.success) {
        this.customerLvArray = res.data.content;
        return this.customerLvArray;
      } else {
        return [];
      }
    },

    // 获取客户所属行业
    async getTrade() {
      let res = await crudCustomer.getTrade()
      if (res.success) {
        this.tradeArray = res.data.content;
        return this.tradeArray;
      } else {
        return [];
      }
    },

    // 获取客户区域
    async getCustomerRegion() {
      let res = await crudCustomer.getCustomerRegion()
      if (res.success) {
        this.customerRegionArray = res.data.content;
        return this.customerRegionArray;
      } else {
        return [];
      }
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
        crudCustomer.edit(this.tableData.content[index]).then(() => {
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
          this.openLink(row.id);
          break;
        case "subCompany":
          this.openSub(row.id, row.name);
          break;
        case "customerAddress":
          this.openAdress(row.id, row.name);
          break;
        default:
          break;
      }
    },
    // 打开地址编辑模态框
    openAdress(id, name) {
      this.customerId = id;
      this.addressMotalVisible = true;
      this.getAddress(id);
    },
    addNewAdress() {
      const newAdress = {
        address: "",
        km: 0,
        customerId: this.customerId,
        isEdit: true,
        // 新增的临时项数据加一个临时数据标识，便于删除操作以及区别新增/修改操作
        del: true
      };
      this.address.push(newAdress);
    },
    delAddress(index) {
      this.address.splice(index, 1);
    },

    // 获取地址
    getAddress(id) {
      crudCustomer.addressKmGet(id).then(res => {
        this.address = res.data.content.map(element => {
          // 每个联系人对象增加一个编辑标识，用于子组件中判断当前显示为span or input
          this.$set(element, "isEdit", false);
          return element;
        });
      });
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
