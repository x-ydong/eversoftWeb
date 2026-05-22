<template>
  <div class="app-container">
    <el-tabs v-model="activeName">
      <el-tab-pane :label="item.name" :name="String(index)" v-for="(item, index) in formData" :key="index">
        <!-- form -->
        <div v-if="item.layoutDetailsDtos && item.layoutDetailsDtos[0].layoutType == 'form'">
          <div class="product-type" v-if="index == 1">
            <el-select v-model="form.businessType" @change="handleSelectChange" placeholder="请选择">
              <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value">
              </el-option>
            </el-select>
          </div>
          <el-row class="sort-row">
            <el-button-group>
              <el-button type="primary" icon="el-icon-top" size="mini" @click="moveTop">顶部</el-button>
              <el-button type="primary" icon="el-icon-arrow-up" size="mini" @click="moveUp">上移</el-button>
              <el-button type="primary" icon="el-icon-arrow-down" size="mini" @click="moveDown">下移</el-button>
              <el-button type="primary" icon="el-icon-bottom" size="mini" @click="moveBottom">底部</el-button>
            </el-button-group>
            <el-button type="warning" size="mini" v-on:click="saveColumnConfig">保存</el-button>
          </el-row>
          <el-table :data="item.layoutDetailsDtos" border stripe size="mini" highlight-current-row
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
            <el-table-column prop="visible" label="是否显示" width="180">
              <template v-slot="scope">
                <el-checkbox v-model="scope.row.visible"></el-checkbox>
              </template>
            </el-table-column>
            <el-table-column prop="visible" label="是否必填" width="180">
              <template v-slot="scope">
                <el-checkbox v-model="scope.row.required"></el-checkbox>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- footer -->
    <!-- <el-row
      type="flex"
      justify="left"
      style="margin-top: 25px;padding-bottom:25px;"
    >
      <el-button type="primary" v-on:click="saveColumnConfig">保存</el-button>
    </el-row> -->
  </div>
</template>

<script>
import request from "@/utils/request";
import {
  findConfig,
  findConfigAccordingBusinessType
} from "@/utils/configuration.js";

export default {
  name: "OrderColumnEdit",
  components: {},
  data() {
    return {
      options: [],
      activeName: "0",
      columnDatacurrentRow: null,
      form: {
        businessType: ""
      },
      lowerData: {},
      upperData: {},
      formData: []
    };
  },
  created() {
    this.upperData = findConfig("313");
    this.getSelectData();
  },
  mounted() { },
  computed: {},
  methods: {
    /**
     * 初始化数据
     */
    initData() {
      this.formData = [this.upperData, this.lowerData];
      for (let i = 0; i < this.formData.length; i++) {
        this.formData[i].layoutDetailsDtos.forEach(item => {
          if (JSON.stringify(item.validateRules).indexOf('required') > 0) {
            this.$set(item, 'required', true)
          } else {
            this.$set(item, 'required', false)
          }
          if (item.fieldName == 'settleStyleId' || item.fieldName == 'invoiceStyleId' || item.fieldName == 'payStyleId'){
            this.$set(item, 'disabled', true)
          }
        });
      }
    },
    handleClick() { },
    /**
     * select下拉监听
     */
    handleSelectChange(val) {
      //下拉数据处理
      let formData = this.formatSelectData(val);
      // console.log(this.options);
      // console.log(formData);
      this.lowerData = findConfigAccordingBusinessType(formData.name);
      this.initData();
    },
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
      });
      request({
        url: "erp/layout-user/separateUpdate",
        method: "post",
        data: JSON.stringify(this.formData[this.activeName])
      })
        .then(res => {
          if (res.success) {
            sessionStorage.removeItem("LAYOUT_DATA");
            this.$message.success("保存成功！");
            //更新vuex layout数据
            this.$store.dispatch("GetLayoutData",true).then(res => {
              console.log("更新成功");
            });
          }
        })
        .catch(err => {
          this.$message.error("发生未知错误或服务器未连接，请稍后重试");
        });
    },
    /**
     * 获取下拉数据
     */
    getSelectData() {
      request({
        url: "acl/combo/productType",
        method: "get"
      })
        .then(res => {
          if (res.success) {
            this.options = res.data.content ? res.data.content : [];
            if (this.options.length == 0) {
              this.$message.warning("请添加至少一个产品建模！")
              return
            }
            this.form.businessType = this.options[0].value;
            this.handleSelectChange(this.form.businessType);
          }
        })
        .catch(err => { });
    },
    /**
     *下拉数据处理
     */
    formatSelectData(val) {
      let value = "";
      this.options.map(item => {
        if (item.value == val) {
          value = item;
        }
      });
      return value;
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
<style lang="scss" scoped>
.sort-row,
.product-type {
  margin-bottom: 15px;
}
</style>
