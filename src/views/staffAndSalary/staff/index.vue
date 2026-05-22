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
          :data="deptDatas"
          :load="getDeptDatas"
          :props="defaultProps"
          :expand-on-click-node="false"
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
          </div>
          <!-- table -->
          <AdvancedForm
            ref="table"
            :loading="loading"
            :configuration="tableConfiguration"
            :table-data="tableData"
            :pager="pager"
            funType="search"
            :status-show-btn="false"
            @tableBtnClick="tableBtnClick"
            @queryTableData="getTableData"
            @selection_change="selectionChange"
            rowKey="id"
          >
            <!-- 选择checkbox根据需要添加 -->
            <template slot="selection">
              <el-table-column type="selection" width="55" :reserve-selection="true"/>
            </template>
          </AdvancedForm>
        </div>
      </el-col>
    </el-row>
    <!-- <template v-if="detailsShow">
      <detailTable
        :details-show.sync="detailsShow"
        :selections="selectData"
      />
    </template> -->
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { initData, download } from '@/api/data';
import AdvancedForm from "@/components/AdvancedForm";
import { buttonDataPermission } from "@/utils/permission";
import { getToken } from '@/utils/auth';
import request from '@/utils/request';
import detailTable from "./detailTable";
import columnEditor from "@/components/ColumnEditor";
// eslint-disable-next-line no-unused-vars
import { updateColumn } from "@/api/data";
import crudUser from "@/api/system/user";
import { tableColumn, restPassword } from "@/api/system/user";
import { getDepts, getDeptSuperior } from "@/api/system/dept";
import { getAll, getLevel } from "@/api/system/role";
import { getJobs } from "@/api/system/job";
import CRUD, { presenter, header, form, crud } from "@crud/crud";
import rrOperation from "@crud/RR.operation";
import crudOperation from "@crud/CRUD.operation";
import udOperation from "@crud/UD.operation";
import pagination from "@crud/Pagination";
import DateRangePicker from "@/components/DateRangePicker";
import Treeselect from "@riophae/vue-treeselect";
import { mapGetters } from "vuex";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import { LOAD_CHILDREN_OPTIONS } from "@riophae/vue-treeselect";
import { validateIdNo } from "@/utils/validate";
import { parseTime } from "@/utils/index";
import AddEditReview from "./AddEditReview";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import AccessoryUpload from "@/components/AccessoryUpload";
import * as staffApi from "@/api/staffAndSalary/staff.js";

