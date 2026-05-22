<template>
  <div class="app-container">
    <el-input
      placeholder="请输入内容"
      @input="searchFilter"
      v-model="value"
      ref="search"
      @keyup.enter.native="selectFirst"
    ></el-input>
    <el-table :data="tableData" style="width: 100%">
      <el-table-column
        prop="label"
        label="库位名称"
        width="180"
      ></el-table-column>
      <el-table-column label="操作" width="130px" align="center" fixed="right">
        <template slot-scope="scope">
          <el-button @click="loactionDialog(scope.row)">选择</el-button>
          <!-- <udOperation
            :data="scope.row"
            :show-del="false"
            
            :permission="permission"
          /> -->
        </template>
      </el-table-column>
    </el-table>
    <!--表格渲染-->
    <el-table v-if="false" ref="table" :data="tableData" style="width: 100%"
      ><template v-for="(item, index) in tableColumn">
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
          <template slot-scope="scope">
            <el-image
              v-if="item.field === 'imgPath'"
              style="width: 100%; height: 100%"
              :src="scope.row.imgPath"
              :preview-src-list="scope.row.imgList"
            />
            <span v-else>{{ scope.row[scope.column.property] }}</span>
          </template>
        </el-table-column>
      </template>
      <!-- 弥补列数的空列 -->
      <el-table-column />
      <!--   编辑与删除   -->
      <el-table-column
        v-permission="['admin', 'die:edit', 'die:del']"
        label="操作"
        width="130px"
        align="center"
        fixed="right"
      >
        <template slot-scope="scope">
          <el-button @click="loactionDialog(scope.row)">选择</el-button>
          <!-- <udOperation
            :data="scope.row"
            :show-del="false"
            
            :permission="permission"
          /> -->
        </template>
      </el-table-column>
    </el-table>
    <!--分页组件-->
  </div>
</template>

<script>
import {
  sumMaterialCombo,
  queryLocationListByWarehouseId,
} from "@/api/warehouse/checkVoucher";
import crudLocation from "@/api/base/location";
import bus from "@/utils/bus";
export default {
  name: "Archive",
  props: {
    // 本弹窗的id
    layerid: {
      type: String,
      default: ""
    },
    materialId: {
      type: String,
      default: ""
    },
    warehouseId: {
      type: String,
      default: ""
    },
    batchNo: {
      type: String,
      default: ""
    },
    warehouseOutOrIn: {
      type: String,
      default: "out"
    }
  },
  components: {},
  data() {
    return {
      tableColumn: [],
      tableData: [],
      copytableData: [],
      value: ""
    };
  },
  created() {
    this.getTableColumn();
    this.getTableDate();
  },
  mounted() {
    this.$nextTick(function() {
      this.$refs["search"].focus();
    });
  },
  methods: {
    searchFilter(val) {
      if (!val) {
        this.tableData = this.copytableData;
      }
      this.tableData = this.copytableData.filter(
        item => item.label.indexOf(val) > -1
      );
    },
    selectFirst() {
      if (this.tableData.length < 1) {
        this.$message.warning("无数据选择");
        return;
      }
      bus.$emit("loactionDialog", this.tableData[0]);
      this.$layer.close(this.layerid);
    },
    loactionDialog(row) {
      bus.$emit("loactionDialog", row);
      this.$layer.close(this.layerid);
    },
    async getTableDate() {
      let res = {}
      if (this.warehouseOutOrIn == "out") {
        res = await sumMaterialCombo({
          materialId: this.materialId,
          warehouseId: this.warehouseId,
          batchNo: this.batchNo
        });
      }
      if (this.warehouseOutOrIn == "in") {
        res = await queryLocationListByWarehouseId();
      }
      this.tableData = res.data.content;
      this.copytableData = res.data.content;
    },
    // 获取表格列配置数据
    getTableColumn() {
      crudLocation.tableColumn().then(res => {
        if (res.success) {
          this.tableColumn = res.data.content;
        }
      });
    }
  }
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
