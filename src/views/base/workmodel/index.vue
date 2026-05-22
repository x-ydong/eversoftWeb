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
        :expanded-rows="expandedRows"
        :table-data="tableData"
        :pager.sync="pager"
        fun-type="search"
        :status-show-btn="false"
        @ex_change="exChange"
        @tableBtnClick="tableBtnClick"
        @queryTableData="getTableData"
        @selection_change="selectionChange"
        @cell_change="handleTableChange"
        @switchChange="changeEnabled"
      >
        <!-- expand-->
        <template slot="expand">
          <el-table-column type="expand">
            <template slot-scope="props">
              <div class="proc_content">
                <div class="property_label">成型工艺:</div>
                <div class="tag_list">
                  <el-tag
                    v-for="(x, index) in expandRowInfo.processes"
                    :key="index"
                    type="info"
                    class="el_tag text_hidden"
                    effect="plain"
                  >{{ x.processName }}
                  </el-tag>
                </div>
              </div>
              <el-tabs tab-position="top">
                <div
                  v-for="(item, index) in expandRowInfo.parts"
                  :key="index"
                  class="part_box"
                >
                  <div class="part_name_label">
                    {{ item.name }}
                  </div>
                  <div class="proc_content">
                    <div class="property_label">纸张信息:</div>
                    <div class="tag_list">
                      <el-tag
                        v-for="(el, idx) in item.papers"
                        :key="idx"
                        class="el_tag text_hidden"
                        effect="plain"
                      >{{ el.weight + "g" + el.name }}
                      </el-tag>
                    </div>
                  </div>
                  <div class="proc_content">
                    <div class="property_label"> 工艺信息: </div>
                    <div class="tag_list">
                      <el-tag
                        v-for="(ele, i) in item.processes"
                        :key="i"
                        class="el_tag text_hidden"
                        type="success"
                        effect="plain"
                      >{{ ele.processName }}
                      </el-tag>
                    </div>
                  </div>
                </div>
              </el-tabs>
            </template>
          </el-table-column>
        </template>
      </AdvancedForm>
    </div>
    <!--表单渲染-->
    <eForm
      ref="modelForm"
      :detail-info="expandRowInfo"
      :all-papers="allPapers"
      @refresh="doSearch"
    />
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { initData, download } from '@/api/data';
import {
  downloadFile
} from '@/utils/index';
import crudModel from '@/api/base/workModel'
import { queryAll } from '@/api/base/line'
import eForm from './module/form'
import CRUD, { presenter } from '@crud/crud'
import { handleDisabled } from '@/utils'
import { getModelPaperType, getModelPaper } from '@/api/base/workModel'
import AdvancedForm from "@/components/AdvancedForm";
import { buttonDataPermission } from "@/utils/permission";
import { getToken } from '@/utils/auth';
import request from '@/utils/request';

