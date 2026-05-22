<template>
  <div class="app-container">
    <!--工具栏-->
    <div class="head-container">
      <eHeader :permission="permission" />
      <crudOperation :permission="permission">
        <el-button slot="left" size="mini" type="primary" style="display: inline-block;vertical-align: middle;margin: 0 3px 10px 0;" @click="add"
          >新增</el-button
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
      @selection-change="crud.selectionChangeHandler"
    >
      <template slot="header" />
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
        />
      </template>
      <!-- 弥补列数的空列 -->
      <el-table-column />
      <!--   编辑与删除   -->
      <el-table-column
        v-permission="['admin', 'archive:edit', 'archive:del']"
        label="操作"
        width="180px"
        align="center"
        fixed="right"
      >
        <template slot-scope="scope">
          <udOperation
            :data="scope.row"
            edit-txt="编辑"
            :show-del="true"
            :show-edit="false"
            del-txt="删除"
            :permission="permission"
          >
            <el-button
              icon="el-icon-edit"
              v-permission="permission.edit"
              size="mini"
              type="primary"
              @click="edit(scope.row)"
            >
              编辑
            </el-button>
          </udOperation>
        </template>
      </el-table-column>
    </el-table>
    <!--分页组件-->
    <pagination />
    <!--表单渲染-->
  </div>
</template>

<script>
import crudApi from "@/api/production/otherWorkload";
import columnEditor from "@/components/ColumnEditor";
import eHeader from "./module/header";
import AddEditReview from "./module/AddEditReview";
import CRUD, { presenter } from "@crud/crud";
import crudOperation from "@crud/CRUD.operation";
import pagination from "@crud/Pagination";
import udOperation from "@crud/UD.operation";
export default {
  name: "Archive",
  components: {
    columnEditor,
    eHeader,
    crudOperation,
    pagination,
    udOperation,
    AddEditReview
  },
  cruds() {
    return CRUD({
      title: "其他工作量",
      url: "/mes/work-load/queryAll",
      sort: ["id,desc"],
      crudMethod: { ...crudApi },
      query: {
        states: ["SAVED"],
      },
    });
  },
  mixins: [presenter()],
  data() {
    return {
      tableColumn: [],
      permission: {
        add: ["admin", "otherWorkload:save"],
        edit: ["admin", "otherWorkload:save"],
        del: ["admin", "otherWorkload:delect"],
      },
    };
  },
  created() {
    this.getTableColumn();
    this.crud.optShow = {
      add: false,
      edit: false,
      del: false,
      download: true,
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
      this.showForm({oprate:'add'})
    },
    edit(data) {
      this.showForm({id:data.id})
    },
    showForm(data){
      this.$layer.iframe({
        content: {
          content: AddEditReview,
          parent: this,
          data
        },
        area: ['480px','750px'],
        title: '其他工作量',
        shade: true,
        shadeClose: false,
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
        backgroundColor: '#fff',
        cancel: () => {
          // 取消，右上角x关闭按钮回调
          this.crud.toQuery()
        }
      })
    }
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
