<template>
  <div style="margin: 25px;font-size:16px;" v-loading="loading">
    <el-tabs v-model="activeName" type="border-card">
      <el-tab-pane :label="item.name" :name="'' + index" v-for="(item, index) in formData" :key="index">
        <!-- form -->
        <div v-if="item.layoutDetailsDtos[0].layoutType == 'form'">
          <el-row class="sort-row">
            <el-button-group>
              <el-button type="primary" icon="el-icon-top" size="mini" @click="moveTop">顶部</el-button>
              <el-button type="primary" icon="el-icon-arrow-up" size="mini" @click="moveUp">上移</el-button>
              <el-button type="primary" icon="el-icon-arrow-down" size="mini" @click="moveDown">下移</el-button>
              <el-button type="primary" icon="el-icon-bottom" size="mini" @click="moveBottom">底部</el-button>
            </el-button-group>
            <el-button type="success" size="mini" v-on:click="saveColumnConfig">保存</el-button>
          </el-row>
          <el-table :data="item.layoutDetailsDtos" border stripe size="small" highlight-current-row
            @current-change="handleBodyCurrentChange">
            <el-table-column prop="sort" label="序号" width="100"></el-table-column>
            <el-table-column prop="fieldName" label="字段名称" width="180"></el-table-column>
            <el-table-column prop="label" label="显示名称" width="180">
              <template v-slot="scope">
                <el-input v-model="scope.row.label" placeholder="请输入内容"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="width" label="显示宽度" width="180">
              <template v-slot="scope">
                <el-input v-model="scope.row.width" placeholder="请输入内容"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="visible" label="是否显示" width="100">
              <template v-slot="scope">
                <el-checkbox v-model="scope.row.visible"></el-checkbox>
              </template>
            </el-table-column>
            <el-table-column prop="width" label="是否必填" width="100" v-if="funType !== 'search'">
              <template v-slot="scope">
                <el-checkbox v-model="scope.row.required"></el-checkbox>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- table -->
        <div v-else>
          <el-row class="sort-row">
            <el-button-group>
              <el-button type="primary" icon="el-icon-top" size="mini" @click="moveTop">顶部</el-button>
              <el-button type="primary" icon="el-icon-arrow-up" size="mini" @click="moveUp">上移</el-button>
              <el-button type="primary" icon="el-icon-arrow-down" size="mini" @click="moveDown">下移</el-button>
              <el-button type="primary" icon="el-icon-bottom" size="mini" @click="moveBottom">底部</el-button>
            </el-button-group>
            <el-button type="success" size="mini" v-on:click="saveColumnConfig">保存</el-button>
          </el-row>
          <el-table :data="item.layoutDetailsDtos" border stripe highlight-current-row size="small"
            @current-change="handleBodyCurrentChange">
            <el-table-column prop="sort" label="序号" width="100"></el-table-column>
            <el-table-column prop="fieldName" label="字段名称" width="180"></el-table-column>
            <el-table-column prop="label" label="显示名称" width="180">
              <template v-slot="scope">
                <el-input v-model="scope.row.label" placeholder="请输入内容"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="width" label="显示宽度" width="180">
              <template v-slot="scope">
                <el-input v-model="scope.row.width" placeholder="请输入内容"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="visible" label="是否显示" width="100">
              <template v-slot="scope">
                <el-checkbox v-model="scope.row.visible" :disabled="Boolean(scope.row.authConfig)"></el-checkbox>
              </template>
            </el-table-column>
            <el-table-column prop="width" label="是否必填" width="100" v-if="funType !== 'search'">
              <template v-slot="scope">
                <el-checkbox v-model="scope.row.required"></el-checkbox>
              </template>
            </el-table-column>
            <el-table-column prop="visible" label="是否排序" width="100">
              <template v-slot="scope">
                <el-checkbox v-model="scope.row.sortable"></el-checkbox>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>
      <!-- <el-tab-pane label="表头配置" name="head" v-if="headname"></el-tab-pane>
      <el-tab-pane label="明细配置" name="body" v-if="bodyname"></el-tab-pane>-->
    </el-tabs>
    <!-- <el-row type="flex" justify="left" style="margin-top: 25px;padding-bottom:25px;">
      <el-button type="primary" v-on:click="saveColumnConfig">保存</el-button>
      <el-button v-on:click="quxiao">取消</el-button>
    </el-row> -->
  </div>
</template>

