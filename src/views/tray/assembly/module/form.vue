<template>
  <div class="app-container">
    <div class="buttons">
      <el-form
        label-width="110px"
        class="formUpper"
        :model="formUpper"
        :rules="rules"
      >
        <el-form-item label="拼盘编码">
          <el-input
            size="mini"
            v-model="formUpper.code"
            style="width: 150px"
          ></el-input>
        </el-form-item>
        <el-form-item label="拼盘名字" prop="name">
          <el-input
            size="mini"
            v-model="formUpper.name"
            style="width: 150px"
          ></el-input>
        </el-form-item>
        <el-form-item label="拼盘尺寸" prop="size">
          <el-input
            size="mini"
            v-model="formUpper.size"
            style="width: 150px"
          ></el-input>
        </el-form-item>
        <el-form-item label="拼盘重量" prop="weight">
          <el-input
            size="mini"
            v-model="formUpper.weight"
            style="width: 150px"
            type="number"
          ></el-input>
        </el-form-item>
        <el-form-item label="装盘数量限制" prop="stintNumber">
          <el-input
            size="mini"
            v-model="formUpper.stintNumber"
            style="width: 150px"
            type="number"
          ></el-input>
        </el-form-item>
        <el-form-item label="装盘重量限制" prop="stintWeight">
          <el-input
            size="mini"
            v-model="formUpper.stintWeight"
            style="width: 150px"
            type="number"
          ></el-input>
        </el-form-item>
        <el-form-item label="拼盘类型" prop="type">
          <el-select
            v-model="formUpper.type"
            placeholder="请选择"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="option in types"
              :key="option.key"
              :value="option.value"
              :label="option.label"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="是否启用拼盘" prop="enable">
          <el-radio v-model="formUpper.enable" size="mini" :label="true"
            >是</el-radio
          >
          <el-radio v-model="formUpper.enable" size="mini" :label="false"
            >否</el-radio
          >
        </el-form-item>
      </el-form>
    </div>
    <div>
      <AdvancedForm
        ref="formMiddle"
        @tableBtnClick="tableBtnClick"
        :hide-page="true"
        :formName="'formMiddle'"
        :configuration="add.configurationMiddle"
        :tableData="tableData"
        @cell_change="handleTableChange"
        :tableHeight="550"
        :minHeight="400"
        @tableVisibleChange="handleVisibleChange"
      />
    </div>
    <div class="buttons">
      <template v-for="(item, index) in add.buttonList">
        <el-button
          style="margin-top: 5px"
          :key="index"
          :type="item.col"
          size="mini"
          @click="handleBtnClick(item.type)"
          >{{ item.text }}</el-button
        >
      </template>
    </div>
  </div>
</template>

<script>
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import bus from "@/utils/bus";
import { addTrayAssembly, getTrayAssembly } from "@/api/tray/assembly";
import { getTrayTypes } from "@/api/tray/tray";
import Material from "@/components/material";
import { accMul, accAdd } from "@/utils/math.js";
import AdvancedForm from "@/components/AdvancedForm";
import {
  findConfig,
  numberToUpper,
  getSelectData,
} from "@/utils/configuration.js";
import { batchNo } from "@/api/sale/order.js";

