<template>
  <div style="width: 100%; padding: 0 20px">
    <div>
      <h2 style="text-align: center; margin-top: 20px">
        {{ this.postData.machName ? this.postData.machName : ""
        }}{{
          this.postData.selectedDate.title
            ? this.postData.selectedDate.title
            : ""
        }}保养明细
      </h2>
      <div style="padding-left: 20px">
        开单时间：<span class="gtm">{{
          all.gmtCreate ? all.gmtCreate.split(" ")[0] : all.gmtCreate
        }}</span>
      </div>
    </div>
    <div style="padding: 20px 0px 0px 20px">
      <el-button type="success" :disabled='tableData.content.length==0' @click="save">保存</el-button>
      <el-button type="warning" v-if="checkBtn" @click="review">审核</el-button>
      <el-button type="info" v-else @click="disReview">反审核</el-button>
      <el-button type="primary" @click="editRow">编辑列</el-button>
    </div>
    <div style="padding: 0px 20px 20px 20px">
      <AdvancedForm
        ref="returnFormData"
        :configuration="tableConfiguration"
        :table-data="tableData"
        :statusShowBtn="true"
        :loading="loading"
        @cell_click="handelDialog"
        :hidePage="true"
        @row_change="handelCheckbox"
      >
        <!-- <template slot="selection">
          <el-table-column type="selection" width="55" />
        </template> -->
      </AdvancedForm>
    </div>
    <!-- <el-table
      ref="multipleTable"
      :data="all.upkeepDetailsDtoList"
      tooltip-effect="dark"
      style="width: 100%; margin: 50px auto"
      height="490"
      v-loading="loading"
      size="mini"
    >
     
      <el-table-column label="检查项目" width="120">
        <template slot-scope="scope">
          <el-input
            v-model="scope.row.project"
            :disabled="scope.row.confirm"
            readonly
          ></el-input>
        </template>
      </el-table-column>
      <el-table-column
        　　width="70px"
        　　header-align="center"
        　　align="center"
      >
        <template slot="header" slot-scope="scope">
          <el-checkbox
            v-model="check"
            @click.prevent="handleSelectionChange('check', scope.row)"
          ></el-checkbox>
          <span>检查</span>
        </template>
        <template slot-scope="scope">
          <el-checkbox
            v-model="scope.row.check"
            :disabled="scope.row.confirm"
          ></el-checkbox>
        </template>
      </el-table-column>
      <el-table-column
        　　width="70px"
        　　header-align="center"
        　　align="center"
      >
        <template slot="header" slot-scope="scope">
          <el-checkbox
            v-model="clean"
            @click.prevent="handleSelectionChange('clean', scope.row)"
          ></el-checkbox>
          <span>清扫</span>
        </template>
        <template slot-scope="scope">
          <el-checkbox
            v-model="scope.row.clean"
            :disabled="scope.row.confirm"
          ></el-checkbox>
        </template>
      </el-table-column>
      <el-table-column
        　　width="70px"
        　　header-align="center"
        　　align="center"
      >
        <template slot="header" slot-scope="scope">
          <el-checkbox
            v-model="refuel"
            @click.prevent="handleSelectionChange('refuel', scope.row)"
          ></el-checkbox>
          <span>加油</span>
        </template>
        <template slot-scope="scope">
          <el-checkbox
            v-model="scope.row.refuel"
            :disabled="scope.row.confirm"
          ></el-checkbox>
        </template>
      </el-table-column>
      <el-table-column prop="name" label="说明">
        <template slot-scope="scope">
          <el-input
            v-model="scope.row.remark"
            :disabled="scope.row.confirm"
          ></el-input>
        </template>
      </el-table-column>
      <el-table-column prop="name" label="保养时间">
        <template slot-scope="scope">
          <el-date-picker
            v-model="scope.row.upkeepDate"
            type="date"
            placeholder="选择日期"
            value-format="yyyy-MM-dd HH:mm:ss"
            :disabled="scope.row.confirm"
          >
          </el-date-picker>
        </template>
      </el-table-column>
      <el-table-column label="保养人">
        <template slot-scope="scope">
          <el-input
            v-model="scope.row.upkeepPeople"
            @click.native.prevent="getReceivePerpole(scope.row)"
            readonly
            :disabled="scope.row.confirm"
          ></el-input>
        </template>
      </el-table-column>
      <el-table-column prop="name" label="确认完成" v-if="buttonPermissionComputed()">
        <template slot-scope="scope">
          <el-checkbox
            v-permission="['admin', 'upkeep:finish']"
            :disabled="!scope.row.id || scope.row.confirm"
            v-model="scope.row.confirm"
            @change="confirm(scope.row)"
          ></el-checkbox>
        </template>
      </el-table-column>
    </el-table> -->
    <div style="float: right">
      开单人：<span class="gmt">{{
        all.createPeople ? all.createPeople : ""
      }}</span>
      审核人：<span class="gmt">{{
        all.reviewPeople ? all.reviewPeople : ""
      }}</span>
    </div>
    <div style="text-align: center">
      <el-button
        v-if="
          !(all.state !== 'SAVED' && all.state !== '' && all.state !== null)
        "
        @click="save"
        >保存</el-button
      >
      <el-button
        v-if="
          !(
            all.state === null ||
            all.state === '' ||
            all.state !== 'SAVED' ||
            all.state === 'REVIEWED'
          )
        "
        @click="review"
        v-permission="['admin', 'upkeep:review']"
        >审核</el-button
      >
      <el-button v-if="!(all.state !== 'REVIEWED')" @click="disReview"
        >反审核</el-button
      >
      <!-- <el-button @click="close">关闭</el-button> -->
    </div>
  </div>
