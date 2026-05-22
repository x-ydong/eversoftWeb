<template>
  <div style="width: 100%; padding: 10px 20px">
    <el-form :inline="true" :model="form" class="demo-form-inline">
      <el-row>
        <el-form-item label="物料名称">
          <el-input
            v-model="form.materialName"
            size="small"
            :disabled="true"
          ></el-input>
        </el-form-item>
        <el-form-item label="库位名称">
          <el-input
            v-model="form.locationName"
            size="small"
            style="width:135px"
            :disabled="true"
          ></el-input>
        </el-form-item>
        <el-form-item label="批号">
          <el-input
            v-model="form.batchNo"
            size="small"
            style="width:135px"
            :disabled="true"
          ></el-input>
        </el-form-item>
      </el-row>
    </el-form>
    <el-form :inline="true" :model="internalForm" class="demo-form-inline">
      <el-row>
        <el-form-item label="起始码号">
          <el-input
            v-model="internalForm.startNumber"
            size="small"
            placeholder="起始码号"
            style="width:135px"
          ></el-input>
        </el-form-item>
        <el-form-item label="复制行数">
          <el-input
            v-model="internalForm.copyRow"
            size="small"
            placeholder="复制行数"
            style="width:135px"
          ></el-input>
        </el-form-item>
        <el-form-item label="每行重量">
          <el-input
            v-model="internalForm.weightRow"
            size="small"
            placeholder="每行重量"
            style="width:135px"
          ></el-input>
        </el-form-item>
        <el-button icon="el-icon-plus" type="primary" @click="addRoll"
          >添加</el-button
        >
      </el-row>
    </el-form>
    <div>
      <AdvancedForm
        ref="formUpper"
        :form-name="'formUpper'"
        :configuration="configurationUpper"
        :hide-page="true"
        :table-height="550"
        :min-height="400"
        :tableData="tableData"
        @tableBtnClick="tableBtnClick"
      >
        <!-- 选择checkbox根据需要添加 -->
        <!-- <template slot="selection">
          <el-table-column type="selection" width="55" />
        </template> -->
      </AdvancedForm>
    </div>
    <div style="font-size: 14px">
      <el-row>
        <el-col>
          <div class="grid-content" style="text-align: right">
            总重量：{{ totalAmount }}
          </div>
        </el-col>
      </el-row>
    </div>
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

        <ImportExportExcel
          style="margin-left:10px"
          :isImport="true"
          :tableData="excelTableData"
          :excelHeader="excelHeader"
          excelName="卷数明细"
          @importData="importData"
        />
      </template>
    </div>
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm";
import {
  outExcel,
  importExcelUrl
} from "@/api/warehouse/volume";
import bus from "@/utils/bus";
import { downloadFile } from "@/utils";
import { getSelectData } from "@/utils/configuration.js";
import ImportExportExcel from "@/components/ImportExportExcel";
export default {
  props: {
    postData: {
      type: Object
    },
    layerid: {
      type: String,
      default: ""
    },
    excelHeader: {
      type: Object,
      default: null
    },
    excelTableData: {
      type: Array,
      default: () => {
        return [];
      }
    }
  },
  components: {
    AdvancedForm,
    ImportExportExcel
  },
  computed: {
    totalAmount() {
      let amount = 0;
      this.tableData.content.forEach(item => {
        amount += Number(item.weight);
      });
      return amount;
    }
  },
  data() {
    return {
      upLoadUrl: importExcelUrl,
      internalForm: {
        startNumber: "",
        copyRow: "",
        weightRow: ""
      },
      tableInputField: {},
      accessories: "",
      configurationUpper: [],
      tableData: { content: [] },
      volumeDtoDelList: [],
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
    this.initTable();
    this.initFormTableData();
  },
  methods: {
    importData(obj) {
      console.log(obj,22222)
      let arr = [];
      obj.results.forEach(item => {
        let newObj = {};
        for (const key in item) {
          if (this.excelHeader[key] === "状态") {
            newObj[this.excelHeader[key]] = item[key] === "良好" ? 0 : 1;
          } else {
            newObj[this.excelHeader[key]] = item[key];
          }
        }
        arr.push(newObj);
      });
      this.tableData.content = arr;
    },
    buttonClick(type) {
      switch (type) {
        case "save":
          this.$parent.receiveRoll({
            volumeDtoDelList: this.volumeDtoDelList,
            volumeDtoList: this.tableData.content,
            volumeForm: this.form,
            row: this.postData
          });
          this.$layer.close(this.layerid);
          break;
        case "cancel":
          // 关闭操作
          this.$layer.close(this.layerid);
          bus.$emit("refreshTableData");
          break;
        case "outExcel":
          outExcel().then(res => {
            downloadFile(res, "卷数", "xlsx");
          });
          break;
        case "inExcel":
          inExcel().then(res => {
            console.log(res, 2);
          });
          break;
      }
    },
    // 合并补全默认的表格表单对象key(防止只输入一个数字后自动跳焦)
    tableMergeParams(item) {
      return Object.assign({}, this.tableInputField, item);
    },
    addRoll() {
      console.log("this.internalForm.copyRow", this.internalForm.copyRow);
      if (this.internalForm.copyRow) {
        for (let i = 0; i < this.internalForm.copyRow; i++) {
          const _item = {
            weight: this.internalForm.weightRow
              ? this.internalForm.weightRow
              : "",
            number: this.internalForm.startNumber
              ? this.internalForm.startNumber
              : "",
            quality: ""
          }
          const _item2 = this.tableMergeParams(_item);
          this.tableData.content.push(_item);
        }
      } else {
        const _item = {
          weight: this.internalForm.weightRow
            ? this.internalForm.weightRow
            : "",
          number: this.internalForm.startNumber
            ? this.internalForm.startNumber
            : "",
          quality: ""
        }
        const _item2 = this.tableMergeParams(_item);
        this.tableData.content.push(_item2);
      }
      this.$forceUpdate();
    },
    //emit
    tableBtnClick(val, val2, index) {
      if (val.id) {
        this.volumeDtoDelList.push(val.id);
      }
      this.tableData.content.splice(index, 1);
      console.log(val, val2, index);
    },
    async initFormTableData() {
      console.log(this.postData);
      this.form = { ...this.postData };
      let _dataContent = this.postData.volumeDtoList;
      if (_dataContent) {
        this.tableData.content = _dataContent;
      } else {
        if (this.form.volumeDtoList && this.form.volumeDtoList.length) {
          this.form.volumeDtoList.forEach(item => {
            this.tableData.content.push(item);
          });
        }
      }
    }, 
    async initTable() {
      let accessories1 = {
        id: "",
        name: "配件管理中部",
        businessType: null,
        layoutDetailsDtos: [
          {
            id: "",
            layoutId: "",
            userId: "1",
            docId: null,
            sort: 3,
            fieldName: "weight",
            label: "重量",
            width: 220,
            inputType: "input",
            visible: true,
            readonly: false,
            layoutType: "table",
            dataSource: "",
            validateRules: ["[]"],
            filterable: false,
            authConfig: null,
            sortable: false
          },
          {
            id: "",
            layoutId: "",
            userId: "1",
            sort: 5,
            docId: null,
            fieldName: "code",
            label: "码号", // 卷号
            width: 200,
            inputType: "input",
            visible: true,
            readonly: true,
            layoutType: "table",
            dataSource: "",
            validateRules: ["[]"],
            filterable: false,
            authConfig: null,
            sortable: false
          },
          {
            dataSource: [
              {
                enableLocation: false,
                key: "0",
                label: "良好",
                name: null,
                value: "0"
              },
              {
                enableLocation: false,
                key: "1",
                label: "破损",
                name: null,
                value: "1"
              }
            ],
            dataSourceCopy: [
              {
                enableLocation: false,
                key: "0",
                label: "良好",
                name: null,
                value: "0"
              },
              {
                enableLocation: false,
                key: "1",
                label: "破损",
                name: null,
                value: "1"
              }
            ],
            docId: null,
            id: "",
            inputType: "select",
            label: "状态",
            fieldName: "quality",
            layoutId: "",
            layoutType: "table",
            readonly: false,
            sort: 160,
            sortable: false,
            userId: "1",
            validateRules: Array(0),
            visible: true,
            width: 200
          },
          {
            id: "",
            layoutId: "",
            userId: "1",
            sort: 3,
            docId: null,
            fieldName: "core",
            label: "纸芯",
            width: 220,
            inputType: "input",
            visible: true,
            readonly: false,
            layoutType: "table",
            dataSource: "",
            validateRules: ["[]"],
            filterable: false,
            authConfig: null,
            sortable: false
          },
          {
            id: "",
            layoutId: "",
            userId: "1",
            sort: 3,
            docId: null,
            fieldName: "remark",
            label: "备注",
            width: 220,
            inputType: "input",
            visible: true,
            readonly: false,
            layoutType: "table",
            dataSource: "",
            validateRules: ["[]"],
            filterable: false,
            authConfig: null,
            sortable: false
          }
        ]
      };
      let accessories = JSON.parse(JSON.stringify(accessories1));
      accessories.layoutDetailsDtos.push(this.tableOperate);
      this.configurationUpper = accessories.layoutDetailsDtos;
      this.initTableInputParams(this.configurationUpper);
      await getSelectData(this.configurationUpper);
    }, // 初始化表单数据防止跳焦
    initTableInputParams(configuration) {
      configuration.forEach(item => {
        if (item["inputType"] != "operate" && item["inputType"] != "text") {
          this.tableInputField[item.fieldName] = "";
        }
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
.buttons {
  display: flex;
  align-items: flex-end;
}
</style>
