<template>
  <div style="margin:25px">
    <el-tabs
      v-model="activeName"
      type="border-card"
    >
      <el-tab-pane
        label="表头配置"
        name="head"
        v-if="headname"
      >
        <el-row>
          <el-button-group>
            <el-button
              type="primary"
              icon="el-icon-top"
              size="mini"
              @click="head_moveTop"
            >顶部</el-button>
            <el-button
              type="primary"
              icon="el-icon-arrow-up"
              size="mini"
              @click="head_moveUp"
            >上移</el-button>
            <el-button
              type="primary"
              icon="el-icon-arrow-down"
              size="mini"
              @click="head_moveDown"
            >下移</el-button>
            <el-button
              type="primary"
              icon="el-icon-bottom"
              size="mini"
              @click="head_moveBottom"
            >底部</el-button>
            <el-button
              type="success"
              size="mini"
              icon="el-icon-check"
              v-on:click="saveColumnConfig"
            >保存</el-button>
          </el-button-group>
        </el-row>
        <el-table
          :data="tableHeadData"
          border
          stripe
          size="small"
          highlight-current-row
          style="margin-top:10px"
          @current-change="handleHeadCurrentChange"
        >
          <el-table-column
            prop="sort"
            label="序号"
            width="100"
          ></el-table-column>
          <el-table-column
            prop="fieldName"
            label="字段名称"
            width="180"
          ></el-table-column>
          <el-table-column
            prop="label"
            label="标签文本"
            width="180"
          >
            <template v-slot="scope">
              <el-input
                v-model="scope.row.label"
                placeholder="请输入内容"
              ></el-input>
            </template>
          </el-table-column>
          <el-table-column
            prop="width"
            label="显示宽度"
            width="180"
          >
            <template v-slot="scope">
              <el-input
                v-model="scope.row.width"
                placeholder="请输入内容"
              ></el-input>
            </template>
          </el-table-column>
          <el-table-column
            prop="visible"
            label="是否显示"
            width="180"
          >
            <template v-slot="scope">
              <el-checkbox v-model="scope.row.visible"></el-checkbox>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      <el-tab-pane
        label="明细配置"
        name="body"
        v-if="bodyname"
      >
        <el-row>
          <el-button-group>
            <el-button
              type="primary"
              icon="el-icon-top"
              size="mini"
              @click="moveTop"
            >顶部</el-button>
            <el-button
              type="primary"
              icon="el-icon-arrow-up"
              size="mini"
              @click="moveUp"
            >上移</el-button>
            <el-button
              type="primary"
              icon="el-icon-arrow-down"
              size="mini"
              @click="moveDown"
            >下移</el-button>
            <el-button
              type="primary"
              icon="el-icon-bottom"
              size="mini"
              @click="moveBottom"
            >底部</el-button>
            <el-button
              type="success"
              size="mini"
              icon="el-icon-check"
              v-on:click="saveColumnConfig"
            >保存</el-button>
          </el-button-group>
        </el-row>
        <el-table
          :data="tableBodyData"
          border
          stripe
          highlight-current-row
          size="small"
          style="margin-top:10px"
          @current-change="handleBodyCurrentChange"
        >
          <el-table-column
            prop="sort"
            label="序号"
            width="100"
          ></el-table-column>
          <el-table-column
            prop="fieldName"
            label="字段名称"
            width="180"
          ></el-table-column>
          <el-table-column
            prop="label"
            label="显示名称"
            width="180"
          >
            <template v-slot="scope">
              <el-input
                v-model="scope.row.label"
                placeholder="请输入内容"
              ></el-input>
            </template>
          </el-table-column>

          <el-table-column
            prop="width"
            label="显示宽度"
            width="180"
          >
            <template v-slot="scope">
              <el-input
                v-model="scope.row.width"
                placeholder="请输入内容"
              ></el-input>
            </template>
          </el-table-column>
        
          <el-table-column
            prop="visible"
            label="是否排序"
            width="120"
          >
            <template v-slot="scope">
              <el-checkbox v-model="scope.row.sortable"></el-checkbox>
            </template>
          </el-table-column>

          <el-table-column
            prop="visible"
            label="是否显示"
            width="120"
          >
            <template v-slot="scope">
              <el-checkbox v-model="scope.row.visible"></el-checkbox>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import axios from "axios";
