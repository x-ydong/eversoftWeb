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
      </AdvancedForm>
    </div>
    <!--表单组件-->
    <el-dialog
      append-to-body
      :close-on-click-modal="false"
      :before-close="crud.cancelCU"
      :visible.sync="crud.status.cu > 0"
      :title="crud.status.title"
      width="500px"
    >
      <el-form
        ref="form"
        inline
        :model="form"
        :rules="rules"
        size="small"
        label-width="80px"
      >
        <el-form-item label="部门名称" prop="name">
          <el-input v-model="form.name" style="width: 370px;" />
        </el-form-item>
        <el-form-item label="部门排序" prop="sort">
          <el-input-number
            v-model.number="form.sort"
            :min="0"
            :max="999"
            controls-position="right"
            style="width: 370px;"
          />
        </el-form-item>
        <el-form-item label="顶级部门">
          <el-radio-group v-model="form.isTop" style="width: 140px">
            <el-radio label="1">是</el-radio>
            <el-radio label="0">否</el-radio>
          </el-radio-group>
        </el-form-item>
        <!-- <el-form-item label="状态" prop="enabled">
          <el-radio-group v-model="form.enabled">
            <el-radio label="true">启用</el-radio>
            <el-radio label="false">禁用</el-radio>
          </el-radio-group>
        </el-form-item> -->
        <el-form-item
          v-if="form.isTop === '0'"
          style="margin-bottom: 0;"
          label="上级部门"
          prop="pid"
        >
          <treeselect
            v-model="form.pid"
            :load-options="loadDepts"
            :options="depts"
            style="width: 370px;"
            placeholder="选择上级类目"
          />
        </el-form-item>
        <el-form-item
          v-if="form.id"
          style="margin-bottom: 0;"
          label="主管"
          prop="heads"
        >
          <el-select
            v-model="form.heads"
            multiple
            style="width:270px;"
            placeholder="选择主管"
          >
            <el-option
              v-for="item in peoples"
              :key="item.id"
              :label="item.username"
              :value="item.id"
            />
          </el-select>
        </el-form-item>

      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="crud.cancelCU">取消</el-button>
        <el-button
          :loading="crud.status.cu === 2"
          type="primary"
          @click="crud.submitCU"
        >确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import columnEditor from '@/components/ColumnEditor'
import { tableColumn } from '@/api/system/dept'
import crudDept from '@/api/system/dept'
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { LOAD_CHILDREN_OPTIONS } from '@riophae/vue-treeselect'
import CRUD, { presenter, header, form, crud } from '@crud/crud'
import rrOperation from '@crud/RR.operation'
import crudOperation from '@crud/CRUD.operation'
import udOperation from '@crud/UD.operation'
import DateRangePicker from '@/components/DateRangePicker'
import pagination from '@crud/Pagination'
import { handleDisabled } from '@/utils'
import { getPermissions } from "@/api/system/AppPermission.js";
import { initData, download } from '@/api/data';
import AdvancedForm from "@/components/AdvancedForm";
import { buttonDataPermission } from "@/utils/permission";
import { getToken } from '@/utils/auth';
import request from '@/utils/request';

