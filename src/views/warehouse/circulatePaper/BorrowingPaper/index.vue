<template>
  <div class="app-container">
    <div class="dynamicForm">
      <el-select
        v-model="query.customerTypeId"
        size="mini"
        class="filter-item"
        style="width: 180px"
        clearable
        @visible-change="cusTypeChange"
      >
        <el-option
          v-for="item in customers"
          :key="item.key"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
      <DateRangePicker
        v-model="query.gmtCreate"
        class="date-item"
        size="mini"
      />
      <el-select
        v-model="query.states"
        clearable
        multiple
        size="mini"
        placeholder="单据状态"
        class="filter-item"
      >
        <el-option
          v-for="item in status"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
      <el-input
        v-model="query.blurry"
        size="mini"
        clearable
        placeholder="输入名称或者描述搜索"
        style="width: 200px"
        class="filter-item"
        @keyup.enter.native="crud.toQuery"
      />
      <rrOperation />

      <div class="buttons">
        <el-button
          style="margin: 5px 0"
          v-for="(item, index) in buttonList"
          :key="index"
          :type="item.col"
          size="mini"
          :icon="item.type == 'add' ? 'el-icon-plus' : ''"
          @click="handleClick(item.type)"
          >{{ item.text }}</el-button
        >
      </div>

      <!-- 表格列组件 -->
      <columnEditor :table-column="tableColumn" />

      <el-table
        ref="table"
        v-loading="crud.loading"
        highlight-current-row
        style="width: 100%"
        :data="crud.data"
      >
        <template v-for="(item, index) in tableColumn">
          <el-table-column
            v-if="item.display"
            :key="index"
            :prop="item.field"
            :label="item.title"
            :width="item.width"
            :show-overflow-tooltip="true"
          >
          </el-table-column>
        </template>
        <el-table-column />

        <el-table-column
          label="操作"
          width="200px"
          align="center"
          fixed="right"
        >
          <template slot-scope="scope">
            <el-button
              icon="el-icon-edit"
              type="primary"
              size="small"
              @click="save(scope.row, 'SAVED')"
            >
              编辑
            </el-button>
            <el-button icon="el-icon-delete" type="danger" size="small" @click="del(scope.row)">
              作废
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!--分页组件-->
      <pagination />
    </div>
  </div>
</template>

<script>
import { EnumToArray } from "@/utils/common-function";
import DateRangePicker from "@/components/DateRangePicker";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import AddEditReview from "./AddEditReview";

import FormulasEditor from "@/views/base/machine/module/formulasEditor";
import columnEditor from "@/components/ColumnEditor";
import CRUD, { presenter, header, form, crud } from "@crud/crud";
import rrOperation from "@crud/RR.operation";
import crudOperation from "@crud/CRUD.operation";
import pagination from "@crud/Pagination";
import * as circulatePpaper from "@/api/warehouse/circulatePpaper";
import { getCustomer } from "@/api/base/material";
import { queryWorkState } from "@/api/production/work";
export default {
  name: "BorrowingPaper",
  components: {
    DateRangePicker,
    pagination,
    rrOperation,
    crudOperation,
    FormulasEditor,
    columnEditor,
  },
  data() {
    return {
      status: [],
      // 自定义按钮
      buttonList: [
        {
          col: "primary",
          type: "add",
          text: "新增",
        },
      ],
      tableColumn: [],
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
            text: "查看",
            status: ["SAVED", "REVIEWED", "DELETED", "OVER"],
          },
          {
            type: "danger",
            icon: "el-icon-delete",
            handleType: "invalid",
            text: "作废",
            status: ["SAVED"],
          },
        ],
      },
      customers: [],
    };
  },
  cruds() {
    return CRUD({
      title: "借纸",
      url: "/erp/circulatePaper/queryBorrowPaper",
    });
  },
  mixins: [presenter(), header(), crud()],
  mounted() {
    this.getTableConfig();
    this.queryStates();
  },
  methods: {
    // 状态数据
    queryStates() {
      queryWorkState().then((res) => {
        if (res.success) {
          this.status = EnumToArray(res.data).filter(
            (item) =>
              item.value == "SAVED" ||
              item.value == "DELETED" ||
              item.value == "REVIEWED"
          );
        }
      });
    },
    handleClick(type) {
      if (type === "add") {
        let query = {id: null};
        if(this.$store.state.tagsView.visitedViews.find(item => item.name == 'BorrowingPaperReceipt')){
          this.$message.warning('单据已经打开!')
        }else{
          this.$router.push({name:'BorrowingPaperReceipt', query})
        }
        // this.layerId = this.$layer.iframe({
        //   content: {
        //     content: AddEditReview,
        //     parent: this,
        //     data: {
        //       layerId: this.layerId,
        //     },
        //   },
        //   area: defaultWindowSize(),
        //   title: "新增借纸单",
        //   shade: true,
        //   shadeClose: false,
        //   offset: iframeLocation(),
        //   maxmin: false,
        //   resize: true,
        //   end: () => {},
        // });
      }
    },
    save(row) {
      let query = {id: row.id};
      if(this.$store.state.tagsView.visitedViews.find(item => item.name == 'BorrowingPaperReceipt')){
        this.$message.warning('单据已经打开!')
      }else{
        this.$router.push({name:'BorrowingPaperReceipt', query})
      }
      // this.layerId = this.$layer.iframe({
      //   content: {
      //     content: AddEditReview,
      //     parent: this,
      //     data: {
      //       layerId: this.layerId,
      //       id: row.id,
      //     },
      //   },
      //   area: defaultWindowSize(),
      //   title: "查看借纸单",
      //   shade: true,
      //   shadeClose: false,
      //   offset: iframeLocation(),
      //   maxmin: false,
      //   resize: true,
      //   end: () => {},
      // });
    },

    del(row) {
      this.$confirm("是否删除", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(async () => {
        const res = await circulatePpaper.invalid(row.id);
        if (res.success) {
          this.crud.toQuery();
        }
      });
    },
    async cusTypeChange(e) {
      const res = await getCustomer();
      this.customers = res.data.content;
    },

    async getTableConfig() {
      const res = await circulatePpaper.getBorrowTable();
      this.tableColumn = res.data.content;
    },
  },
};
</script>

<style lang="scss" scoped></style>