export default {
  name: 'WorkModel',
  components: {
    eForm,
    AdvancedForm
  },
  cruds() {
    return CRUD({
      title: '产品建模',
      url: '/base/work-model',
      sort: ['id,desc'],
      crudMethod: { ...crudModel },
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
      url: '/base/work-model',
      title: '产品建模',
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
            btnPermissionSingle: "workmodel:edit",
          },
        ],
      },
      // 自定义按钮
      buttonList: [
        {
          col: "primary",
          type: "add",
          text: "新增",
          btnPermissionSingle: "workmodel:add",
          btnLoading: false,
          icon: 'el-icon-plus'
        },
        {
          col: "primary",
          type: "download",
          text: "导出",
          btnPermissionSingle: "workmodel:add",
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
      // 建模纸张
      allPapers: [],
      // 已展开的行
      expandedRows: [],
      // 存储查询的展开行数据
      expandRowInfo: {},
      // 获取的客户信息
      customers: [],
      tableColumn: [],
      permission: {
        add: ['admin', 'workmodel:add'],
        edit: ['admin', 'workmodel:edit'],
        del: ['admin', 'workmodel:del']
      },
      noImg: require('@/assets/images/noimg.jpg')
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
  mounted() {
    this.getModelPaperType()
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
      const mockData = findConfig("1380");
      const mockData2 = findConfig("1381");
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
          if (item.fieldName == 'enabled') {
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
    [CRUD.HOOK.afterSubmit](crud, form) {
      this.$nextTick(() => {
        this.$refs.modelForm.imgs = []
      })
      if (this.expandedRows.length > 0) {
        this.queryDetail(this.expandedRows[0])
      }
      this.$forceUpdate()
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
    /*
      异步操作问题--暂时用定时器延迟解决
    */
    [CRUD.HOOK.beforeToEdit](crud, form) {
      this.$nextTick(() => {
        this.$refs.modelForm.imgs = []
        this.$refs.modelForm.getBusinessType()
      })
      setTimeout(() => {
        crudModel.queryById(form.id).then(res => {
          if (res.success) {
            form.parts = res.data.content.parts
            form.processes = res.data.content.processes
            form.image = res.data.content.image
            console.log(form.parts, 'form.parts')
            if (form.parts.length > 0) {
              for (const item of form.parts) {
                this.$set(item, 'defaultPaper', [])
                for (const ele of item.papers) {
                  // 详情信息中拼接一遍
                  ele.label = ele.weight + 'g' + ele.name
                  ele.mark = ele.weight + 'g' + ele.name
                  item.defaultPaper.push(ele.mark)
                }

                // 遍历判断该产品建模的纸张中 同一类型的纸张的个数是否达到表单中静态纸张类型的children的个数 如果是 就默认勾选并展开该类型

                this.allPapers.forEach(element => {
                  const arr = []
                  item.papers.forEach(it => {
                    if (it.name === element.materialType) {
                      arr.push(it)
                    }
                  })
                  if (arr.length === element.children.length) {
                    item.defaultPaper.push(element.mark)
                  }
                })
              }
            }
            this.$nextTick(() => {
              // 图片回显
              const list = []
              const obj = {}
              if (!res.data.content.image) {
                obj.url = this.noImg
              } else {
                obj.url = res.data.content.image
              }
              list.push(obj)
              this.$refs.modelForm.imgs = list
              this.$refs.modelForm.disabledUp = true
              // 默认打开第一个tab页信息
              if (form.parts[0]) {
                this.$refs.modelForm._data.tabsValue = form.parts[0].id
                const arr = []
                form.parts[0].papers.forEach(item => {
                  arr.push(item.modelPartId)
                })
              }
              // Object.assign(this.$refs.modelForm.currentPapers,arr)
            })
          }
        })
      }, 500)
    },

    [CRUD.HOOK.beforeToCU](crud, form) {
      this.$nextTick(async() => {
        // this.$refs.modelForm.getDepts()
        // 下拉加载所有产线
        const res = await queryAll()
        if (res.success) {
          this.$refs.modelForm.allLines = res.data.content
        }
        this.$refs.modelForm.disabledUp = false
      })
      // this.getPaperToForm()
    },
    // 展开行展开事件--接口查询
    exChange(row, expandedRows) {
      if (expandedRows.length > 1) {
        // 在只能展开一行的情况下判断当前行是否展开
        expandedRows.shift()
      }
      if (expandedRows.length) {
        // 表格只能展开一行
        this.expandedRows = []
        if (row) {
          this.expandedRows.push(row.id)
        }
      } else {
        this.expandedRows = []
      }
      if (expandedRows.length === 1) {
        // 展开一行就请求一遍
        this.queryDetail(row.id)
      }
    },

    queryDetail(id) {
      crudModel.queryById(id).then(res => {
        if (res.success) {
          this.expandRowInfo = res.data.content
        }
      })
    },

    // 获取表格列配置数据
    getTableColumn() {
      crudModel.tableColumn().then(res => {
        if (res.success) {
          this.tableColumn = res.data.content
        }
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
      crudModel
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
      crudModel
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

    async getModelPaperType() {
      const res = await getModelPaperType()
      if (res.success) {
        res.data.content.forEach(item => {
          item.label = item.materialType
          item.children = []
          item.leaf = false
          item.mark = item.materialType
        })
        this.allPapers = res.data.content
        this.allPapers.forEach(async it => {
          const res2 = await getModelPaper([it.materialTypeId])
          if (res2.data.content) {
            res2.data.content.forEach(e => {
              e.label = e.weight + 'g'
              e.name = it.materialType
              e.children = []
              e.leaf = true
              e.mark = e.weight + 'g' + it.materialType
            })
          }
          it.children = res2.data.content
        })
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
</style>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
  align-items: center;
}
.part_box{
  padding: 8px 0;
  .part_name_label{
     border-bottom: 1px solid rgb(175, 175, 175);
     font-size: 16px;
     margin-bottom: 10px;
  }
}
.proc_content {
  display: flex;
  .property_label {
    display: inline-block;
    font-size: 14px;
    line-height: 24px;
    height: 24px;
    width: 80px;
     color: #888;
  }
  .tag_list {
    width: calc(100% - 100px);

    .el_tag {
      text-align: center;
      margin-left: 10px;
      width: 88px;
    }
  }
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

<style>
.el-table__expanded-cell {
  /* background-color: #f8f8fa; */
}
</style>
