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
      >
        <!-- 选择checkbox根据需要添加 -->
        <!-- <template slot="selection">
          <el-table-column type="selection" width="55" />
        </template> -->
      </AdvancedForm>
    </div>

    <!-- 弹窗表单渲染 -->
    <el-dialog
      append-to-body
      :close-on-click-modal="false"
      :before-close="crud.cancelCU"
      :visible.sync="crud.status.cu > 0"
      :title="crud.status.title"
      width="520px"
    >
      <el-form
        ref="form"
        :inline="true"
        :model="form"
        :rules="rules"
        size="small"
        label-width="80px"
      >
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="form.name" style="width: 380px" />
        </el-form-item>

        <el-form-item label="数据范围">
          <el-select
            v-model="form.dataScope"
            placeholder="请选择"
            @change="dataScopeChange"
          >
            <el-option
              v-for="item in dataScope"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item
          label="数据权限"
          prop="roleId"
          v-show="form.dataScope == 3"
        >
          <treeselect
            ref="treeselect"
            v-model="roleDeptDtos"
            :clearable="false"
            valueConsistsOf="LEAF_PRIORITY"
            :multiple="true"
            :options="department"
            sortValueBy="INDEX"
            style="width: 380px"
            placeholder="选择部门"
            @deselect="handleTreeDeselect"
            @select="handleTreeSelect"
          />
        </el-form-item>
        <el-form-item label="描述信息" prop="description">
          <el-input
            v-model="form.description"
            style="width: 380px"
            rows="5"
            type="textarea"
          />
        </el-form-item>
      </el-form>

      <!-- 菜单授权 -->
      <el-card class="box-card" shadow="never">
        <div slot="header" class="clearfix">
          <el-tooltip
            class="item"
            effect="dark"
            content="选择指定角色分配菜单"
            placement="top"
          >
            <span class="role-span">菜单分配</span>
          </el-tooltip>
          <!-- <el-button
            v-permission="['admin','roles:edit']"
            :disabled="!showButton"
            :loading="menuLoading"
            icon="el-icon-check"
            size="mini"
            style="float: right; padding: 6px 9px"
            type="primary"
            @click="saveMenu"
          >保存</el-button> -->
        </div>
        <el-tree
          ref="menu"
          :data="menus"
          :default-checked-keys="menuIds"
          :props="defaultProps"
          accordion
          show-checkbox
          node-key="id"
        />
      </el-card>

      <!-- 手机菜单授权 -->
      <el-card class="box-card" shadow="never" style="margin-top: 20px">
        <div slot="header" class="clearfix">
          <el-tooltip
            class="item"
            effect="dark"
            content="选择角色分配的手机菜单"
            placement="top"
          >
            <span class="role-span">手机端菜单分配</span>
          </el-tooltip>
        </div>
        <el-tree
          ref="Permissions"
          :data="permissionsDtoList"
          :default-checked-keys="permissionsIds"
          :props="defaultProp"
          accordion
          show-checkbox
          node-key="id"
          @check-change="handleCheckChange"
        />
      </el-card>

      <div slot="footer" class="dialog-footer">
        <el-button @click="crud.cancelCU">取消</el-button>
        <el-button
          v-permission="['admin', 'roles:edit']"
          :loading="crud.status.cu === 2"
          type="primary"
          @click="saveMenu"
          >确认</el-button
        >
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import crudRoles from "@/api/system/role";
import { getMenusTree } from "@/api/system/menu";
import { deptTree } from "@/api/system/dept";
import CRUD, { presenter, header, form, crud } from "@crud/crud";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import { getPermissions } from "@/api/system/AppPermission.js";
import { initData, download } from '@/api/data';
import AdvancedForm from "@/components/AdvancedForm";
import { buttonDataPermission } from "@/utils/permission";
import { getToken } from '@/utils/auth';
import request from '@/utils/request';
import Treeselect from "@riophae/vue-treeselect";

