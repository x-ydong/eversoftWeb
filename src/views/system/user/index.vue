<template>
  <div class="app-container">
    <el-row :gutter="20">
      <!--侧边部门数据-->
      <el-col :xs="9" :sm="6" :md="5" :lg="4" :xl="4">
        <div class="head-container">
          <el-input
            v-model="deptName"
            clearable
            size="small"
            placeholder="输入部门名称搜索"
            prefix-icon="el-icon-search"
            class="filter-item"
            @input="getDeptDatas"
          />
        </div>
        <el-tree
          ref="deptTree"
          :data="deptDatas"
          :load="getDeptDatas"
          :props="defaultProps"
          :expand-on-click-node="false"
          :current-node-key="currentDeptId"
          node-key="id"
          lazy
          @node-click="handleNodeClick"
        />
      </el-col>

      <!--用户数据-->
      <el-col :xs="15" :sm="18" :md="19" :lg="20" :xl="20">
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
          </AdvancedForm>
        </div>
        <!--表单渲染-->
        <el-dialog
          append-to-body
          :close-on-click-modal="false"
          :before-close="crud.cancelCU"
          :visible.sync="crud.status.cu > 0"
          :title="crud.status.title"
          width="570px"
        >
          <el-form
            ref="form"
            :inline="true"
            :model="form"
            :rules="rules"
            size="small"
            label-width="66px"
          >
            <el-form-item label="用户名" prop="username">
              <el-input v-model="form.username" />
            </el-form-item>
            <el-form-item label="工号" prop="employeeId">
              <el-input v-model="form.employeeId" />
            </el-form-item>
            <el-form-item label="部门" prop="deptId">
              <treeselect
                v-model="form.deptId"
                :options="depts"
                style="width: 178px"
                placeholder="选择部门"
              />
            </el-form-item>
            <el-form-item label="岗位" prop="jobs">
              <el-select
                v-model="jobsCopy"
                style="width: 178px"
                multiple
                placeholder="请选择"
                :popper-append-to-body="false"
              >
                <el-option
                  v-for="item in jobs"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                  :disabled="!item.enabled"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="状态">
              <el-radio-group
                v-model="form.enabled"
                :disabled="form.id === user.id"
              >
                <el-radio :label="true">启用</el-radio>
                <el-radio :label="false">禁用</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="角色" prop="roles">
              <el-select
                v-model="rolesCopy"
                style="width: 437px"
                multiple
                placeholder="请选择"
                :popper-append-to-body="false"
              >
                <el-option
                  v-for="item in roles"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="事件类型" prop="eventId" label-width="78px">
              <el-select
                v-model="eventCopy"
                style="width: 430px"
                multiple
                placeholder="请选择"
                :popper-append-to-body="false"
              >
                <el-option
                  v-for="item in eventId"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="管理区域" prop="rangeId" label-width="78px">
              <el-select
                v-model="rangeCopy"
                style="width: 430px"
                multiple
                placeholder="请选择"
                :popper-append-to-body="false"
              >
                <el-option
                  v-for="item in rangeId"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
           <!-- 菜单授权 -->
            <!-- <el-form-item label="身份证" prop="idCard">
              <el-input v-model="form.idCard" style="width: 300px" clearable />
            </el-form-item>
            <el-form-item class="hire-date" label-width="65px" label="入职时间">
              <el-date-picker
                v-model="form.hireDate"
                style="width:300px"
                type="date"
                placeholder="选择日期"
                :picker-options="pickerOptions1"
              />
            </el-form-item>
            <el-form-item
              class="positive-date"
              label-width="65px"
              label="转正时间"
            >
              <el-date-picker
                v-model="form.positiveDate"
                style="width:300px"
                type="date"
                placeholder="选择日期"
                :picker-options="pickerOptions2"
              />
            </el-form-item>-->
            <el-form-item label="在职" style="margin-bottom: 0; width: 200px">
              <el-switch
                v-model="form.onJob"
                active-color="#13ce66"
                inactive-color="#ccc"
              />
            </el-form-item>
          </el-form>
          <div slot="footer" class="dialog-footer">
            <el-button @click="crud.cancelCU">取消</el-button>
            <el-button
              :loading="crud.status.cu === 2"
              type="primary"
              @click="crud.submitCU"
              >确认</el-button
            >
          </div>

        </el-dialog>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
