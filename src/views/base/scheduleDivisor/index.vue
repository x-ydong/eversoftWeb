<template>
  <div class="app-container">
    <div class="product-type">
      <el-select
        v-model="workGroupEnum"
        placeholder="请选择"
        @change="getProcessType"
      >
        <el-option
          v-for="item in workGroupOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        >
        </el-option>
      </el-select>
      <el-select v-model="processType" placeholder="请选择">
        <el-option
          v-for="item in processTypeOptions"
          :key="item.id"
          :label="item.label"
          :value="item.id"
        >
        </el-option>
      </el-select>
    </div>

    <div>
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
        <el-button type="warning" size="mini" :disabled="!processType" @click="saveColumnConfig"
          >保存</el-button
        >
        <el-button type="warning" size="mini" :disabled="!processType || upperData.layoutDetailsDtos.length > 0" @click="addLayout">加载全部因子</el-button>
      </el-row>
      <el-table
        :data="upperData.layoutDetailsDtos"
        border
        stripe
        size="mini"
        highlight-current-row
        @current-change="handleBodyCurrentChange"
      >
        <el-table-column prop="sort" label="序号" width="100"></el-table-column>
        <el-table-column
          prop="fieldName"
          label="字段名称"
          width="180"
        ></el-table-column>
        <el-table-column prop="label" label="显示名称" width="180">
          <template v-slot="scope">
            <el-input
              v-model="scope.row.label"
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
        <el-table-column prop="visible" label="是否显示" width="180">
          <template v-slot="scope">
            <el-checkbox
              v-model="scope.row.visible"
              :disabled="scope.row.disabled"
            ></el-checkbox>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>
import request from "@/utils/request";
import { findConfig } from "@/utils/configuration.js";
import Item from "../../../layout/components/Sidebar/Item.vue";

export default {
  name: "scheduleDivisor",
  components: {},
  data() {
    return {
      upperData: { layoutDetailsDtos: [] },
      columnDatacurrentRow: null,
      workGroupEnum: "PREPRESS",
      layoutId: '1201',
      processType: "",
      workGroupOptions: [
        {
          label: "印前",
          value: "PREPRESS",
          id: "1201",
        },
        {
          label: "切纸",
          value: "CUTTING",
          id: "1202",
        },
        {
          label: "瓦楞",
          value: "CORRUGATED",
          id: "1203",
        },
        {
          label: "印刷",
          value: "PRINT",
          id: "1204",
        },
        {
          label: "印后",
          value: "POSTPRINT",
          id: "1205",
        },
        {
          label: "成型",
          value: "FORMING",
          id: "1206",
        },
      ],
      processTypeOptions: [],
    };
  },
  created() {
    this.getProcessType();
    this.upperData = findConfig("313");
  },
  methods: {
    getProcessType() {
      this.layoutId = this.workGroupOptions.find(item=>item.value == this.workGroupEnum).id
      request({
        url: `/base/process-type/workGroup?workGroupEnum=${this.workGroupEnum}`,
        method: "get",
      }).then((res) => {
        if (res.success) {
          this.processTypeOptions = res.data.content;
          this.processType = "";
          if (this.processTypeOptions.length > 0) {
            this.processType = this.processTypeOptions[0].id;
          }
          this.getColunm();
        }
      });
    },
    //根据工序获取布局信息
    getColunm() {
      if (!this.processType) {
        this.upperData = { layoutDetailsDtos: [] };
        return;
      }
      request({
        url: `/acl/layout/get/source?sourceId=${this.processType}&id=${this.layoutId}`,
        method: "get",
      }).then((res) => {
        if (res.success) {
          this.upperData = res.data.content;
        }
      });
    },
    //根据workGroup的布局id查询初始布局内容
    addLayout(){
      request({
        url: `/acl/layout/get/base?id=${this.layoutId}`,
        method: "get",
      }).then((res) => {
        if (res.success) {
          res.data.content.layoutDetailsDtos.forEach(item=>{
            item.sourceId = this.processType
          })
          this.upperData = res.data.content;
        }
      });
    },
    saveColumnConfig() {
      request({
        url: "/acl/layout/update/source",
        method: "post",
        data: this.upperData,
      }).then((res) => {
        if (res.success) {
          this.$message.success("保存成功！");
        }
      });
    },

    handleBodyCurrentChange(val) {
      this.columnDatacurrentRow = val;
    },
    handleBodyCurrentChange2(val) {
      this.columnDatacurrentRow = val;
    },
    moveTop() {
      if (this.columnDatacurrentRow === null) return false;
      toFirst(this.upperData.layoutDetailsDtos, this.columnDatacurrentRow);
      this.reSort();
    },
    moveUp() {
      if (this.columnDatacurrentRow === null) return false;
      upGo(this.upperData.layoutDetailsDtos, this.columnDatacurrentRow);
      this.reSort();
    },
    moveDown() {
      if (this.columnDatacurrentRow === null) return false;
      downGo(this.upperData.layoutDetailsDtos, this.columnDatacurrentRow);
      this.reSort();
    },
    moveBottom() {
      if (this.columnDatacurrentRow === null) return false;
      toBottom(this.upperData.layoutDetailsDtos, this.columnDatacurrentRow);
      this.reSort();
    },
    reSort() {
      for (let i = 0; i < this.upperData.layoutDetailsDtos.length; i++) {
        this.upperData.layoutDetailsDtos[i].sort = i + 1;
      }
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
<style lang="scss" scoped>
.sort-row,
.product-type {
  margin-bottom: 15px;
}
</style>
