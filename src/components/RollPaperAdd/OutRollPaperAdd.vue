<template>
  <div style="width: 100%; padding: 10px 20px">
    <el-form :inline="true" :model="form" class="demo-form-inline">
      <el-row>
        <el-form-item label="纸张名称">
          <el-input
            v-model="form.materialName"
            size="small"
            :disabled="false"
          ></el-input>
        </el-form-item>
        <el-form-item label="库位名称">
          <el-input
            v-model="form.locationName"
            size="small"
            style="width:135px"
            :disabled="false"
          ></el-input>
        </el-form-item>
        <el-form-item label="批号">
          <el-input
            v-model="form.batchNo"
            size="small"
            style="width:135px"
            :disabled="false"
          ></el-input>
        </el-form-item>
      </el-row>
    </el-form>

    <div>
      <el-table
        :data="tableData.content"
        style="width: 100%;margin-bottom:10px"
        border
        @select="rowSelect"
        @select-all="selectAll"
        ref="tableRef"
        height="300"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="weight" label="重量" width="180">
        </el-table-column>
        <el-table-column prop="code" label="码号" width="180">
        </el-table-column>
        <el-table-column prop="quality" label="状态" width="180">
        </el-table-column>
        <el-table-column prop="core" label="纸芯"> </el-table-column>
      </el-table>
    </div>

    <span>已选列表</span>
    <el-table :data="selectedList" style="width: 100%" border height="300">
      <el-table-column prop="weight" label="重量" width="180">
      </el-table-column>
      <el-table-column prop="code" label="码号" width="180"> </el-table-column>
      <el-table-column prop="quality" label="状态" width="180">
      </el-table-column>
      <el-table-column prop="core" label="纸芯"> </el-table-column>
      <el-table-column label="操作" width="100">
        <template slot-scope="scope">
          <el-button
            type="text"
            size="small"
            @click="delRow(scope.row, scope.$index)"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <div class="buttons">
      <template>
        <template v-for="(item, index) in buttonList">
          <el-button
            :key="index"
            style="margin-top: 5px"
            :type="item.col"
            size="mini"
            @click="buttonClick(item.type)"
          >
            {{ item.text }}
          </el-button>
        </template>
      </template>
    </div>
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm";
import { getRoll } from "@/api/warehouse/volume";
import bus from "@/utils/bus";
import { getSelectData } from "@/utils/configuration.js";
export default {
  props: {
    postData: {
      type: Object
    },
    layerid: {
      type: String,
      default: ""
    },
    warehouseId: {
      type: String || Number,
      default: ""
    }
  },
  components: {
    AdvancedForm
  },
  watch: {
    postData: {
      handler(newValue) {
        this.selectedList =
          JSON.parse(JSON.stringify(newValue.volumeDtoList)) || [];
      },
      deep: true
    }
  },
  data() {
    return {
      internalForm: {
        startNumber: "",
        copyRow: "",
        weightRow: ""
      },
      selectedList: [],
      tableInputField: {},
      accessories: "",
      configurationUpper: [],
      tableData: { content: [] },
      volumeDtoDelList: [],
      volumeDtoList: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 100,
        visible: true,
        buttonData: [
          {
            type: "text",
            icon: "el-icon-delete",
            handleType: "delete",
            text: "删除"
          }
        ]
      },
      buttonList: [
        {
          col: "primary",
          type: "save",
          text: "确定",
          status: ["SAVED"]
        },
        {
          col: "primary",
          type: "cancel",
          text: "取消",
          status: ["SAVED"]
        }
      ],
      form: {}
    };
  },
  mounted() {
    this.initFormTableData();
  },
  methods: {
    rowSelect(val, row) {
      if (this.selectedList.find(item => item.id === row.id)) {
        this.selectedList = this.selectedList.filter(
          item => item.id !== row.id
        );
      } else {
        this.selectedList.push(row);
      }
      console.log(val, row, "rowSelect");
    },
    selectAll(val) {
      if (val.length > 0) {
        val.forEach(item => {
          if (this.selectedList.find(it => it.id === item.id)) {
            this.selectedList = this.selectedList.filter(
              it => it.id !== item.id
            );
          } else {
            this.selectedList.push(item);
          }
        });
      } else {
        this.tableData.content.forEach(item => {
          if (this.selectedList.find(it => it.id === item.id)) {
            this.selectedList = this.selectedList.filter(
              it => it.id !== item.id
            );
          }
        });
      }
    },
    buttonClick(type) {
      switch (type) {
        case "save":
          this.$parent.receiveRoll({
            volumeDtoDelList: this.volumeDtoDelList,
            volumeDtoList: this.selectedList,
            row: this.postData
          });
          this.$layer.close(this.layerid);
          break;
        case "cancel":
          // 关闭操作
          this.$layer.close(this.layerid);
          bus.$emit("refreshTableData");
          break;
      }
    },
    delRow(val, index) {
      console.log(val, index, "val, val2, index");
      if (val.id) {
        this.volumeDtoDelList.push(val.id);
      }
      this.selectedList.splice(index, 1);

      this.$nextTick(() => {
        this.tableData.content.forEach(item => {
          if (this.selectedList.find(it => it.id === item.id)) {
            this.$refs.tableRef.toggleRowSelection(item, true);
          }
        });
      });
    },
    selectedWorkOrder(rows, row) {
      console.log(rows, row, "rows, row");
      if (this.selectedList.find(item => item.id === row.id)) {
        this.selectedList = this.selectedList.filter(
          item => item.id !== row.id
        );
      } else {
        this.selectedList.push(row);
      }
    },

    // nextwork
    async initFormTableData() {
      this.form = { ...this.postData };
      const res = await getRoll({
        materialId: this.postData.materialId,
        warehouseId: this.warehouseId,
        batchNo: this.postData.batchNo,
        locationId: this.postData.locationId
      });
      if (res.success) {
        this.tableData.content = res.data.content;
      }
      this.selectedList =
        JSON.parse(JSON.stringify(this.postData.volumeDtoList)) || [];
      this.$nextTick(() => {
        this.tableData.content.forEach(item => {
          if (this.selectedList.find(it => it.id === item.id)) {
            this.$refs.tableRef.toggleRowSelection(item, true);
          }
        });
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.footer {
  display: flex;
  justify-content: flex-end;
  font-size: 12px;
  // position: absolute;
  // bottom: 0;
  // left: 0;
  border-top: 1px solid #ccc;
  width: 100%;
  padding: 10px;
  // z-index: -1;
}
</style>