// eslint-disable-next-line no-unused-vars
import { updateColumn } from "@/api/data";
import crudUser from "@/api/system/user";
import { tableColumn, restPassword } from "@/api/system/user";
import { getDepts, getDeptSuperior } from "@/api/system/dept";
import { getAll, getLevel, getEvent, getRange } from "@/api/system/role";
import { getJobs } from "@/api/system/job";
import CRUD, { presenter, header, form, crud } from "@crud/crud";
import DateRangePicker from "@/components/DateRangePicker";
import Treeselect from "@riophae/vue-treeselect";
import { mapGetters } from "vuex";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import { LOAD_CHILDREN_OPTIONS } from "@riophae/vue-treeselect";
import { validateIdNo } from "@/utils/validate";
import { parseTime, downloadFile } from "@/utils/index";
import { initData, download } from '@/api/data';
import AdvancedForm from "@/components/AdvancedForm";
import { buttonDataPermission } from "@/utils/permission";
import { getToken } from '@/utils/auth';
import request from '@/utils/request';
import { getPermissions } from "@/api/system/AppPermission.js";

const defaultForm = {
  id: null,
  username: null,
  employeeId: null,
  // gender: '男',
  // email: null,
  enabled: true,
  roles: [],
  rangeId: [], //区域
  eventId: [], //事件
  jobs: [],
  deptId: null,
  // phone: null,
  // idCard: null,
  hireDate: null,
  positveDate: null,
  onJob: true,
};
export default {
  name: "User",
  components: {
    Treeselect,
    DateRangePicker,
    AdvancedForm
  },
  cruds() {
    return CRUD({
      title: "用户",
      url: "acl/user",
      crudMethod: { ...crudUser },
      query: {
        onJob: "true",
        enabled: "true",
      },
    });
  },
  mixins: [presenter(), header(), form(defaultForm), crud()],

  data() {
    const _that = this;
    return {
      baseUrl:
        process.env.NODE_ENV === 'development'
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      url: '/acl/user',
      title: '用户',
      fileList: [],
      importLoading: false,
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 230,
        visible: true,
        buttonData: [
          {
            type: "danger",
            icon: "el-icon-link",
            handleType: "link",
            text: "重置",
            btnPermissionSingle: "user:reset",
          },
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看/编辑",
            btnPermissionSingle: "user:edit",
          },
        ],
      },
      // 自定义按钮
      buttonList: [
        {
          col: "primary",
          type: "add",
          text: "新增",
          btnPermissionSingle: "user:add",
          btnLoading: false,
          icon: 'el-icon-plus'
        },
        {
          col: "primary",
          type: "download",
          text: "导出",
          btnPermissionSingle: "user:add",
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
        onJob: "true",
      },
      // 表格列数据
      tableColumn: [],
      height: document.documentElement.clientHeight - 180 + "px;",
      deptName: "",
      currentDeptId: null, // 当前选中的部门ID
      depts: [],
      deptDatas: [],
      jobs: [],
      jobsCopy: [],
      level: 3,
      roles: [],
      rangeId: [], //区域
      eventId: [], //事件
      rolesCopy: [],
      rangeCopy: [], //区域
      eventCopy: [], //事件类型
      defaultProps: {
        children: "children",
        label: "name",
        isLeaf: "leaf",
      },
      permission: {
        add: ["admin", "user:add"],
        edit: ["admin", "user:edit"],
        del: ["admin", "user:del"],
      },
      enabledTypeOptions: [
        { key: "true", display_name: "激活" },
        { key: "false", display_name: "禁用" },
      ],
      onJobOptions: [
        { key: "true", display_name: "在职" },
        { key: "false", display_name: "离职" },
      ],
      rules: {
        username: [
          { required: true, message: "请输入用户名", trigger: "blur" },
          {
            min: 2,
            max: 20,
            message: "长度在 2 到 20 个字符",
            trigger: "blur",
          },
        ],

        employeeId: [
          { required: true, message: "请输入工号", trigger: "blur" },
          {
            min: 2,
            max: 20,
            message: "长度在 2 到 16 个字符",
            trigger: "blur",
          },
        ],
        // idCard: [{ validator: validateIdNo, trigger: 'blur' }],
        deptId: [{ required: true, message: "部门不能为空", trigger: "blur" }],
        jobs: [{ required: true, message: "岗位不能为空", trigger: "blur" }],
        roles: [{ required: true, message: "角色不能为空", trigger: "blur" }],
      },
      // 禁用的id组
      switchId: [],
      // 入职日期选项配置
      pickerOptions1: {
        disabledDate(val) {
          // if (_that.form.positiveDate) {
          //   if (val > _that.form.positiveDate) {
          //     // 入职日期不能晚于转正日期
          //     return true
          //   } else {
          //     return false
          //   }
          // }
        },
      },
      // 转正日期选项配置
      pickerOptions2: {
        disabledDate(val) {
          if (_that.form.hireDate) {
            if (val < _that.form.hireDate) {
              // 转正日期不能早于入职日期
              return true;
            } else {
              return false;
            }
          }
        },
      },
    };
  },
  computed: {
    ...mapGetters(["user"]),
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem('dbName')
      }
    }
  },

  created() {
    this.crud.msg.add = "新增成功，默认密码：123456";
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

  mounted: function () {
    // this.getTableColumn();
    const that = this;
    window.onresize = function temp() {
      that.height = document.documentElement.clientHeight - 180 + "px;";
    };
    this.loadDepts();
    this.getJobs();
    this.getRoles();
    this.GetEvent();
    this.GetRange();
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
        onJob: "true",
      });
      this.formData = this.$refs["searchForm"].returnFormData();
      // 清除部门参数
      this.query.deptId = null;
      // 清除当前选中的部门高亮
      this.currentDeptId = null;
      // 使用 nextTick 确保 DOM 更新后清除当前选中节点
      this.$nextTick(() => {
        if (this.$refs.deptTree) {
          this.$refs.deptTree.setCurrentKey(null);
        }
      });
      // 同时清除左侧部门树的搜索框
      this.deptName = '';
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
      const mockData = findConfig("1460");
      const mockData2 = findConfig("1461");
      // const mockData = {
      //   businessType: null,
      //   id: "1480",
      //   name: '用户管理上部',
      //   layoutDetailsDtos: [
      //     {
      //       id: "111",
      //       layoutId: "1480",
      //       userId: '1',
      //       sort: 10,
      //       fieldName: "blurry",
      //       label: "模糊搜索",
      //       width: 6,
      //       inputType: "input",
      //       visible: true,
      //       readonly: false,
      //       layoutType: "form",
      //       dataSource: "",
      //       validateRules: [],
      //       filterable: false,
      //       sortable: false,
      //     },
      //   ]
      // };
      // const mockData2 = {
      //   businessType: null,
      //   id: "1481",
      //   name: '用户管理下部',
      //   layoutDetailsDtos: [
      //     {
      //       id: "111",
      //       layoutId: "1481",
      //       userId: '1',
      //       sort: 10,
      //       fieldName: "username",
      //       label: "用户名称",
      //       width: 150,
      //       inputType: "text",
      //       visible: true,
      //       readonly: true,
      //       layoutType: "table",
      //       dataSource: "",
      //       validateRules: [],
      //       filterable: false,
      //       sortable: false,
      //     },
      //     {
      //       id: "111",
      //       layoutId: "1481",
      //       userId: '1',
      //       sort: 20,
      //       fieldName: "employeeId",
      //       label: "工号",
      //       width: 90,
      //       inputType: "text",
      //       visible: true,
      //       readonly: true,
      //       layoutType: "table",
      //       dataSource: "",
      //       validateRules: [],
      //       filterable: false,
      //       sortable: false,
      //     },
      //     {
      //       id: "111",
      //       layoutId: "1481",
      //       userId: '1',
      //       sort: 10,
      //       fieldName: "enabled",
      //       label: "状态",
      //       width: 100,
      //       inputType: "switch",
      //       visible: true,
      //       readonly: false,
      //       layoutType: "table",
      //       dataSource: "",
      //       validateRules: [],
      //       filterable: false,
      //       sortable: false,
      //     },
      //   ]
      // };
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
        case 'link':
          //重置
          this.resetPassword(row);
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
    // 获取表格列配置数据
    getTableColumn() {
      tableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content;
        }
      });
    },

    // 刷新前同步分页参数
    [CRUD.HOOK.beforeRefresh](crud) {
      // 将当前的分页参数同步到 crud.page，确保刷新时使用正确的页码
      crud.page.current = this.pager.current;
      crud.page.size = this.pager.size;
    },
    // 刷新获取数据后将禁用的id加入不能勾选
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
      crud.data.forEach((item) => {
        if (!item.enabled) {
          this.switchId.push(item.id);
        }
      });
    },
    //  新增或编辑前置空岗位和角色
    [CRUD.HOOK.beforeToCU](crud, form) {
      this.jobsCopy = [];
      this.rolesCopy = [];
      this.eventCopy = []; //事件类型
      this.rangeCopy = []; // 事件区域
      if (this.form.jobs) {
        this.form.jobs.forEach((item) => this.jobsCopy.push(item.id));
      }
      if (this.form.roles) {
        this.form.roles.forEach((item) => this.rolesCopy.push(item.id));
      }
      if (this.form.eventId) {
        this.form.eventId.forEach((item) => this.eventCopy.push(item));
      }
      if (this.form.rangeId) {
        this.form.rangeId.forEach((item) => this.rangeCopy.push(item));
      }

    },
    // 校验之前将选择的岗位和角色给与form 并且转换一下日期的格式
    [CRUD.HOOK.beforeValidateCU](crud, form) {
      this.form.jobs = [];
      this.jobsCopy.forEach((item) => this.form.jobs.push({ id: item }));
      this.form.roles = [];
      this.rolesCopy.forEach((item) => this.form.roles.push({ id: item }));
      this.form.eventId = [];
      this.eventCopy.forEach((item) => this.form.eventId.push(item));
      console.log(this.form.eventId, "我是id");
      this.form.rangeId = [];
      this.rangeCopy.forEach((item) => this.form.rangeId.push(item));
 

      if (crud.form.hireDate)
        crud.form.hireDate = parseTime(crud.form.hireDate);
      // if (crud.form.positiveDate) {
      //   crud.form.positiveDate = parseTime(crud.form.positiveDate)
      // }
    },
    // 获取左侧部门数据
    getDeptDatas(node, resolve) {
      const sort = "id,desc";
      const params = { sort: sort };
      if (typeof node !== "object") {
        if (node) {
          params["name"] = node;
        }
      } else if (node.level !== 0) {
        params["pid"] = node.data.id;
      }
      params.size = 1000;
      params.current = 1;
      setTimeout(() => {
        getDepts(params).then((res) => {
          if (resolve) {
            resolve(res.data.content);
          } else {
            this.deptDatas = res.data.content;
          }
        });
      }, 100);
    },

    getDepts() {
      getDepts().then((res) => {
        this.depts = res.data.content.map(function (obj) {
          obj.isDisabled = !obj.enabled;
          if (obj.hasChildren) {
            obj.children = null;
          }
          return obj;
        });
      });
    },

    getSupDepts(deptId) {
      getDeptSuperior(deptId).then((res) => {
        const data = res.data.content.content;
        this.buildDepts(data);
        this.depts = data;
      });
    },

    buildDepts(depts) {
      depts.forEach((data) => {
        if (data.children) {
          this.buildDepts(data.children);
        }
        if (data.hasChildren && !data.children) {
          data.children = null;
        }
      });
    },

    // 获取弹窗内部门数据
    async loadDepts() {
      const res = await getDepts({
        size: 1000,
        current: -1,
      });
      if (res.success) {
        this.depts = res.data.content;
        this.depts.forEach((item) => {
          item.isDisabled = !item.enabled;
          this.getSubDepts(item);
        });
      }
    },
    // 获取下级部门
    getSubDepts(data) {
      const _that = this;
      async function fn(data) {
        if (data.hasChildren) {
          _that.$set(data, "children", []);
          const res = await getDepts({ pid: data.id });
          if (res.success) {
            res.data.content.forEach((item) => data.children.push(item));
            data.children.forEach((item) => fn(item));
          }
        }
      }
      fn(data);
    },

    // 切换部门
    handleNodeClick(data) {
      if (data.pid === 0) {
        this.query.deptId = null;
        this.currentDeptId = null;
      } else {
        this.query.deptId = data.id;
        this.currentDeptId = data.id;
      }
      // 使用 nextTick 确保 DOM 更新后设置当前选中节点
      this.$nextTick(() => {
        if (this.$refs.deptTree) {
          this.$refs.deptTree.setCurrentKey(this.currentDeptId);
        }
      });
      this.pager.current = 1;
      this.getTableData(this.pager);
    },

    // 改变状态
    changeEnabled(val, index) {
      let flag = ''
      val ? flag = '启用' : flag = '停用'
      this.$confirm('此操作将 "' + flag + '" ' + this.tableData.content[index].username + ', 是否继续？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        crudUser.edit(this.tableData.content[index]).then(() => {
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

    // 获取弹窗内角色数据
    getRoles() {
      getAll()
        .then((res) => {
          this.roles = res.data.content;
        })
        .catch(() => {});
    },

    // 获取弹窗内事件类型数据
    GetEvent() {
      getEvent()
        .then((res) => {
          this.eventId = res.data.content;
        })
        .catch(() => {});
    },
    // 获取弹窗内管理区域数据
    GetRange() {
      getRange()
        .then((res) => {
          this.rangeId = res.data.content;
        })
        .catch(() => {});
    },


    // 获取弹窗内岗位数据
    getJobs() {
      getJobs()
        .then((res) => {
          this.jobs = res.data.content;
        })
        .catch(() => {});
    },

    // 获取权限级别
    getRoleLevel() {
      getLevel()
        .then((res) => {
          this.level = res.level;
        })
        .catch(() => {});
    },
    // 禁用勾选
    checkboxT(row, rowIndex) {
      if (this.switchId.includes(row.id)) {
        return false;
      } else {
        return true;
      }
    },
    // 重置密码
    resetPassword(data) {
      console.log(data);
      this.$confirm("此操作将重置该用户密码, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(async () => {
          const res = await restPassword(data.id);
          if (res.success) {
            this.$message({
              message: `重置成功,默认密码为${res.data.default}`,
              type: "success",
            });
          }
        })
        .catch(() => {});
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
::v-deep .vue-treeselect__control,
::v-deep .vue-treeselect__placeholder,
::v-deep .vue-treeselect__single-value {
  height: 30px;
  line-height: 30px;
}

.btns {
  display: flex;
  align-items: center;

  .reset {
    padding: 7px 16px;
    margin: 5px;
  }
}

.hire-date,
.positive-date {
  ::v-deep .el-form-item__label {
    padding-right: 8px;
  }
}

.column_table {
  user-select: none;

  i {
    color: #c7c9ce;

    &:hover {
      color: rgb(23, 175, 226);
    }
  }
}

.column_sort {
  position: relative;

  i {
    display: block;

    &:hover {
      color: rgb(23, 175, 226);
    }
  }
}

.comp {
  position: relative;
  width: 100%;
  height: 1px;

  .comp_btn {
    position: absolute;
    top: -47px;
    right: 87px;
  }
}

::v-deep .el-tree-node.is-current > .el-tree-node__content {
  background-color: #e6f7ff !important;
  border-left: 3px solid #1890ff;
}

::v-deep .selected.is-disabled {
  color: #808080 !important;
}
</style>
