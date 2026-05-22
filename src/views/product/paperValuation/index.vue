<template>
  <div class="app-container">
    <div>
      <el-form :inline="true" :model="form" class="demo-form-inline">

        <el-form-item>
          <el-select v-model="form.customerId" placeholder="客户选择" clearable>
            <el-option
              v-for="item in customers"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item>
          <!-- <el-date-picker  v-model="form.gmtCreate" type="date" placeholder="选择日期"   value-format="yyyy-MM-dd">
          </el-date-picker> -->
          <el-date-picker
            v-model="form.gmtCreate"
            value-format="yyyy-MM-dd HH:mm:ss"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-select
            v-model="form.states"
            placeholder="请选择"
            clearable
            @clear="search"
          >
            <el-option
              v-for="item in options"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-input
            placeholder="模糊搜索"
            v-model="form.blurry"
            clearable
            @clear="search"
          ></el-input>
        </el-form-item>

        <el-form-item>
          <el-button size="small" type="primary" @click="search"
            >搜索</el-button
          >
        </el-form-item>
      </el-form>
    </div>
    <!--表格渲染-->
    <el-table
      ref="table"
      row-key="id"
      style="width: 100%"
      :data="tableData"
      :default-sort="{ prop: 'writeTime', order: 'descending' }"
    >
      <el-table-column type="index" label="序号" />
      <template v-for="(item, index) in tableColumn">
        <el-table-column
          v-if="item.display"
          :key="index"
          :prop="item.field"
          :label="item.title"
          :width="item.width"
          :show-overflow-tooltip="true"
          align="center"
        >
          <template slot-scope="scope">
            <span>{{ scope.row[scope.column.property] }}</span>
          </template>
        </el-table-column>
      </template>
      <el-table-column />
      <!--   编辑与删除   -->
      <el-table-column label="状态" width="150px" align="center" fixed="right">
        <template slot-scope="scope">
          <span>{{ scope.row.state === "SAVED" ? "保存" : "审核" }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150px" align="center" fixed="right">
        <template slot-scope="scope">
          <el-button type="primary" icon="el-icon-edit" size="small" @click="edit(scope.row)">编辑</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div style="text-align: center">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :page-sizes="[10, 50, 100]"
        layout="total, sizes, prev, pager, next"
        :total="total"
      >
      </el-pagination>
    </div>

    <paperValuationDialog ref="paperValuationDialog" />
  </div>
</template>

<script>
import {
  getTableColumn,
  getWorkPrice,
  workPriceState,
} from "@/api/paperWork/workPrice";
import { customerName } from "@/api/paperWork/rollCut";
import AdvancedForm from "@/components/AdvancedForm";
import paperValuationDialog from "./module/form";
export default {
  name: "paperValuation",
  components: {
    AdvancedForm,
    paperValuationDialog,
  },
  data() {
    return {
      form: {
        blurry: "",
        gmtCreate: "", //日期
        states: "",
        customerId: "",
      },
      total: "",
      options: [],
      configuration: [],
      tableData: [],
      tableConfiguration: [],
      page: {
        current: 1,
        size: 10,
      },
      tableColumn: [],
      customers: [], // 所有客户
    };
  },
  created() {
    this.getTableColumn();
    this.getWorkPrice();
    this.workPriceState();
    this.customerName();
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    // bus.$off("refresh");
  },
  methods: {
    handleClick(key) {
      switch (key) {
        case "add":
          // 弹窗
          this.$refs.paperValuationDialog.openDialog();
          break;
        default:
          break;
      }
    },
    // 编辑
    edit(row) {
      const detail = {
        createPeopleId: row.id,
      };
      console.log(row, "编辑");
      this.$refs.paperValuationDialog.openDialog(row, "edit");
    },
    // 搜索
    search() {
      this.page.current = 1;
      let params = Object.assign({}, this.page, this.form);
      this.getWorkPrice(params);
    },
    handleCurrentChange(current) {
      this.page.current = current;
      let params = Object.assign({}, this.page, this.form);
      this.getWorkPrice(params);
    },
    handleSizeChange(size) {
      this.page.size = size;
      let params = Object.assign({}, this.page, this.form);
      this.getWorkPrice(params);
    },
    // 获取表格数据
    async getWorkPrice(params = {}) {
      const { data } = await getWorkPrice(params);
      this.tableData = data.content;
      this.total = data.totalElements;
    },
    // 获取表格配置
    async getTableColumn() {
      const {
        data: { content },
      } = await getTableColumn();
      this.tableColumn = content;
      console.log("contentcontent", data);
    },
    // 状态下拉框
    async workPriceState() {
      const { data } = await workPriceState();
      for (let key in data) {
        let obj = {
          value: key,
          label: data[key],
        };
        this.options.push(obj);
      }
    },
    // 所有客户
    async customerName() {
      const res = await customerName();
      this.customers = res.data.content;
    },
  },
};
</script>
