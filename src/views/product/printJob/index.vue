<template>
  <div class="app-container">
    <!--工具栏-->
    <div class="head-container">
      <eHeader :permission="permission" />
      <crudOperation :permission="permission">
        <el-button
          slot="left"
          v-permission="permission.add"
          size="mini"
          type="primary"
          icon="el-icon-plus"
          @click="add"
        >
          新增</el-button
        >
      </crudOperation>
    </div>
    <!-- 表格列控制组件 -->
    <columnEditor :table-column="tableColumn" />
    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="crud.loading"
      :data="crud.data"
      style="width: 100%"
    >
      <template v-for="(item, index) in tableColumn">
        <el-table-column
          v-if="item.display"
          :key="index"
          :prop="item.field"
          :label="item.title"
          :width="item.width"
          align="center"
          :fixed="item.field === 'enabled' ? 'right' : false"
          :show-overflow-tooltip="item.field !== 'enabled'"
        >
        </el-table-column>
      </template>
      <!-- 弥补列数的空列 -->
      <el-table-column />
      <!--   编辑与删除   -->
      <el-table-column
        v-permission="['admin', 'corrugatedTypeData:edit']"
        label="操作"
        width="220px"
        align="center"
        fixed="right"
      >
        <template slot-scope="scope">
          <udOperation
            del-txt="作废"
            :showEdit="false"
            :data="scope.row"
            :permission="permission"
            :disabled-dle="scope.row.state == 'DELETED'"
          >
            <el-button
              v-permission="permission.edit"
              size="mini"
              type="primary"
              icon="el-icon-view"
              @click="toEdit(scope.row)"
            >
              查看</el-button
            >
          </udOperation>
        </template>
      </el-table-column>
    </el-table>
    <!--分页组件-->
    <pagination />
  </div>
</template>

<script>
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import columnEditor from "@/components/ColumnEditor";
import crudApi from "@/api/production/printJob";
import eHeader from "./module/header";
import AddEditReview from "./module/AddEditReview";
import CRUD, { presenter } from "@crud/crud";
import crudOperation from "@crud/CRUD.operation";
import udOperation from "@crud/UD.operation";
import pagination from "@crud/Pagination";
export default {
  name: "Archive",
  components: {
    columnEditor,
    eHeader,
    AddEditReview,
    crudOperation,
    pagination,
    udOperation,
  },
  cruds() {
    return CRUD({
      title: "印刷作业单",
      url: "/mes/workSheet/query",
      sort: ["id,desc"],
      crudMethod: { ...crudApi },
    });
  },
  mixins: [presenter()],
  data() {
    return {
      tableColumn: [],
      permission: {
        add: ["admin", "printJob:save"],
        edit: ["admin", "printJob:save"],
        del: ["admin", "printJob:del"],
      },
    };
  },
  created() {
    this.getTableColumn();
    this.crud.optShow = {
      add: false,
      edit: false,
      del: false,
      download: false,
      upload: false,
      reset: true,
    };
  },
  methods: {
    // 获取表格列配置数据
    getTableColumn() {
      crudApi.tableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content;
        }
      });
    },
    add() {
      this.addEditReview("新增印刷作业单", {
        id: null,
        oprate: "add",
      });
    },
    toEdit(row) {
      this.addEditReview("查看印刷作业单", {
        id: row.id,
      });
    },
    addEditReview(title, params) {
      this.$layer.iframe({
        content: {
          content: AddEditReview,
          parent: this,
          data: params,
        },
        title: title,
        shade: true,
        shadeClose: false,
        area: defaultWindowSize(),
        maxmin: true, // 开启最大化最小化
        resize: true, // 允许拉伸
        minBtnOnly: false, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
        backgroundColor: "#eee",
        cancel: () => {
          this.crud.toQuery();
        },
      });
    },
  },
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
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
