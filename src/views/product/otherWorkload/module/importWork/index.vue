<template>
  <div class="app-container" style="font-size:16px;">
    <!--工具栏-->
    <div class="head-container">
      <eHeader :permission="permission" />
      <crudOperation :permission="permission" />
    </div>
    <!-- 表格列控制组件 -->
    <!-- <columnEditor :table-column="tableColumn" /> -->
    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="crud.loading"
      :data="crud.data"
      style="width: 100%"
      height="450"
      @selection-change="crud.selectionChangeHandler"
    >
      <el-table-column type="selection" width="55"> </el-table-column>
      <el-table-column prop="code" label="工单号"/>
      <el-table-column prop="prodName" label="成品名称"/>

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
    </el-table>
    <!--分页组件-->
    <pagination />
    <div class="footer">
      <el-button size="mini" @click="close">取消</el-button>
      <el-button
        size="mini"
        @click="confirm"
        :disabled="crud.selections.length !== 1"
        type="primary"
        >确定</el-button
      >
    </div>
  </div>
</template>

<script>
import bus from "@/utils/bus";
import crudApi from "@/api/production/otherWorkload";
import columnEditor from "@/components/ColumnEditor";
import eHeader from "./module/header";
import CRUD, { presenter } from "@crud/crud";
import crudOperation from "@crud/CRUD.operation";
import pagination from "@crud/Pagination";
import udOperation from "@crud/UD.operation";

export default {
  name: "importWork",
  components: {
    columnEditor,
    eHeader,
    crudOperation,
    pagination,
    udOperation,
  },
  cruds() {
    return CRUD({
      title: "导入单据",
      url: "/mes/work-load/queryUnfinished",
      sort: ["id,desc"],
      crudMethod: { ...crudApi },
      query: {},
    });
  },
  props: {
    layerid: {
      // 自动注入的layerid
      type: String,
      default: "",
    },
  },
  mixins: [presenter()],
  data() {
    return {
      tableColumn: [],
      permission: {
        add: ["admin", "archive:add"],
        edit: ["admin", "archive:edit"],
        del: ["admin", "archive:del"],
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
      // crudApi.getTableColumnImport().then((res) => {
      //   if (res.success) {
      //     this.tableColumn = res.data.content;
      //   }
      // });
    },
    confirm() {
      bus.$emit("selectWorkData", this.crud.selections);
      this.close();
    },
    close() {
      this.$layer.close(this.layerid);
    }
  },
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.footer {
  display: flex;
  justify-content: end;
  margin-top: 15px;
}
</style>
