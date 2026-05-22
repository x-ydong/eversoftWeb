<template>
  <div style="margin: 25px">
    <el-tabs v-model="activeName" type="border-card">
      <el-tab-pane :label="formData[0].tableName">
        <el-row class="sort-row">
          <el-button-group>
            <el-button
              type="primary"
              icon="el-icon-top"
              size="mini"
              @click="moveTop"
              >顶部</el-button
            >
            <el-button
              type="primary"
              icon="el-icon-arrow-up"
              size="mini"
              @click="moveUp"
              >上移</el-button
            >
            <el-button
              type="primary"
              icon="el-icon-arrow-down"
              size="mini"
              @click="moveDown"
              >下移</el-button
            >
            <el-button
              type="primary"
              icon="el-icon-bottom"
              size="mini"
              @click="moveBottom"
              >底部</el-button
            >
          </el-button-group>
          <el-button type="success" size="mini" v-on:click="saveColumnConfig"
            >保存</el-button
          >
        </el-row>
        <el-table
          :data="formData"
          border
          stripe
          size="mini"
          highlight-current-row
          @current-change="handleBodyCurrentChange"
        >
          <el-table-column
            prop="sort"
            label="序号"
            width="100"
          ></el-table-column>
          <el-table-column
            prop="field"
            label="字段名称"
            width="200"
          ></el-table-column>
          <el-table-column prop="title" label="显示名称" width="200">
            <template v-slot="scope">
              <el-input
                v-model="scope.row.title"
                placeholder="请输入内容"
              ></el-input>
            </template>
          </el-table-column>
          <el-table-column prop="width" label="显示宽度" width="180">
            <template v-slot="scope">
              <el-input
                v-model="scope.row.width"
                placeholder="请输入内容"
              ></el-input>
            </template>
          </el-table-column>
          <el-table-column prop="display" label="是否显示" width="150">
            <template v-slot="scope">
              <el-checkbox v-model="scope.row.display"></el-checkbox>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import { updateColumn, delSaveColumn } from "@/api/data";
import { crud } from "@crud/crud";
export default {
  data() {
    return {
      activeName: 0,
      columnDatacurrentRow: null,
    };
  },
  props: {
    layerid: {
      //自动注入的layerid
      type: String,
      default: "",
    },
    formData: {
      type: Array,
      default: () => [],
    },
  },
  mixins: [crud()],
  created() {},
  mounted() {},
  methods: {
    handleBodyCurrentChange(val) {
      this.columnDatacurrentRow = val;
    },
    handleBodyCurrentChange2(val) {
      this.columnDatacurrentRow = val;
    },
    moveTop() {
      if (this.columnDatacurrentRow === null) return false;
      toFirst(this.formData, this.columnDatacurrentRow);
      this.reSort();
    },
    moveUp() {
      if (this.columnDatacurrentRow === null) return false;
      upGo(this.formData, this.columnDatacurrentRow);
      this.reSort();
    },
    moveDown() {
      if (this.columnDatacurrentRow === null) return false;
      downGo(this.formData, this.columnDatacurrentRow);
      this.reSort();
    },
    moveBottom() {
      if (this.columnDatacurrentRow === null) return false;
      toBottom(this.formData, this.columnDatacurrentRow);
      this.reSort();
    },
    reSort() {
      for (let i = 0; i < this.formData.length; i++) {
        this.formData[i].sort = i + 1;
      }
    },
    /**
     * 保存操作
     */
    saveColumnConfig() {
      updateColumn(this.formData).then((res) => {
        if (res.success) {
          this.$message.success("配置已保存");
          this.$layer.close(this.layerid);
          this.$parent.saveColumn(this.formData);
        }
      });
    },
    quxiao() {
      this.$layer.close(this.layerid);
    },
  },
};
//置顶移动
function toFirst(fieldData, val) {
  let index = fieldData.indexOf(val);
  if (index != 0) {
    fieldData.unshift(fieldData.splice(index, 1)[0]);
  }
}
//up 上移动一格
function upGo(fieldData, val) {
  let index = fieldData.indexOf(val);
  if (index === 0) return false;
  if (index != 0) {
    fieldData[index] = fieldData.splice(index - 1, 1, fieldData[index])[0];
  } else {
    fieldData.push(fieldData.shift());
  }
}
//down 下移动一格
function downGo(fieldData, val) {
  let index = fieldData.indexOf(val);
  if (index === fieldData.length - 1) return false;
  if (index != fieldData.length - 1) {
    fieldData[index] = fieldData.splice(index + 1, 1, fieldData[index])[0];
  } else {
    fieldData.unshift(fieldData.splice(index, 1)[0]);
  }
}
//移动底部
function toBottom(fieldData, val) {
  let index = fieldData.indexOf(val);
  if (index === fieldData.length - 1) return false;
  fieldData.push(fieldData.splice(index, 1)[0]);
}
</script>

<style>
.sort-row {
  margin-bottom: 15px;
}
</style>