export default {
  data() {
    return {
      activeName: "head",
      tableHeadData: [],
      tableBodyData: [],
      tableBodyData2: [],
      columnDatacurrentRow: null,
      columnDatacurrentRow2: null,
      factoryId: sessionStorage.getItem("factoryId"),
      // baseUrl: process.env.VUE_APP_PRINT_REPORT_API,
      baseUrl: process.env.NODE_ENV === 'development' ? process.env.VUE_APP_PRINT_REPORT_API : window.PRINT_REPORT_API,
    };
  },
  props: {
    layerid: {
      //自动注入的layerid
      type: String,
      default: "",
    },
    headname: String,
    bodyname: String,
  },
  methods: {
    handleBodyCurrentChange(val) {
      this.columnDatacurrentRow = val;
    },
    handleHeadCurrentChange(val) {
      this.columnDatacurrentRow2 = val;
    },
    moveTop() {
      if (this.columnDatacurrentRow === null) return false;
      toFirst(this.tableBodyData, this.columnDatacurrentRow);
      this.reSort();
    },
    moveUp() {
      if (this.columnDatacurrentRow === null) return false;
      upGo(this.tableBodyData, this.columnDatacurrentRow);
      this.reSort();
    },
    moveDown() {
      if (this.columnDatacurrentRow === null) return false;
      downGo(this.tableBodyData, this.columnDatacurrentRow);
      this.reSort();
    },
    moveBottom() {
      if (this.columnDatacurrentRow === null) return false;
      toBottom(this.tableBodyData, this.columnDatacurrentRow);
      this.reSort();
    },
    reSort() {
      for (let i = 0; i < this.tableBodyData.length; i++) {
        this.tableBodyData[i].sort = i + 1;
      }
    },
    //----------------表头移动--------------------
    head_moveTop() {
      if (this.columnDatacurrentRow2 === null) return false;
      toFirst(this.tableHeadData, this.columnDatacurrentRow2);
      this.head_reSort();
    },
    head_moveUp() {
      if (this.columnDatacurrentRow2 === null) return false;
      upGo(this.tableHeadData, this.columnDatacurrentRow2);
      this.head_reSort();
    },
    head_moveDown() {
      if (this.columnDatacurrentRow2 === null) return false;
      downGo(this.tableHeadData, this.columnDatacurrentRow2);
      this.head_reSort();
    },
    head_moveBottom() {
      if (this.columnDatacurrentRow2 === null) return false;
      toBottom(this.tableHeadData, this.columnDatacurrentRow2);
      this.head_reSort();
    },
    head_reSort() {
      for (let i = 0; i < this.tableHeadData.length; i++) {
        this.tableHeadData[i].sort = i + 1;
      }
    },
    //----------------
    saveColumnConfig() {
      let params = new FormData();
      params.append("head", JSON.stringify(this.tableHeadData));
      params.append("body", JSON.stringify(this.tableBodyData));
      axios
        .post(this.baseUrl + "/Reporting/SaveColumnConfig", params)
        .then((response) => {
          if (response.data.code === 0) {
            this.tableBodyData = response.data.data;
            this.$message.success("布局保存成功！");
            this.$parent.getColumnConfiguration();
            this.$layer.close(this.layerid);
          } else {
            this.$message.error(response.data.msg);
            this.$layer.close(this.layerid);
          }
        })
        .catch(() => {
          this.$message.error("发生未知错误或服务器未连接，请稍后重试");
          this.$layer.close(this.layerid);
        });
    },
    quxiao() {
      this.$layer.close(this.layerid);
    },
  },
  mounted() {
    if (this.headname) {
      this.activeName = "head";
    } else {
      this.activeName = "body";
    }
    let params = new FormData();
    params.append("id", this.headname);
    params.append("factoryId", this.factoryId);
    axios
      .post(this.baseUrl + "/Reporting/GetFormConfig", params)
      .then((response) => {
        if (response.data.code === 0) {
          this.tableHeadData = response.data.data;
        } else {
          this.$message.error(response.data.msg);
        }
      })
      .catch(() => {
        this.$message.error("发生未知错误或服务器未连接，请稍后重试");
      });

    let params2 = new FormData();
    params2.append("id", this.bodyname);
    axios
      .post(this.baseUrl + "/Reporting/GetTableConfig", params2)
      .then((response) => {
        if (response.data.code === 0) {
          this.tableBodyData = response.data.data;
        } else {
          this.$message.error(response.data.msg);
        }
      })
      .catch(() => {
        this.$message.error("发生未知错误或服务器未连接，请稍后重试");
      });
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

<style scoped>
</style>
