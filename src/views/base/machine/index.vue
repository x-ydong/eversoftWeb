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
        @switchChange="handleSwitchChange"
        @toFullView="toFullView"
      >
        <!-- 选择checkbox根据需要添加 -->
        <!-- <template slot="selection">
          <el-table-column type="selection" width="55" />
        </template> -->
      </AdvancedForm>
    </div>
    <!--表单渲染-->
    <eForm
      ref="form"
      :device-type="deviceTypes"
      :surface="surfaces"
      :open-num="openNum"
      :print-type="printTypes"
      :loss-cause="lossCause"
      :halt-cause="haltCause"
      :idle-cause="idleCause"
      :setout-event="setoutEvent"
      @refresh="doSearch"
    />
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import EnumInterface from '@/api/enum'
import crudMachine from '@/api/base/machine'
import eForm from './module/form'
import CRUD, { presenter } from '@crud/crud'
import { handleDisabled } from '@/utils'
import upkeeplist from './upkeeplist'
import { defaultWindowSize, iframeLocation } from '@/utils/index.js'
import AdvancedForm from "@/components/AdvancedForm";
import { buttonDataPermission } from "@/utils/permission";
import { getToken } from '@/utils/auth';
import request from '@/utils/request';
import { initData, download } from '@/api/data'
import {
  downloadFile
} from '@/utils/index'
export default {
  name: 'Machine',
  components: {
    eForm,
    AdvancedForm,
  },
  cruds() {
    return CRUD({
      title: '设备',
      url: '/base/machine',
      sort: ['id,desc'],
      crudMethod: { ...crudMachine },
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
      url: '/base/machine',
      title: '设备',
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
            btnPermissionSingle: "machine:edit",
          },
        ],
      },
      // 自定义按钮
      buttonList: [
        {
          col: "primary",
          type: "add",
          text: "新增",
          btnPermissionSingle: "machine:add",
          btnLoading: false,
          icon: 'el-icon-plus'
        },
        {
          col: "primary",
          type: "download",
          text: "导出",
          btnPermissionSingle: "machine:add",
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
      // 设备类型集合
      deviceTypes: [],
      // 印面集合
      surfaces: [],
      // 开数集合
      openNum: [],
      // 印机类型
      printTypes: [],
      tableColumn: [],
      permission: {
        add: ['admin', 'machine:add'],
        edit: ['admin', 'machine:edit'],
        del: ['admin', 'machine:del']
      },
      // 超损不良原因下拉框
      lossCause: [],
      // 停机原因下拉框选项
      haltCause: [],
      // 空转原因下拉框选项
      idleCause: [],
      // 准备阶段事件下拉框选项
      setoutEvent: []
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
      const mockData = findConfig("1400");
      const mockData2 = findConfig("1401");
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
          if (item.fieldName == 'enabled' || item.fieldName == 'seniorNewspaperWorker') {
            item.fixed = 'right';
          }
        })
      })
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
    [CRUD.HOOK.afterRefresh](crud, form) {
      // 同步 crud.data 到 this.tableData，因为页面使用的是 tableData
      if (crud.data && crud.data.length >= 0) {
        this.tableData = {
          content: crud.data,
          totalElements: crud.page.total,
          totalPages: crud.page.totalPages
        };
      }
      for (const item of crud.data) {
        if (item.image !== '' || item.image !== null) {
          const list = []
          list.push(item.image)
          item.imgList = list
        }
      }
    },

    [CRUD.HOOK.beforeToCU](crud, form) {
      crud.form.image = null
      this.$refs.form.imgs = []
    },

    [CRUD.HOOK.afterEditCancel](crud, form) {
      this.$refs.form.imgs = []
    },

    [CRUD.HOOK.afterToCU](crud, form) {
      this.getDeviceType()
      this.queryOpenNum()
      this.getPrintType()
      this.getSurface()
      this.getLossCause()
      this.getHaltCause()
      this.getIdleCause()
      this.getSetoutEvent()
      this.$refs.form.getOperator()
    },

    [CRUD.HOOK.beforeToEdit](crud, form) {
      // this.$nextTick(() => {
      //   this.$refs.form.imgs = []
      // })
      crudMachine.queryByMachineId(crud.row.id).then(res => {
        if (res.success) {
          form.machProcessList = res.data.content.machProcessList
          this.form = res.data.content
          this.$nextTick(() => {
            if (res.data.content.image) {
              this.$refs.form.imgs = [{ url: res.data.content.image }]
              this.$refs.form.image = res.data.content.image
              console.log(this.$refs.form.image)
              this.$refs.form.disabledUp = true
            } else {
              this.$refs.form.disabledUp = false
            }
          })
        }
      })
    },
    [CRUD.HOOK.afterSubmit](crud, form) {
      this.$nextTick(() => {
        this.$refs.form.imgs = []
      })
    },

    [CRUD.HOOK.beforeToAdd](crud, form) {
      this.$refs.form.form.groupType = 'PREPRESS'
      this.$nextTick(() => {
        this.$refs.form.disabledUp = false
      })
    },

    // 保养模板
    editFormula(row) {
      this.$layer.iframe({
        content: {
          content: upkeeplist,
          parent: this,
          data: {
            formData: row
          }
        },
        area: defaultWindowSize(),
        title: '保养模板',
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        backgroundColor: '#fff',
        end: () => { }
      })
    },

    // 获取设备类型
    async getDeviceType() {
      EnumInterface.queryPrintType().then(res => {
        if (res.success) {
          this.deviceTypes = this.initArray(res.data)
        }
      })
    },
    // 拼接数组
    initArray(data) {
      const e = data
      const list = []
      // 拆分枚举，拼接成数组
      for (const key in e) {
        const obj = {}
        obj.value = key
        obj.label = e[key]
        list.push(obj)
      }
      return list
    },

    // 获取印面
    getSurface() {
      EnumInterface.querySurface().then(res => {
        if (res.success) {
          this.surfaces = this.initArray(res.data)
        }
      })
    },

    // 获取开数
    queryOpenNum() {
      EnumInterface.queryOpenNum().then(res => {
        if (res.success) {
          this.openNum = this.initArray(res.data)
        }
      })
    },
    // 获取印机类型
    getPrintType() {
      EnumInterface.queryPrintMachineType().then(res => {
        if (res.success) {
          this.printTypes = this.initArray(res.data)
        }
      })
    },

    // 超损不良原因
    getLossCause() {
      EnumInterface.getLossCause().then(res => {
        if (res.success) {
          this.lossCause = res.data.content
          console.log(res, '超损不良原因')
        }
      })
    },
    // 停机原因
    getHaltCause() {
      EnumInterface.getHaltCause().then(res => {
        if (res.success) {
          this.haltCause = res.data.content
          console.log(res, '停机原因')
        }
      })
    },
    // 空转原因
    getIdleCause() {
      EnumInterface.getIdleCause().then(res => {
        if (res.success) {
          this.idleCause = res.data.content
          console.log(res, '空转原因')
        }
      })
    },
    // 准备阶段事件
    getSetoutEvent() {
      EnumInterface.getSetoutEvent().then(res => {
        if (res.success) {
          this.setoutEvent = res.data.content
          console.log(res, '准备阶段事件')
        }
      })
    },

    // 获取表格列配置数据--有些涉及操作的列需要过滤
    getTableColumn() {
      crudMachine.tableColumn().then(res => {
        if (res.success) {
          this.tableColumn = res.data.content
        }
      })
    },
    handleSwitchChange(val,index,item){
      if(item.fieldName == 'enabled'){
        this.changeEnabled(val, index)
      }else if(item.fieldName == 'seniorNewspaperWorker'){
        this.changeSeniorNewspaperWorker(val,index)
      }
    },
    changeSeniorNewspaperWorker(val,index){
      let flag = ''
      val ? flag = '启用' : flag = '停用'
      const data = this.tableData.content[index]
      this.$confirm('此操作将 "' + flag + '" ' + data.name + '高级报工, 是否继续？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async() => {
        const res = await crudMachine.seniorNewspaperWorker(data.id)
        if(res.success){
          this.showMessage("成功", `操作成功!`, "success");
          this.doSearch();
        }else{
          data.enabled = !data.enabled
        }
      }).catch(() => {
        data.enabled = !val
      })
    },
    // 改变状态
    changeEnabled(val, index) {
      let flag = ''
      val ? flag = '启用' : flag = '停用'
      this.$confirm('此操作将 "' + flag + '" ' + this.tableData.content[index].name + '设备, 是否继续？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        val ? this.getEnabled(this.tableData.content[index], flag) : this.getDisabled(this.tableData.content[index], flag)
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

    // 调启用
    getEnabled(data, flag) {
      crudMachine
        .enabled(data.id)
        .then(res => {
          if (res.success) {
            this.showMessage("成功", `${flag}成功`, "success");
            this.doSearch();
          }
        })
        .catch(err => {
          data.enabled = !data.enabled
          console.log(err.data.message)
        })
    },

    // 调停用
    getDisabled(data, flag) {
      crudMachine
        .disabled(data.id)
        .then(res => {
          if (res.success) {
            this.showMessage("成功", `${flag}成功`, "success");
            this.doSearch();
          } else {
            data.enabled = !data.enabled
          }
        })
        .catch(err => {
          data.enabled = !data.enabled
          console.log(err.data.message)
        })
    },
    // 图标点击
    toFullView(row, fieldName, index) {
      switch (fieldName) {
        case "template":
          this.editFormula(row);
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

::v-deep .el-icon-circle-close {
  color: #ffffff;
}
</style>