<script>
import request from "@/utils/request";
import bus from "@/utils/bus";
import { updateDoc } from '@/api/login'
export default {
  data() {
    return {
      activeName: 0,
      columnDatacurrentRow: null,
      loading: false
    };
  },
  props: {
    layerid: {
      //自动注入的layerid
      type: String,
      default: ""
    },
    formData: {
      type: Array,
      default: () => []
    },
    // 根据是否是search 判断是否是列表页面  列表页面隐藏必填
    funType:{
      type: String,
      default: null
    }
  },
  created() {
    // console.log(this.formData[this.activeName].layoutDetailsDtos);
    for (let i = 0; i < this.formData.length; i++) {
      this.formData[i].layoutDetailsDtos.forEach(item => {
        if (JSON.stringify(item.validateRules).indexOf('required') > 0) {
          item.required = true
        } else {
          item.required = false
        }
      });
    }
  },
  mounted() {
    // console.log();
    document.getElementById(this.layerid + '_mask').style.zIndex = 9999;
    document.getElementById(this.layerid).style.zIndex = 10000;
  },
  methods: {
    handleBodyCurrentChange(val) {
      this.columnDatacurrentRow = val;
    },
    handleBodyCurrentChange2(val) {
      this.columnDatacurrentRow = val;
    },
    moveTop() {
      if (this.columnDatacurrentRow === null) return false;
      toFirst(
        this.formData[this.activeName].layoutDetailsDtos,
        this.columnDatacurrentRow
      );
      this.reSort();
    },
    moveUp() {
      if (this.columnDatacurrentRow === null) return false;
      upGo(
        this.formData[this.activeName].layoutDetailsDtos,
        this.columnDatacurrentRow
      );
      this.reSort();
    },
    moveDown() {
      if (this.columnDatacurrentRow === null) return false;
      downGo(
        this.formData[this.activeName].layoutDetailsDtos,
        this.columnDatacurrentRow
      );
      this.reSort();
    },
    moveBottom() {
      if (this.columnDatacurrentRow === null) return false;
      toBottom(
        this.formData[this.activeName].layoutDetailsDtos,
        this.columnDatacurrentRow
      );
      this.reSort();
    },
    reSort() {
      for (
        let i = 0;
        i < this.formData[this.activeName].layoutDetailsDtos.length;
        i++
      ) {
        this.formData[this.activeName].layoutDetailsDtos[i].sort = i + 1;
      }
    },
    /**
     * 保存操作
     */
    saveColumnConfig() {
      const docId = this.$store.getters.docId
      this.formData[this.activeName].layoutDetailsDtos.forEach(res => {
        if (res.required === true) {
          if (res.inputType === 'select' || res.inputType === 'date' || res.inputType === 'datetime' || res.inputType === 'dialog') {
            res.validateRules = [{ "required": true, "message": "必填项", "trigger": "change" }]
          }
          if (res.inputType === 'input' || res.inputType === 'textarea') {
            res.validateRules = [{ "required": true, "message": "必填项", "trigger": "blur" }]
          }
          if (res.inputType === 'number') {
            res.validateRules = [{ "type": "string", "required": true, "message": "必填项", "trigger": "blur" }, { "pattern": "^\d+(\.\d+)?$", "message": "数值格式不正确" }]
          }
        }
        if (res.required === false) {
          res.validateRules = []
          if (res.inputType === 'number') {
            res.validateRules = [{ "pattern": "^\d+(\.\d+)?$", "message": "数值格式不正确" }]
          }
        }
        if (docId.docId && (docId.layoutDown == this.formData[this.activeName].id || docId.layoutMiddle == this.formData[this.activeName].id) && !docId.isAdd) {
          res.docId = docId.docId
        }else{
           res.docId = null
        }
      });
      if (docId.docId && (docId.layoutDown == this.formData[this.activeName].id || docId.layoutMiddle == this.formData[this.activeName].id) && !docId.isAdd) {
        this.formData[this.activeName].layoutDetailsDtos.forEach(item => {
          if (item.dataSource instanceof Array) {
            item.dataSource = null
          }
        })
        updateDoc(this.formData[this.activeName]).then(res => {
          console.log(res)
          bus.$emit("docIdRefresh");
          this.$layer.close(this.layerid);
        })
      } else {
        this.loading = true
        request({
          url: "erp/layout-user/separateUpdate",
          method: "post",
          data: JSON.stringify(this.formData[this.activeName])
        }).then(res => {
          if (res.success) {
            sessionStorage.removeItem("LAYOUT_DATA");
            //更新vuex layout数据，传递 true 强制从后端获取最新数据
            this.$store.dispatch("GetLayoutData", true).then(res => {
              this.loading = false;
              bus.$emit("refresh");
              this.$emit("refresh");
              this.$layer.close(this.layerid);
            }).catch(()=>{
              this.loading = false;
            })
          }
        }).catch(err => {
          this.$message.error("发生未知错误或服务器未连接，请稍后重试");
          this.loading = false;
          this.$layer.close(this.layerid);
        })
      }

    },
    quxiao() {
      this.$layer.close(this.layerid);
    }
  }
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