export default {
  components: { Material, AdvancedForm },
  props: {
    id: {
      type: String,
      default: "",
    },
    layerid: {
      type: String,
      default: "",
    },
  },

  created() {
    // 初始化数据
    bus.$on("reception", this.reception);
    // bus.$on("selectHistroyData", this.selectHistroyData);
  },
  destroyed() {
    bus.$off("reception");
    // bus.$off("selectHistroyData");
  },
  data() {
    return {
      currentIndex: null,
      tableData: {
        content: [],
      },
      multiple: true,
      types: [],
      state: "SAVED",
      add: {
        configurationMiddle: [],
        buttonList: [
          {
            col: "",
            type: "save",
            text: "保存",
            status: ["SAVED"],
          },
          {
            col: "primary",
            type: "importMaterial",
            text: "导入物料",
            status: ["SAVED"],
          },
          {
            col: "",
            type: "close",
            text: "关闭",
            status: ["SAVED", "REVIEWED", "FINISHED", "DELETED"],
          },
        ],
      },
      // emptyColumn: {
      //   visible: true
      // },
      formUpper: {
        code: "",
        enable: true,
        name: "",
        size: "",
        stintNumber: "",
        stintWeight: "",
        weight: "",
        type: null,
      },
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 150,
        visible: true,
        buttonData: [
          {
            type: "text",
            icon: "el-icon-delete",
            handleType: "delete",
            text: "删除",
          },
          {
            type: "text",
            icon: "el-icon-edit-outline",
            handleType: "change",
            text: "变更",
          },
        ],
      },
      delList: [],

      rules: {
        /*  code: [
          {
            required: true,
            message: "必填项",
            trigger: "blur",
          },
        ], */
        enable: [
          {
            required: true,
            message: "必填项",
            trigger: "blur",
          },
        ],
        name: [
          {
            required: true,
            message: "必填项",
            trigger: "blur",
          },
        ],
        size: [
          {
            required: true,
            message: "必填项",
            trigger: "blur",
          },
        ],
        stintNumber: [
          {
            required: true,
            message: "必填项",
            trigger: "blur",
          },
        ],
        stintWeight: [
          {
            required: true,
            message: "必填项",
            trigger: "blur",
          },
        ],
        weight: [
          {
            required: true,
            message: "必填项",
            trigger: "blur",
          },
        ],
        type: [
          {
            required: true,
            message: "必填项",
            trigger: "blur",
          },
        ],
      },
    };
  },
  created() {
    this.getTrayTypes();
    // 查看/编辑
    if (this.id) {
      this.getDetail();
    }
    bus.$on("reception", this.reception);
  },
  mounted() {
    this.hanleLayoutData_add();
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("reception");
  },
  methods: {
     /**
     * 表格下拉选择
     */
    handleVisibleChange(val, index, rowIndex){
      if (val === true  && this.add.configurationMiddle[index].fieldName === "batchNo"){
        this.tableData.content[rowIndex].loading = true;
        batchNo({materialId: this.tableData.content[rowIndex].materialId})
        .then(res => {
          if (res.success) {
            this.add.configurationMiddle[index].dataSource = res.data.content;    
            this.tableData.content[rowIndex].loading = false;        
          }
        })
        .catch(() => {});
      }
    },
    // 物料选择确定
    reception(selectedList) {
      if (selectedList.length > 0) {
        if (this.multiple) {
          //导入物料
          this.tableData.content.forEach((item_2) => {
            selectedList.forEach((item, index) => {
              if (
                item.materialId == item_2.materialId &&
                item.workId == item_2.workId
              ) {
                selectedList.splice(index, 1);
              }
            });
          });
          selectedList.forEach((item) => {
            this.tableData.content.push({
              materialId: item.materialId,
              size: item.size,
              materialName: item.name,
              number: 0,
              // batchNo: item.batchNo,
            });
          });
        } else {
          //变更物料
          this.tableData.content[this.currentIndex].materialId =
            selectedList[0].materialId;
          this.tableData.content[this.currentIndex].materialName =
            selectedList[0].name;
          // this.tableData.content[this.currentIndex].batchNo =
          //   selectedList[0].batchNo;
        }
      }
      this.$layer.close(this.materialLayerId);
    },
    /**
     * 打开变更物料选择窗口
     */
    showChangeMaterial() {
      this.multiple = false;
      //拿对应的dialog数据
      this.materialLayerId = this.$layer.iframe({
        content: {
          content: Material,
          parent: this,
          data: { multiple: this.multiple },
        },
        area: ["1000px", "740px"],
        title: "导入物料",
        shade: false,
        shadeClose: false,
        offset: iframeLocation(1000, 740),
        maxmin: false, //开启最大化最小化
        resize: true, //允许拉伸
      });
    },
    /**
     * 打开导入物料选择
     */
    showImportMaterial() {
      this.multiple = true;
      //拿对应的dialog数据
      this.materialLayerId = this.$layer.iframe({
        content: {
          content: Material,
          parent: this,
          data: { multiple: this.multiple },
        },
        area: ["1000px", "740px"],
        title: "导入物料",
        shade: false,
        shadeClose: false,
        offset: iframeLocation(1000, 740),
        maxmin: false, //开启最大化最小化
        resize: true, //允许拉伸
      });
    },
    /**
     * 修改table单元格
     */
    handleTableChange(val, tableRowData) {
      tableRowData.content.forEach((item, index, arr) => {
        // item.amount = accMul(
        //   item.originalPrice,
        //   item.number,
        //   this.amountDecimal
        // );
      });
    },
    /**
     * 表格布局数据处理
     */
    hanleLayoutData_add() {
      const tableDataConfig = findConfig("971");
      let tableDataConfigCopy = JSON.parse(JSON.stringify(tableDataConfig));
      // tableDataConfigCopy.layoutDetailsDtos.push(this.emptyColumn);
      tableDataConfigCopy.layoutDetailsDtos.push(this.tableOperate);
      this.add.configurationMiddle = tableDataConfigCopy.layoutDetailsDtos;
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType, index) {
      // 删除
      if (handleType == "delete") {
        this.handleDelete(row, index);
        return;
      }
      //变更
      if (handleType == "change") {
        this.currentIndex = index;
        this.showChangeMaterial();
        return;
      }
    },
    // 表格删除
    handleDelete(row, index) {
      if (row.id) {
        this.delList.push(row.id);
      }
      this.tableData.content.splice(index, 1);
    },

    handleBtnClick(val) {
      switch (val) {
        case "save":
          this.addTrayAssembly();
          break;
        case "close":
          this.$layer.close(this.layerid);
          bus.$emit("refresh");
          break;
        case "importMaterial":
          // 打开导入物料窗口
          this.showImportMaterial();
          break;
      }
    },
    addTrayAssembly() {
      let params = JSON.parse(JSON.stringify(this.formUpper));
      /* if (!params.code) {
          this.$message.warning("请输入拼盘编号");
          return;
        } */
      /* if (!params.enable) {
          this.$message.warning("请选择是否启用拼盘");
          return;
        } */
      if (!params.name) {
        this.$message.warning("请输入拼盘名字");
        return;
      }
      if (!params.size) {
        this.$message.warning("请输入拼盘尺寸");
        return;
      }
      if (!params.stintNumber) {
        this.$message.warning("请输入装盘数量限制");
        return;
      }
      if (!params.stintWeight) {
        this.$message.warning("请输入装盘重量限制");
        return;
      }
      if (!params.weight) {
        this.$message.warning("请输入拼盘重量");
        return;
      }
      if (!params.type) {
        this.$message.warning("请选择拼盘类型");
        return;
      }
      params.weight = Number(params.weight);
      params.stintNumber = Number(params.stintNumber);
      params.stintWeight = Number(params.stintWeight);
      addTrayAssembly(
        Object.assign(params, {
          trayAssemblyDetailList: JSON.parse(
            JSON.stringify(this.tableData.content)
          ),
          delTrayAssemblyDetailList: JSON.parse(JSON.stringify(this.delList)),
        })
      ).then((res) => {
        if (res.success) {
          this.$message.success("保存成功！");
        }
      });
    },
    getDetail() {
      getTrayAssembly(this.id).then((res) => {
        if (res.success) {
          this.formUpper = res.data.content;
          if (this.formUpper.trayAssemblyDetailList)
            this.formUpper.trayAssemblyDetailList.forEach((item) => {
              this.tableData.content.push(item);
            });
        }
      });
    },
    getTrayTypes() {
      getTrayTypes().then((res) => {
        if (res.success) this.types = res.data.content;
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
  margin-bottom: 10px;
  background-color: #e2e0e1;
  border-radius: 3px;
  padding: 5px;
}
.formUpper {
  display: flex;
  flex-wrap: wrap;
}
.material {
  position: absolute;
  right: 0;
  z-index: 999;
}
.documents-title {
  text-align: center;
  font-size: 24px;
  padding-bottom: 20px;
  font-weight: bold;
}
.documents-title-deleted {
  text-align: center;
  font-size: 19px;
  padding-bottom: 0px;
  padding-left: 2px;
  padding-right: 2px;
  font-weight: bold;
  color: red;
  border-width: 3px;
  border-width: initial;
  border-style: solid;
}
.app-container ::v-deep .el-divider--horizontal {
  margin: 10px 0;
}

::v-deep .el-button {
  color: #909399;
  background: #f4f4f5;
}
::v-deep .el-button:hover {
  color: #fff;
  background: #909399;
  border-color: #606266;
}
::v-deep .el-button--primary {
  border-color: transparent;
}

::v-deep .el-button--warning {
  border-color: transparent;
}
::v-deep .el-table tr {
  background: #e2e0e1;
}

::v-deep .el-table th {
  background-color: #999da5;
  color: #fff;
}

::v-deep .el-table th > .cell {
  border-radius: 2px;
  // border: solid 1px rgba(0, 0, 0, 0.15);
}

::v-deep .el-table--mini th,
::v-deep .el-table--mini td {
  padding: 0;
}
</style>