</template>

<script>
import ChoosePeople from "@/components/ChoosePeople";
import bus from "@/utils/bus";
import { iframeLocation } from "@/utils/index.js";
import { findConfig, getSelectData } from "@/utils/configuration.js";

import { buttonPermission } from "@/utils/permission";
import { initData } from "@/api/data";
import AdvancedForm from "@/components/AdvancedForm";
import ColumnConfig from "@/components/ColumnConfig";

import crudmr from "@/api/base/machineUpKeep";
export default {
  components: {
    AdvancedForm,
  },
  props: {
    layerid: {
      // 自动注入的layerid
      type: String,
      default: "",
    },
    postData: {
      type: Object,
      default: () => {
        return {};
      },
    },
  },
  computed: {
    check: {
      //检查
      get: function () {
        let m = this.all.upkeepDetailsDtoList.every((item) => {
          return item.check == true;
        });
        return m;
      },
      set: function (v) {
        let flag = v;
        this.all.upkeepDetailsDtoList.forEach((item) => {
          if (!item.confirm) item.check = flag;
        });
      },
    },
    clean: {
      //清扫
      get: function () {
        let m = this.all.upkeepDetailsDtoList.every((item) => {
          return item.clean == true;
        });
        return m;
      },
      set: function (v) {
        let flag = v;
        this.all.upkeepDetailsDtoList.forEach((item) => {
          if (!item.confirm) item.clean = flag;
        });
      },
    },
    refuel: {
      //加油
      get: function () {
        let m = this.all.upkeepDetailsDtoList.every((item) => {
          return item.refuel == true;
        });
        return m;
      },
      set: function (v) {
        let flag = v;
        this.all.upkeepDetailsDtoList.forEach((item) => {
          if (!item.confirm) item.refuel = flag;
        });
      },
    },
    showIdColumn: {
      //id列的显示
      get: function () {
        let m = this.all.upkeepDetailsDtoList.every((item) => {
          return item.id;
        });
        return m;
      },
      set: function () {},
    },
  },

  data() {
    return {
      checkBtn: true,
      columnData: [],
      tableConfiguration: [],
      tableData: {},
      loading: true,
      all: {
        upkeepDetailsDtoList: [],
      },
    };
  },
  mounted() {
    this.hanleLayoutData();
    // this.a();
    // 查看/编辑
    if (this.postData.form) {
      this.all = this.postData.form;
      console.log(this.all, "this.all");
      console.log(this.postData.form, " this.postData.form;");
      return;
    }
    // 新建
    console.log(this.postData, "打开页面传数组");
    this.fetchData();
  },
  destroyed() {
    bus.$off("refresh");
  },
  created() {
    bus.$on("refresh", this.hanleLayoutData);
  },
  methods: {
    handelCheckbox(row, name) {
      if(name  =="confirm"){
        this.confirm(row, name);
      }
    },
    handelDialog(row, name, index) {
      this.getReceivePerpole(row);
    },
    //编辑列
    editRow() {
      console.log(this.columnData, "編輯列");
      this.$layer.iframe({
        content: {
          content: ColumnConfig,
          parent: this,
          data: {
            formData: [this.columnData],
          },
        },
        area: ["900px", "650px"],
        title: "栏目设置",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(900, 650),
      });
    },
    //配置项
    hanleLayoutData() {
      const tableConfig = findConfig("989");
      this.columnData = tableConfig;
      const tableConfigCopy = JSON.parse(JSON.stringify(tableConfig));

      this.tableConfiguration = tableConfigCopy.layoutDetailsDtos;
      console.log(this.tableConfiguration, " this.tableConfiguration ");
    },
    // 确认完成按钮权限
    buttonPermissionComputed() {
      return buttonPermission("upkeep:finish");
    },
    // close() {
    //   this.$parent.fetchData(); //解决关闭按钮无法被iframe的catch监听
    //   this.$layer.close(this.layerid);
    // },
    // 确认完成
    confirm(row, name) {
      if (row.id === ""  || row.id ==null) {
        this.$message({
          message: "未保存",
          type: "warning",
        });
          row.confirm = false;
        return;
      }
        if (row.upkeepDate && row.upkeepPeople) {
          crudmr.confirm(row.id).then((res) => {
            row.confirm = true;
          });
          return;
        } else {
          if (!row.upkeepDate) {
            this.$message({
              message: "未选择保养时间",
              type: "warning",
            });
          } else {
            this.$message({
              message: "未选择保养人",
              type: "warning",
            });
          }
          row.confirm = false;
          return;
        }
    },
    // 获取保养人
    getReceivePerpole(row) {
      console.log(row, "获取了保养人");
      let id = row.id;
      if (!row.confirm) {
        this.$layer.iframe({
          content: {
            content: ChoosePeople,
            parent: this,
            data: {
              fieldName: id,
              multiple: true,
              methodName: "shebeiweihu",
            },
          },
          area: ["700px", "650px"],
          title: "选择员工",
          shade: true,
          shadeClose: false,
          offset: iframeLocation(700, 650),
          maxmin: false, // 开启最大化最小化
          resize: true, // 允许拉伸
          end: () => {
            this.hanleLayoutData();
          },
        });
        bus.$on("shebeiweihu", (v) => {
          row.upkeepPeople = v.data.map((item) => item.name).join(" ");
          bus.$off("shebeiweihu");
        });
      }
    },
    // 复选框功能
    handleSelectionChange(v) {
      console.log(v, this[v]);
      let flag = this[v];
      this.all.upkeepDetailsDtoList.forEach((item) => {
        if (flag) {
          item[v] = false;
        } else {
          item[v] = true;
        }
      });
      this[v] = !this[v];
    },
    // 页面进入的参数
    // a() {
    //   console.log(this.layerid, this.postData, 123);
    // },
    // 新建保养单
    fetchData() {
      this.loading = true;
      const url = "/erp/upkeep/create";
      initData(url, {
        machineId: this.postData.machId,
        type: this.postData.selectedDate.title,
        current: 1,
        size: 10,
        sort: ["id,desc"],
        blurry: "",
        gmtCreate: "",
      }).then((res) => {
        if (res.success) {
          this.$set(
            this.tableData,
            "content",
            res.data.content.upkeepDetailsDtoList
          );
          //  this.tableData.content = res.data.content.upkeepDetailsDtoList
          this.loading = false;
        }
      });
    },
    // 审核
    review() {

      if(this.tableData.content.length == 0){
        this.$message({
          message: "暂无数据",
          type: "warning",
        });
        return
      }

      let confirm = this.tableData.content.every((item) => {
        return item.confirm == true;
      });
      // debugger
      if (!confirm) {
        this.$message({
          message: "未确认全部项目",
          type: "warning",
        });
        return;
      }
      crudmr.review(this.tableData.content).then((res) => {
        if (res.success) {
          this.checkBtn = false;
          this.tableData.content = res.data.content;
        }
      });
    },
    // 反审核
    disReview() {
      crudmr.disReview(this.postData.machId).then((res) => {
        if (res.success) {
          this.checkBtn = true;
          this.tableData.content = res.data.content;
        }
      });
    },

    // 保存
    save() {
      let obj = {
        type: this.postData.selectedDate.title,
        machineId: this.postData.machId,
        machineName: this.postData.machName,
        upkeepDetailsDtoList: this.tableData.content,
      };
      crudmr.save(obj).then((res) => {
        console.log(res, "返回res操作");
        if (res.success) {
          // this.tableData.content  = res.data.content.upkeepDetailsDtoList
          this.$layer.close(this.layerid);
          this.$message({
            message: "保存成功！",
            type: "success",
          });
          // console.log(res,'保存后返回值')
          // console.log(this.tableData.content,"保存后的值")
        }
      });
    },
  },
};
</script>

<style lang='scss' scoped>
>>> .el-table__body-wrapper {
  height: 519px;
}
.el-date-editor.el-input,
.el-date-editor.el-input__inner {
  width: 140px;
  /* justify-content: space-between; */
}
/* .el-input.is-disabled /deep/.el-input__inner{
  border-color:transparent;
  background :transparent;
} */
.el-input ::v-deep .el-input__inner {
  border-color: transparent;
  background: transparent;
}
::v-deep .el-checkbox__input.is-disabled .el-checkbox__inner {
  background: transparent;
}
.gmt {
  display: inline-block;
  min-width: 100px;
}
.el-input.is-disabled ::v-deep .el-input__inner {
  color: #606266;
}
</style>