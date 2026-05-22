<template>
  <!-- 出版周期 -->
  <el-dialog
    custom-class="extractBOM-dialog"
    title="提取BOM"
    :visible.sync="show"
    width="50%"
  >
    <div class="extractBOM">
      <div class="filter-header">
        <div class="week-select filter-item">
          <div class="label filter-item">
            出版周期：
          </div>
          <el-select
            v-model="crud.query.date"
            placeholder="请选择"
            @change="crud.toQuery"
          >
            <el-option
              v-for="item in weeks"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </div>
        <rrOperation />
      </div>
      <!-- 表格列控制组件 -->
      <columnEditor :table-column="tableColumn" style="margin-left:90px" />
      <el-table
        ref="table"
        class="extractBOM-table"
        :data="crud.data"
        @selection-change="tableSelectedChange"
      >
        <el-table-column type="selection" />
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
        <!-- 弥补列数的空列 -->
        <el-table-column />
      </el-table>
      <div class="btn-group">
        <el-button plain @click="submit">生成工单</el-button>
        <el-button plain @click="show = false">关闭</el-button>
      </div>
    </div>
  </el-dialog>
</template>

<script>
import CRUD, { presenter, crud } from "@crud/crud";
import rrOperation from "@crud/RR.operation";
import { bomExtractColumn, bomToWork } from "@/api/production/bom";
import columnEditor from "@/components/ColumnEditor";

export default {
  name: "ExtractBOM",
  components: {
    rrOperation,
    columnEditor
  },
  props: {
    showExtractBOM: {
      type: Boolean,
      required: true
    }
  },
  cruds() {
    return CRUD({
      title: "提取BOM",
      url: "/mes/bom/Bom",
      sort: ["id,desc"]
    });
  },
  mixins: [presenter(), crud()],
  data() {
    return {
      tableColumn: [],
      weeks: [
        {
          label: "周一",
          value: "1"
        },
        {
          label: "周二",
          value: "2"
        },
        {
          label: "周三",
          value: "3"
        },
        {
          label: "周四",
          value: "4"
        },
        {
          label: "周五",
          value: "5"
        },
        {
          label: "周六",
          value: "6"
        },
        {
          label: "周日",
          value: "7"
        },
        { 
          label: "不定期",
          value: "0"
        }
      ],
      tableSelected: []
    };
  },
  computed: {
    show: {
      get() {
        return this.showExtractBOM;
      },
      set(val) {
        this.$emit("update:showExtractBOM", val);
      }
    }
  },
  mounted() {
    this.bomExtractColumn();
  },
  methods: {
    [CRUD.HOOK.beforeRefresh]() {
      if (!this.crud.query.date)
        this.$set(this.crud.query, "date", new Date().getDay() + "");
    },
    // 列表配置
    async bomExtractColumn() {
      const res = await bomExtractColumn();
      if (res.success) this.tableColumn = res.data.content;
    },
    tableSelectedChange(val) {
      this.tableSelected = val;
    },
    async submit() {
      if (this.tableSelected.length === 0) {
        return this.$message.error("请选择数据");
      }
      const res = await bomToWork(this.tableSelected);
      if (res.success) {
        this.$message.success("操作成功");
        this.show = false;
        this.$emit("receive");
      }
    }
  }
};
</script>

<style lang="scss" scoped>
::v-deep .el-dialog__header {
  border-bottom: 2px solid rgb(212, 209, 209);
  background-color: #fafafa;
}
::v-deep .el-dialog__body {
  padding-top: 15px;
}

.extractBOM {
  .filter-header {
    display: flex;
    align-items: center;
    padding-bottom: 15px;
    .week-select {
      display: flex;
      align-items: center;
      margin-right: 15px;
      .label {
        font-size: 15px;
      }
    }
  }
  .btn-group {
    padding-top: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    .el-button:first-child {
      margin-right: 15px;
    }
  }
}
</style>