const defaultForm = {
  id: null,
  username: null,
  employeeId: null,
  gender: "男",
  email: null,
  enabled: true,
  roles: [],
  jobs: [],
  deptId: null,
  phone: null,
  idCard: null,
  hireDate: null,
  positveDate: null,
  onJob: true,
};
export default {
  name: "User",
  components: {
    columnEditor,
    Treeselect,
    crudOperation,
    rrOperation,
    udOperation,
    pagination,
    DateRangePicker,
    detailTable,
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
        width: 220,
        visible: true,
        buttonData: [
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看/编辑",
            btnPermissionSingle: "user:edit",
          },
          {
            type: "info",
            icon: "el-icon-folder-opened",
            handleType: "file",
            text: "附件",
            btnPermissionSingle: "user:edit",
          },
        ],
      },
      // 自定义按钮
      buttonList: [
        {
          col: "primary",
          type: "change",
          text: "修改",
          btnPermissionSingle: "user:add",
          btnLoading: false,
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
      selectData: [],
      formData: {
        onJob: "true",
        enabled: "true",
      },
      // 表格列数据
      tableColumn: [],
      height: document.documentElement.clientHeight - 180 + "px;",
      deptName: "",
      depts: [],
      deptDatas: [],
      jobs: [],
      jobsCopy: [],
      level: 3,
      roles: [],
      rolesCopy: [],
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
        idCard: [{ validator: validateIdNo, trigger: "blur" }],
        deptId: [{ required: true, message: "部门不能为空", trigger: "blur" }],
        jobs: [{ required: true, message: "岗位不能为空", trigger: "blur" }],
        roles: [{ required: true, message: "角色不能为空", trigger: "blur" }],
      },
      // 禁用的id组
      switchId: [],
      // 入职日期选项配置
      pickerOptions1: {
        disabledDate(val) {
          if (_that.form.positiveDate) {
            if (val > _that.form.positiveDate) {
              // 入职日期不能晚于转正日期
              return true;
            } else {
              return false;
            }
          }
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
      detailsShow: false,
    };
  },
  computed: {
    ...mapGetters(["user"]),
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
    this.hanleLayoutData();
    this.buttonList = buttonDataPermission(
      this.buttonList,
      "btnPermissionSingle"
    );
    this.tableOperate.buttonData = buttonDataPermission(
      this.tableOperate.buttonData,
      "btnPermissionSingle"
    );
    // this.crud.optShow = {
    //   add: false,
    //   edit: false,
    //   del: false,
    //   download: false,
    //   upload: false,
    //   reset: true,
    // };
  },

  mounted: function () {
    this.getTableColumn();
    const that = this;
    window.onresize = function temp() {
      that.height = document.documentElement.clientHeight - 180 + "px;";
    };
    this.loadDepts();
    this.getJobs();
    this.getRoles();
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
        onJob: "true",
        enabled: "true",
      });
      this.query.deptId = null;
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
      const mockData = findConfig("1860");
      const mockData2 = findConfig("1861");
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
        this.formData = {
          onJob: "true",
          enabled: "true",
        },
        this.$refs["searchForm"].copyFromData(this.formData);
        this.formData = this.$refs["searchForm"].returnFormData();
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
        case "change":
          if (this.selectData.length <= 0) {
            this.$message.warning("请选择员工数据!")
          } else {
            this.amend();
          }
          break;
      }
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      console.log(row, handleType);
      switch (handleType) {
        case 'review':
          if (row.staff === true) {
            this.add(row);
          } else {
            this.handleReview(row);
          }
          break;
        case 'file':
          this.upFile(row);
          break;
        default:
          break;
      }
    },
    /**
     * selectionChange
     */
    selectionChange(val) {
      this.selectData = val;
    },
    add(row) {
      this.addEditReview("员工编辑", {
        pageType: "add",
        id: row.id,
        thisrow: row,
        // username:row.username,
        // jobNames:row.jobNames,
        // dept:row.dept,
        // deptId:row.deptId,
        // employeeId:row.employeeId
      });
    },
    // 上传附件
    async upFile(row) {
      const res = await staffApi.getDetail({ userId: row.id });
      console.log(res, "resourceIdresourceIdresourceId");
      if (!res.data.content) {
        this.$message.warning("请先填写用户信息");
        return;
      }
      this.$layer.iframe({
        content: {
          content: AccessoryUpload,
          parent: this,
          data: {
            // orderId: row.id,
            orderState: row.state,
            moduleType: "staff",
            orderId: res.data.content.id,
          },
        },
        area: defaultWindowSize(),
        title: "附件管理",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: false,
        resize: true,
        end: () => {
          //this.doSearch()
        },
      });
    },
    /**
     * 员工管理查看
     */
    handleReview(row) {
      console.log(row, "员工管理");
      this.addEditReview("员工管理", {
        pageType: "review",
        id: row.id,
        thisrow: row,
      });
    },
    addEditReview(title, params) {
      this.$layer.iframe({
        content: {
          content: AddEditReview,
          parent: this,
          data: params,
        },
        area: defaultWindowSize(),
        title: title,
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: false, //开启最大化最小化
        resize: true, //允许拉伸
        end: () => {
          //this.doSearch()
        },
      });
    },
    // 获取表格列配置数据
    getTableColumn() {
      tableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content;
          this.tableColumn.forEach((it) => {
            if (it.title === "状态") {
              it.display = false;
            }
          });
        }
      });
    },

    // 刷新获取数据后将禁用的id加入不能勾选
    [CRUD.HOOK.afterRefresh](crud) {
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
      this.form.jobs.forEach((item) => this.jobsCopy.push(item.id));
      this.rolesCopy = [];
      this.form.roles.forEach((item) => this.rolesCopy.push(item.id));
    },
    // 校验之前将选择的岗位和角色给与form 并且转换一下日期的格式
    [CRUD.HOOK.beforeValidateCU](crud, form) {
      this.form.jobs = [];
      this.jobsCopy.forEach((item) => this.form.jobs.push({ id: item }));
      this.form.roles = [];
      this.rolesCopy.forEach((item) => this.form.roles.push({ id: item }));

      if (crud.form.hireDate)
        crud.form.hireDate = parseTime(crud.form.hireDate);
      if (crud.form.positiveDate) {
        crud.form.positiveDate = parseTime(crud.form.positiveDate);
      }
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
      const res = await getDepts();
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
          _that.$set(data, "children", null);
          const res = await getDepts({ pid: data.id });
          if (res.success) {
            if (Array.isArray(data.children)) {
              res.data.content.forEach((item) => data.children.push(item));
              data.children.forEach((item) => {
                item.isDisabled = !item.enabled;
                fn(item);
              });
            }
          }
        }
      }
      fn(data);
    },

    // 切换部门
    handleNodeClick(data) {
      if (data.pid === 0) {
        this.query.deptId = null;
      } else {
        this.query.deptId = data.id;
      }
      this.doSearch();
    },

    // 获取弹窗内角色数据
    getRoles() {
      getAll()
        .then((res) => {
          this.roles = res.data.content;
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
    // 修改
    amend() {
      this.layerId = this.$layer.iframe({
        content: {
          content: detailTable,
          parent: this,
          data: {
            layerid: this.layerId,
            selections: this.selectData,
          },
        },
        area: ["1200px", "700px"],
        title: '修改员工信息',
        shade: true,
        shadeClose: false,
        offset: iframeLocation(1200, 700),
        backgroundColor: '#fff',
        end: () => { }
      })
      // this.detailsShow = true;
    },
  },
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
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

::v-deep .selected.is-disabled {
  color: #808080 !important;
}
</style>