const defaultForm = {
  id: null,
  name: null,
  description: null,
  menus: null,
  permissionsDtoList: [],
};

export default {
  name: "Role",
  components: {
    Treeselect,
    AdvancedForm
  },
  cruds() {
    return CRUD({
      title: "角色",
      url: "acl/role",
      crudMethod: { ...crudRoles },
    });
  },
  mixins: [presenter(), header(), form(defaultForm), crud()],
  data() {
    return {
      baseUrl:
        process.env.NODE_ENV === 'development'
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      url: '/acl/role',
      title: '角色',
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
            btnPermissionSingle: "roles:edit",
          },
        ],
      },
      // 自定义按钮
      buttonList: [
        {
          col: "primary",
          type: "add",
          text: "新增",
          btnPermissionSingle: "roles:add",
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
      },
      permissionsIds: [], //默认勾选
      defaultProp: {
        children: "children",
        label: "remark",
      },
      permissionsDtoList: [], //app权限
      permissionsCopy: [], //app权限
      defaultProps: { children: "children", label: "label", isLeaf: "leaf" },
      currentId: 0,
      menuLoading: false,
      showButton: false,
      menus: [],
      menuIds: [],
      menuIds2: [],
      depts: [],
      permission: {
        add: ["admin", "roles:add"],
        edit: ["admin", "roles:edit"],
        del: ["admin", "roles:del"],
      },
      rules: {
        name: [{ required: true, message: "请输入名称", trigger: "blur" }],
        permission: [
          { required: true, message: "请输入权限", trigger: "blur" },
        ],
        description: [
          { required: true, message: "请输入描述信息", trigger: "blur" },
        ],
      },
      // 表格列数据
      tableColumn: [],
      dataScope: [
        {
          value: "0",
          label: "全部",
        },
        {
          value: "1",
          label: "本部门",
        },
        {
          value: "2",
          label: "本人",
        },
        {
          value: "3",
          label: "自定义",
        },
      ],
      department: [],
      roleDeptDtos: [],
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
  mounted() {
    this.getMenuDatas();
    this.GetPermissions();
    this.loadDepts();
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
      const mockData = findConfig("1480");
      const mockData2 = findConfig("1481");
      // 处理后数据(select数据+操作项添加)
      const data1 = JSON.parse(JSON.stringify(mockData));
      const data2 = JSON.parse(JSON.stringify(mockData2));
      data2.layoutDetailsDtos.push(this.tableOperate);
      data2.layoutDetailsDtos.push(this.emptyColumn);
      this.configuration = data1.layoutDetailsDtos;
      this.tableConfiguration = data2.layoutDetailsDtos;
      this.configurationArr = [mockData, mockData2];
      this.getTableData();
      // getSelectData(data1.layoutDetailsDtos);
      this.$nextTick(() => {
        this.$refs["searchForm"].copyFromData(this.formData);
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
    // 赋值
    handleCheckChange(data, checked) {
      if (checked == true) {
        this.permissionsCopy.push(data);
      } else {
        this.permissionsCopy = this.permissionsCopy.filter(
          (item) => item.id !== data.id
        );
      }
    },
    dataScopeChange(val) {
      switch (Number(val)) {
        case 0:
          this.form.dataScope = val;
          break;
        case 1:
          this.form.dataScope = val;
          break;
        case 2:
          this.form.dataScope = val;
          break;
        case 3:
          this.form.dataScope = val;
          break;
      }
    },
    // 部门树
    async loadDepts() {
      const res = await deptTree();
      if (res.success) {
        this.department = res.data.content.content;
        this.department.forEach((item) => {
          this.loadSupDepts(item);
        });
      }
    },
    // 获取部门子数据
    loadSupDepts(data) {
      const _that = this;
      async function fn(data) {
        if (data.hasChildren) {
          _that.$set(data, "children", []);
          const res = await deptTree({ pid: data.id });
          if (res.success) {
            res.data.content.content.forEach((item) =>
              data.children.push(item)
            );
            data.children.forEach((item) => fn(item));
          }
        }
      }
      fn(data);
    },

    handleTreeSelect(node, instanceId) {
      this.roleDeptDtos.push(...this.flatten(node));
      // this.roleDeptDtos.push(node.id);
    },
    handleTreeDeselect(node, instanceId) {
      const { id } = node;
      this.roleDeptDtos = this.roleDeptDtos.filter((item) => {
        return item != id;
      });
    },
    // 获取部门数最里层的部门id
    flatten(val) {
      let arr = [];
      function fn(val) {
        if (!val.hasChild) {
          arr.push(val.id);
        } else {
          val.children.forEach((item) => {
            fn(item);
          });
        }
      }
      fn(val);
      return arr;
    },

    // 获取列配置
    getTableColumn() {
      crudRoles.tableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content;
        }
      });
    },

    // 获取菜单
    async getMenuDatas() {
      const res = await getMenusTree(0);
      if (res.success) {
        res.data.content.forEach((item) => this.menus.push(item));
        this.menus.forEach((item) => this.getSubMenu(item));
      }
    },
    getSubMenu(data) {
      async function fn(data) {
        if (data.hasChildren) {
          const res = await getMenusTree(data.id);
          if (res.success) {
            data.children = res.data.content;
            data.children.forEach((item) => fn(item));
          }
        }
      }
      fn(data);
    },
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
    // 新增前要清空树
    [CRUD.HOOK.beforeToAdd](crud, form) {
      if (this.$refs.menu) {
        this.$refs.menu.setCheckedKeys([]);
      }
      if (this.$refs.Permissions) {
        this.$refs.Permissions.setCheckedKeys([]);
      }
    },
    // 新增或编辑前清空menuIds
    [CRUD.HOOK.beforeToCU](crud, form) {
      this.menuIds = [];
      this.permissionsIds = [];
    },

    // 提交前做的操作
    [CRUD.HOOK.afterValidateCU](crud) {
      if (!crud.form.menus || crud.form.menus.length === 0) {
        this.$message.error("请为角色分配菜单");
        return false;
      } else {
          return true;
      }
    },
    // 编辑前
    [CRUD.HOOK.beforeToEdit](crud, form) {
      let menus = [];
      let permissions = [];
      crudRoles.get(form.id).then((res) => {
        if (res.success) {
          menus = res.data.content.menus;
          permissions = res.data.content.permissionsDtoList;
          this.menuOption(form, menus, permissions);
          this.roleDeptDtos = [];
          res.data.content.roleDeptDtos.forEach((item) => {
            this.roleDeptDtos.push(item.deptId);
          });
        }
      });
    },
    // 显示模态框中的菜单权限
    menuOption(form, menus, permissions) {
      // 清空菜单的选中
      this.$refs.menu.setCheckedKeys([]);
      this.$refs.Permissions.setCheckedKeys([]);
      // 保存当前的角色id
      this.currentId = form.id;
      // 初始化默认选中的key
      this.menuIds = [];
      menus.forEach((data) => {
        this.menuIds.push(data.id);
      });

      this.menuIds = this.handleDefualtChecked(this.menuIds);
      this.menuIds.forEach((item) =>
        this.$refs.menu.setChecked(item, true, true)
      );
      // 初始化默认选中手机端
      this.permissionsIds = [];
      permissions.forEach((data) => {
        this.permissionsIds.push(data.id);
      });

    },
    // 获取弹窗内app权限数据
    GetPermissions() {
      getPermissions("size=100000000")
        .then((res) => {
          this.permissionsDtoList = res.data.content.filter(
            (item) => item.pid == null
          );
          this.permissionsDtoList.forEach((item) => (item.children = []));
          const NewArr = res.data.content.filter((item) => item.pid !== null);

          NewArr.forEach((item) => {
            this.permissionsDtoList.filter((i) => {
              if (i.id == item.pid) {
                i.children.push(item);
              }
            });
          });
          // this.permissionsDtoList = res.data.content;
          console.log(this.permissionsDtoList, "app手机权限");
        })
        .catch(() => {});
    },

    // 筛选默认勾选
    handleDefualtChecked(menus) {
      const arr = JSON.parse(JSON.stringify(menus));
      arr.forEach((id) => {
        this.menus.forEach((item) => fn2(item, id));
      });
      // 通过id找到这个对象
      function fn2(data, id) {
        if (id === data.id) {
          if (data.children && data.children.length > 0) {
            if (!fn(data)) {
              menus.splice(
                menus.findIndex((id) => id === data.id),
                1
              );
            }
          }
        } else {
          if (data.children && data.children.length > 0) {
            data.children.forEach((item) => fn2(item, id));
          }
        }
      }

      // 判断这个对象是否有子元素 有子元素且判断这些子元素的id是否都在menus中 如果不是 返回判断结果
      function fn(data) {
        let isLeaf = false;
        if (data.children && data.children.length > 0) {
          let count = 0;
          data.children.forEach((item) => (count += fn(item)));
          if (count === data.children.length) {
            isLeaf = true;
          }
        } else {
          let index = "";
          index = arr.findIndex((id) => data.id === id);
          if (index !== -1) {
            isLeaf = true;
          }
        }
        return isLeaf;
      }
      return menus;
    },
    // 提交前的数据处理
    beforeSaveMenu(menu) {
      let arr = [];
      this.menuIds = this.$refs.menu.getCheckedKeys();
      this.menuIds.forEach((id) => {
        this.menus.forEach((item) => (arr = [...arr, ...fn(item, id)]));
      });

      function fn(data, id) {
        let arr = [];
        if (data.id === id) {
          arr.push(data.id);
        } else {
          if (data.children && data.children.length > 0) {
            data.children.forEach((item) => {
              let arr2 = [];
              arr2 = fn(item, id);
              if (arr2.length > 0) {
                arr.push(data.id);
                arr = [...arr, ...arr2];
              }
            });
          }
        }
        return arr;
      }
      this.menuIds2 = [...new Set(arr)];
    },
    // 保存菜单
    saveMenu() {
      this.beforeSaveMenu();
      const role = { id: this.currentId, menus: [] };
      // 得到已选中的 key 值
      this.menuIds2.forEach(function (id) {
        const menu = { id: id };
        role.menus.push(menu);
      });
      // 部门已选中的值
      this.roleDeptDtos = this.roleDeptDtos.map((item) => {
        return {
          deptId: item,
          roleId: this.currentId,
        };
      });
      this.form.permissionsDtoList = [];
      this.permissionsCopy.forEach((item) =>
        this.form.permissionsDtoList.push(item)
      );
      // this.form.roleDeptDtos = ;
      this.$set(this.form, "menus", role.menus);
      this.$set(this.form, "roleDeptDtos", this.roleDeptDtos);

      this.crud.submitCU();
    },
    // 改变数据
    update() {
      // 无刷新更新 表格数据
      crudRoles.get(this.currentId).then((res) => {
        for (let i = 0; i < this.crud.data.length; i++) {
          if (res.id === this.crud.data[i].id) {
            this.crud.data[i] = res;
            break;
          }
        }
      });
    },
  },
};
</script>

<style rel="stylesheet/scss" lang="scss">
::v-deep .vue-treeselect__control,
::v-deep .vue-treeselect__placeholder,
::v-deep .vue-treeselect__single-value {
  height: 30px;
  line-height: 30px;
}
.role-span {
  font-weight: bold;
  color: #303133;
  font-size: 15px;
}
</style>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
::v-deep .vue-treeselect__multi-value {
  margin-bottom: 0;
}
::v-deep .vue-treeselect__multi-value-item {
  border: 0;
  padding: 0;
}
</style>