const defaultForm = {
  id: null,
  name: null,
  isTop: '1',
  subCount: 0,
  pid: null,
  deptSort: undefined,
  enabled: 'true'
}
export default {
  name: 'Dept',
  components: {
    Treeselect,
    DateRangePicker,
    AdvancedForm
  },
  cruds() {
    return CRUD({
      title: '部门',
      url: '/acl/dept',
      crudMethod: { ...crudDept },
      query: {
        enabled: 'true'
      }
    })
  },
  mixins: [presenter(), header(), form(defaultForm), crud()],
  data() {
    return {
      baseUrl:
        process.env.NODE_ENV === 'development'
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      url: '/acl/dept',
      title: '部门',
      fileList: [],
      importLoading: false,
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 200,
        visible: true,
        buttonData: [
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看/编辑",
            btnPermissionSingle: "dept:edit",
          },
        ],
      },
      // 自定义按钮
      buttonList: [
        {
          col: "primary",
          type: "add",
          text: "新增",
          btnPermissionSingle: "dept:add",
          btnLoading: false,
          icon: 'el-icon-plus'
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
        enabled: 'true'
      },
      tableColumn: [],
      depts: [],
      rules: {
        name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
        deptSort: [
          {
            required: true,
            message: '请输入序号',
            trigger: 'blur',
            type: 'number'
          }
        ]
      },
      permission: {
        add: ['admin', 'dept:add'],
        edit: ['admin', 'dept:edit'],
        del: ['admin', 'dept:del']
      },
      enabledTypeOptions: [
        { key: 'true', display_name: '正常' },
        { key: 'false', display_name: '禁用' }
      ],
      // 禁用的id
      switchId: [],
      // 树形表格默认展开的行
      expandKeys: [],
      // 当前表格所展示的行的id
      currentRows: [],
      peoples: [] // 主管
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
        enabled: "true"
      });
      this.formData = this.$refs["searchForm"].returnFormData();
      this.pager.current = 1;
      this.getTableData({ current: 1, size: 10 });
    },
    // 获取表格数据
    async getTableData(paper) {
      this.loading = true;
      let params = Object.assign({}, paper, this.formData);
      params.deptId = this.query.deptId;
      params = this.removeEmptyValues(params);
      const res = await initData(this.url, params);
      this.switchId = []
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
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 原始数据
      const mockData = findConfig("1500");
      const mockData2 = findConfig("1501");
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

    // 改变状态
    changeEnabled(val, index) {
      let flag = ''
      val ? flag = '启用' : flag = '禁用'
      this.$confirm(
        `此操作将${flag}${this.tableData.content[index].name}${
          flag === '禁用' ? '和它的所有子部门' : ''
        }, 是否继续？`,
        '提示',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      )
      .then(() => {
        crudDept[flag === '禁用' ? 'disabledDept' : 'enabledDept'](this.tableData.content[index].id).then(() => {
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
    handleDisabled,
    // 获取表格列配置数据--有些涉及操作的列需要过滤
    getTableColumn() {
      tableColumn().then(res => {
        if (res.success) {
          this.filterStatusColumn(res.data.content)
        }
      })
    },
    filterStatusColumn(data) {
      console.log(data)
      this.tableColumn = data /* .filter(item => {
        return item.field !== 'enabled'
      }) */
    },
    getDeptDatas(tree, treeNode, resolve) {
      const params = { pid: tree.id }
      setTimeout(() => {
        crudDept.getDepts(params).then(res => {
          res.data.content.forEach(item => {
            item.enabled ? '' : this.switchId.push(item.id)
          })
          resolve(res.data.content)
        })
      }, 100)
    },
    // 刷新前同步分页参数并置空switchId
    [CRUD.HOOK.beforeRefresh](crud) {
      // 将当前的分页参数同步到 crud.page，确保刷新时使用正确的页码
      crud.page.current = this.pager.current;
      crud.page.size = this.pager.size;
      this.switchId = []
    },
    // 刷新后将禁用的加入数组
    [CRUD.HOOK.afterRefresh](crud) {
      // 同步 crud.data 到 this.tableData，因为页面使用的是 tableData
      if (crud.data && crud.data.length >= 0) {
        this.tableData = {
          content: crud.data,
          totalElements: crud.page.total,
          totalPages: crud.page.totalPages
        };
      }
      this.switchId = [];
      crud.data.forEach(item => {
        if (!item.enabled) {
          this.switchId.push(item.id)
        }
      })

      // 将当前展示在表格的顶级部门记录下来 便于后面停用启用后针对性的请求
      this.currentRows = []
      crud.data.forEach(item => this.currentRows.push(item))
    },
    // 新增之前将排序置空
    [CRUD.HOOK.beforeToAdd](crud, form) {
      form.sort = undefined
    },
    // 编辑之前获取主管
    [CRUD.HOOK.beforeToEdit](crud, form) {
      this.getPeoplesByDeptid()
    },
    // 新增与编辑前做的操作
    [CRUD.HOOK.afterToCU](crud, form) {
      if (form.pid !== null) {
        form.isTop = '0'
      } else if (form.id !== null) {
        form.isTop = '1'
      }
      form.enabled = `${form.enabled}`
      if (form.id != null) {
        this.getSupDepts(form.id)
      } else {
        this.getDepts()
      }
    },
    // 请求表单部门
    getSupDepts(id) {
      crudDept.getDeptSuperior(id).then(res => {
        const date = res.data.content.content
        this.buildDepts(date)
        this.depts = date
      })
    },
    // 部门有子数据的情况
    buildDepts(depts) {
      depts.forEach(data => {
        if (data.children) {
          this.buildDepts(data.children)
        }
        if (data.hasChildren && !data.children) {
          data.children = null
        }
      })
    },
    // 获取顶级部门
    getDepts() {
      crudDept.getDepts().then(res => {
        console.log(12)

        this.depts = res.data.content.map(function(obj) {
          if (obj.hasChildren) {
            obj.children = null
          }
          return obj
        })
      })
    },
    // 获取弹窗内部门数据
    loadDepts({ action, parentNode, callback }) {
      if (action === LOAD_CHILDREN_OPTIONS) {
        crudDept.getDepts({ pid: parentNode.id }).then(res => {
          parentNode.children = res.data.content.map(function(obj) {
            obj.isDisabled = !obj.enabled
            if (obj.hasChildren) {
              obj.children = null
            }
            return obj
          })
          setTimeout(() => {
            callback()
          }, 100)
        })
      }
    },
    // 提交前的验证
    [CRUD.HOOK.afterValidateCU]() {
      if (this.form.pid !== null && this.form.pid === this.form.id) {
        this.$message({
          message: '上级部门不能为空',
          type: 'warning'
        })
        return false
      }
      if (this.form.isTop === '1') {
        this.form.pid = null
      }
      return true
    },
    // 改变状态
    // changeEnabled(data, val) {
    //   let flag = ''
    //   val ? (flag = '启用') : (flag = '禁用')
    //   this.$confirm(
    //     `此操作将${flag}${data.name}${
    //       flag === '禁用' ? '和它的所有子部门' : ''
    //     }, 是否继续？`,
    //     '提示',
    //     {
    //       confirmButtonText: '确定',
    //       cancelButtonText: '取消',
    //       type: 'warning'
    //     }
    //   )
    //     .then(() => {
    //       crudDept[flag === '禁用' ? 'disabledDept' : 'enabledDept'](data.id)
    //         .then(res => {
    //           if (res.success) {
    //             if (data.enabled) {
    //               console.log(data.enabled)

    //               const idx = this.switchId.findIndex(item => item === data.id)
    //               console.log(idx)

    //               if (idx >= 0) {
    //                 this.switchId.splice(idx, 1)
    //               }
    //             } else {
    //               if (!data.enabled) {
    //                 this.handleClose(data)
    //               }
    //               this.switchId.push(data.id)
    //             }
    //             this.crud.notify(flag + '成功', CRUD.NOTIFICATION_TYPE.SUCCESS)
    //           } else {
    //             data.enabled = !data.enabled
    //           }
    //         })
    //         .catch(err => {
    //           data.enabled = !data.enabled
    //           console.log(err.response.data.message)
    //         })
    //     })
    //     .catch(() => {
    //       data.enabled = !data.enabled
    //     })
    // },
    // 是否禁用勾选
    checkboxT(row, rowIndex) {
      if (this.switchId.includes(row.id)) {
        return false
      } else {
        return true
      }
    },
    // 表格行展开关闭
    handelExpand(row, expand) {
      expand
        ? this.expandKeys.push(row.id)
        : (this.expandKeys = this.expandKeys.filter(id => id !== row.id))
    },
    handleClose(data) {
      if (data.hasChildren && data.children && data.children.length > 0) {
        data.children.forEach(item => {
          item.enabled = false
          this.switchId.push(item.id)
          this.handleClose(item)
        })
      }
    },
    // 根据部门id获取用户
    async getPeoplesByDeptid() {
      const res = await initData('/acl/user', { deptId: this.form.id })
      if (res.success) {
        this.peoples = res.data.content
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .vue-treeselect__control,
::v-deep .vue-treeselect__placeholder,
::v-deep .vue-treeselect__single-value {
  height: 30px;
  line-height: 30px;
}
</style>
<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
</style>
