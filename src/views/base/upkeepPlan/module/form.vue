<template>
  <div style="width: 100%; padding: 10px 20px">
    <Stamp v-if="showAllStamp" />
    <div>
      <AdvancedForm
        ref="formUpper"
        :formName="'formUpper'"
        :configuration="configurationUp"
        :delivery-button-show="false"
        funType="search"
      />
    </div>
    <!-- <el-input v-model="form.number" size="small" label="请输入自定义周期"></el-input> -->
    <el-button size="small" type="primary" @click="handClickAdd"
      >添加保养项目</el-button
    >
    <el-button size="small" type="primary" @click="addAccessories"
      >导入物料</el-button
    >
    <el-button size="small" type="primary" @click="handClickSave"
      >保存</el-button
    >
    <el-button size="small" type="warning" @click="editRow">编辑栏</el-button>
    <div>
      <AdvancedForm
        ref="formMiddle"
        :hide-page="true"
        :form-name="'formMiddle'"
        :configuration="configurationMiddle"
        :table-data="maintenancePlanDetailsDtoList"
        :table-height="550"
        :min-height="400"
        funType="search"
        @tableBtnClick="formMiddleClick"
      />
    </div>
    <div>
      <AdvancedForm
        ref="formDown"
        v-if="accessoriesTableData.content.length > 0"
        :hide-page="true"
        :form-name="'formDown'"
        :configuration="configurationDown"
        :table-data="accessoriesTableData"
        :table-height="550"
        :min-height="400"
        funType="search"
        @tableBtnClick="formDownClick"
        @tableVisibleChange="tableVisibleChange"
        @row_change="handleRowChange"
      />
    </div>
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm";
import ColumnConfig from "@/components/ColumnConfig";
import Stamp from "@/components/Stamp";
import { iframeLocation, returnType } from "@/utils/index.js";
import {
  planSave,
  planGet,
  planRemind,
  planAuto,
  planLink
} from "@/api/base/upkeepPlan";
import { queryDoc, layoutGet, updateDoc } from "@/api/login";
import request from "@/utils/request";

import bus from "@/utils/bus";
import {
  formatDatetime,
  findConfig,
  getSelectData,
  getApiData,
  numberToUpper
} from "@/utils/configuration.js";
import Material from "@/components/material";
import MaterialRange from "@/components/MaterialRange";
import { excuteResult } from "@/utils/common-function";
export default {
  components: {
    AdvancedForm,
    Stamp
  },
  props: {
    layerid: {
      // 自动注入的layerid
      type: String,
      default: ""
    },
    postData: {
      type: Object,
      default: () => {
        return {};
      }
    }
  },
  data() {
    return {
      add: {
        buttonList: [
          {
            col: "primary",
            type: "save",
            text: "保存",
            status: ["SAVED"]
          }
        ]
      },
      //------------
      form: {},
      //**** */
      // 保养项目
      delList: [],
      // 配件
      accessoriesDelList: [],
      tableInputField: {},
      maintenancePlanDetailsDtoList: {
        content: []
      },
      accessoriesTableData: {
        content: []
      },
      showAllStamp: false,
      multiple: true,
      configurationUp: [],
      configurationDown: [],
      configurationMiddle: [],

      configurationUpperBack: [],
      configurationMiddleBack: [],
      configurationDownBack: [],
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
      configurationArr: [],
      numberDecimal: localStorage.getItem("numberDecimal"),
      priceDecimal: localStorage.getItem("priceDecimal"),
      amountDecimal: localStorage.getItem("amountDecimal")
    };
  },
  created() {
    this.hanleLayoutData();
    bus.$on("refresh", this.hanleLayoutData);
    bus.$on("docIdRefresh", this.docIdRefresh);
    // 物料选择
    bus.$on("reception", this.reception);
  },
  destroyed() {
    bus.$off("refresh");
    bus.$off("refreshTableData");
    bus.$off("docIdRefresh");
    bus.$off("reception");
  },
  mounted() {},
  watch: {
    configurationUp: {
      handler(newVal) {
        // 回显单据类型
        if (
          !this.id &&
          this.$refs["formUpper"] &&
          this.$refs["formUpper"].configuration &&
          this.$refs["formUpper"].configuration.length > 0
        ) {
          if (!this.postData.add) {
            this.queryDeatil(this.postData.id);
          }
        }
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    handleRowChange(row, fieldName, index, tableData) {
      if (fieldName === "number" || fieldName === "price") {
        row.amount = excuteResult(row.number * row.price).toFixed(
          this.amountDecimal
        );
      }
      console.log(row, fieldName, index, tableData, "22222222");
    },
    // 初始化表单数据防止跳焦
    initTableInputParams(configuration) {
      configuration.forEach(item => {
        if (item["inputType"] != "operate" && item["inputType"] != "text") {
          this.tableInputField[item.fieldName] = "";
        }
      });
    },
    // 合并补全默认的表格表单对象key(防止只输入一个数字后自动跳焦)
    tableMergeParams(item) {
      return Object.assign({}, this.tableInputField, item);
    },

    // 接收导入物料
    reception(selectedList) {
      if (selectedList.length > 0) {
        if (this.multiple) {
          // 导入物料
          this.accessoriesTableData.content.forEach((item_2, index, arr) => {
            selectedList.forEach((item, index, arr) => {
              if (item.materialId == item_2.materialId) {
                selectedList.splice(index, 1);
              }
            });
          });
          selectedList.forEach(item => {
            const _item = {
              amount: (0).toFixed(this.amountDecimal),
              arriveDate: item.arriveDate,
              materialId: item.materialId,
              name: item.name,
              warehouseId: item.warehouseId,
              locationId: item.locationId,
              number: (0).toFixed(this.numberDecimal),
              price: item.finalPrice
                ? item.finalPrice.toFixed(this.priceDecimal)
                : 0,
              remark: item.remark,
              saleOrderCode: item.saleOrderCode,
              saleOrderId: item.saleOrderId,
              size: item.size,
              unit: item.unit,
              unit2: item.unit2,
              workCode: item.workCode,
              qcLevelType: item.qcLevelType ? item.qcLevelType : null,
              workId: item.workId,
              taxPrice: (0).toFixed(this.priceDecimal),
              taxAmount: (0).toFixed(this.amountDecimal),
              batchNo: item.batchNo ? item.batchNo : ""
            };
            // let obj = {};
            // this.configurationDown.forEach((item) => {
            //   obj[item.fieldName] = "";
            // });
            // this.tableData.content.push(_item2);
            const _item2 = this.tableMergeParams(_item);
            this.accessoriesTableData.content.push(_item2);
          });
        } else {
          if (this.titleName == "生产领料") {
            // 变更物料
            this.accessoriesTableData.content[this.currentIndex].materialId =
              selectedList[0].materialId;
            this.accessoriesTableData.content[this.currentIndex].materialName =
              selectedList[0].name;
            this.accessoriesTableData.content[this.currentIndex].size =
              selectedList[0].size;
            this.accessoriesTableData.content[this.currentIndex].unit =
              selectedList[0].unit;
          }
        }
      }
      this.$layer.close(this.layerId);
    },
    docIdRefresh() {
      this.hanleLayoutData();
    },
    // 编辑获取详情
    async queryDeatil(id) {
      const res = await planGet(id);
      if (res.success) {
        this.showAllStamp = res.data.content.state === "DELETED";
        const fromData = res.data.content;
        console.log(fromData, "内容");
        this.state = fromData.state;
        this.$refs["formUpper"].copyFromData(fromData);
        this.maintenancePlanDetailsDtoList.content =
          res.data.content.maintenancePlanDetailsDtoList;
        this.accessoriesTableData.content = res.data.content.accessoriesDtoList;
        this.form = fromData;
        // if (res.data.content.state != "SAVED") {
        //   this.initComponentEdit();
        // }
        //  else {
        //   this.resetComponentEdit();
        // }
      }
    },

    //保存
    handClickSave() {
      const validMiddle = this.$refs["formMiddle"].validateFormData();
      const validUpper = this.$refs["formUpper"].validateFormData();
      // 表格数据校验
      let detailValid = true;
      if (this.accessoriesTableData.content > 0) {
        this.accessoriesTableData.content.forEach(item => {
          if (detailValid == false) {
            return;
          }
          if (!item.number) {
            this.$message({
              message: "警告，未填写数量!",
              type: "warning"
            });
            detailValid = false;
            return;
          }
        });
      }
      if (validUpper && validMiddle && detailValid) {
        const formUpper = this.$refs["formUpper"].returnFormData();
        const form = Object.assign({}, this.form, formUpper);
        let detail = "";
        let people = "";
        let project = "";
        let peopleArr = [];
        this.configurationMiddle.forEach(item => {
          if (item.fieldName == "peopleId") {
            peopleArr = item.dataSource;
          }
        });
        this.maintenancePlanDetailsDtoList.content.forEach(item => {
          peopleArr.forEach(i => {
            if (item.peopleId == i.key) {
              item.people = i.label;
            }
          });
          detail += item.details + ",";
          people += item.people + ",";
          project += item.project + ",";
        });
        form.machineId = form.machineId || this.postData.id;
        form.machineName = this.postData.name || this.postData.machineName;
        form.details = detail.substring(0, detail.length - 1);
        form.people = people.substring(0, people.length - 1);
        form.projects = project.substring(0, project.length - 1);
        form.maintenancePlanDetailsDtoList = this.maintenancePlanDetailsDtoList.content;
        form.accessoriesDtoList = this.accessoriesTableData.content;
        form.delList = this.delList;
        form.accessoriesDtoDelList = this.accessoriesDelList;
        if (!form.id) {
          form.nextTime = form.firstTime;
        }
        this.planSave(form);
      } else {
        this.$message.warning("请输入必填项");
        return false;
      }
    },
    // 添加
    handClickAdd() {
      let obj = {};
      this.configurationMiddle.forEach(item => {
        obj[item.fieldName] = "";
      });
      this.maintenancePlanDetailsDtoList.content.push(obj);
    },
    // 添加配件
    addAccessories() {
      this.layerId = this.$layer.iframe({
        content: {
          content: MaterialRange,
          parent: this,
          data: { machineId: this.postData.id }
        },
        area: ["530px", "180px"],
        title: "物料范围选择",
        shade: false,
        shadeClose: false,
        offset: iframeLocation(530, 180),
        maxmin: false, // 开启最大化最小化
        resize: false // 允许拉伸
      });
      return;
      this.multiple = true;
      // 拿对应的dialog数据
      this.layerId = this.$layer.iframe({
        content: {
          content: Material,
          parent: this,
          data: { multiple: this.multiple }
        },
        area: ["1000px", "740px"],
        title: "导入物料",
        shade: false,
        shadeClose: false,
        offset: iframeLocation(1000, 740),
        maxmin: false, // 开启最大化最小化
        resize: true // 允许拉伸
      });
      // let obj = {}
      // this.configurationDown.forEach(item => {
      // 	obj[item.fieldName] = ''
      // })
      // this.accessoriesTableData.content.push(obj)
    },
    //编辑列
    editRow() {
      console.log(this.upKeepUp, "編輯列");
      this.$layer.iframe({
        content: {
          content: ColumnConfig,
          parent: this,
          data: {
            formData: this.configurationArr
          }
        },
        area: ["900px", "650px"],
        title: "栏目设置",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(900, 650)
      });
    },
    // 设置类型为不可编辑(查看弹窗中)
    initComponentEdit() {
      this.updateComponentEditStatus(this.configurationUp);
      this.updateComponentEditStatus(this.configurationMiddle);
      this.updateComponentEditStatus(this.configurationDown);
    },
    updateComponentEditStatus(configuration) {
      configuration.forEach(item => {
        item["readonly"] = true;
        if (item["inputType"] != "select" && item["inputType"] != "operate") {
          item["inputType"] = "text";
        }
      });
    },

    // 重置
    resetComponentEdit() {
      this.resetUpdateComponentEditStatus(
        this.configurationUp,
        this.configurationUpperBack
      );
      this.resetUpdateComponentEditStatus(
        this.configurationMiddle,
        this.configurationMiddleBack
      );
      this.resetUpdateComponentEditStatus(
        this.configurationDown,
        this.configurationDownBack
      );
    },
    resetUpdateComponentEditStatus(configuration, configurationBak) {
      configuration.forEach(item => {
        configurationBak.forEach(item2 => {
          if (
            item.fieldName == item2.fieldName &&
            item.fieldName &&
            item2.fieldName
          ) {
            if (item["readonly"] != item2["readonly"]) {
              item["readonly"] = item2["readonly"];
            }
            if (item["inputType"] != item2["inputType"]) {
              item["inputType"] = item2["inputType"];
            }
          }
        });
      });
    },
    // 布局
    async hanleLayoutData() {
      const configurationUp = findConfig("1002");

      let configurationMiddle; //= findConfig('1003')
      let configurationDown; // = findConfig('1020')
      this.$store.commit("SET_DOC_ID", {
        isAdd: this.postData.add,
        docId: this.postData.id || "",
        layoutMiddle: "1003",
        layoutDown: "1020"
      });
      const res1 = await queryDoc(this.postData.id, 1003);
      const res2 = await queryDoc(this.postData.id, 1020);

      if (JSON.stringify(res1.data) === "{}") {
        const res = await layoutGet(1003);
        this.formatRules(res.data.content.layoutDetailsDtos);
        configurationMiddle = res.data.content;
      } else {
        const Res = res1.data.content;
        this.formatRules(Res.layoutDetailsDtos);
        configurationMiddle = Res;
      }
      if (JSON.stringify(res2.data) === "{}") {
        const res = await layoutGet(1020);
        this.formatRules(res.data.content.layoutDetailsDtos);
        configurationDown = res.data.content;
      } else {
        const Res = res2.data.content;
        this.formatRules(Res.layoutDetailsDtos);
        configurationDown = res2.data.content;
      }

      let configurationUpCopy = JSON.parse(JSON.stringify(configurationUp));
      let configurationMiddleCopy = JSON.parse(
        JSON.stringify(configurationMiddle)
      );
      let configurationDownCopy = JSON.parse(JSON.stringify(configurationDown));

      this.configurationUpperBack = JSON.parse(
        JSON.stringify(configurationUpCopy.layoutDetailsDtos)
      );
      this.configurationMiddleBack = JSON.parse(
        JSON.stringify(configurationMiddleCopy.layoutDetailsDtos)
      );
      this.configurationDownBack = JSON.parse(
        JSON.stringify(configurationDownCopy.layoutDetailsDtos)
      );

      configurationMiddleCopy.layoutDetailsDtos.push(this.tableOperate);
      configurationDownCopy.layoutDetailsDtos.push(this.tableOperate);

      this.configurationUp = configurationUpCopy.layoutDetailsDtos;
      this.configurationMiddle = configurationMiddleCopy.layoutDetailsDtos;
      this.configurationDown = configurationDownCopy.layoutDetailsDtos;

      this.initTableInputParams(this.configurationMiddle);
      this.initTableInputParams(this.configurationDown);

      this.configurationArr = [
        configurationUp,
        configurationMiddle,
        configurationDown
      ];

      getSelectData(this.configurationUp);
      getSelectData(this.configurationMiddle);
      if (!this.postData.add) {
        getSelectData(this.configurationDown, { id: this.postData.id });
      }
    },
    /**
     * validate_rules格式化
     */
    formatRules(arr = []) {
      arr.map(item => {
        item.validateRules = this.isJSON(item.validateRules)
          ? JSON.parse(item.validateRules)
          : item.validateRules;
      });
    },

    /**
     * 判断是否为json对象
     */
    isJSON(str) {
      try {
        JSON.parse(str);
        return true;
      } catch (e) {
        return false;
      }
    },
    // emit
    isRemindChange() {
      if (!this.postData.add) {
        planRemind(this.postData.id);
      }
    },
    isLinkChange() {
      if (!this.postData.add) {
        planLink(this.postData.id);
      }
    },
    isAutoChange() {
      if (!this.postData.add) {
        planAuto(this.postData.id);
      }
    },
    // 保养项目删除
    formMiddleClick(row, handleType, index) {
      if (handleType == "delete") {
        if (row.id) {
          this.delList.push(row.id);
        }
        this.maintenancePlanDetailsDtoList.content.splice(index, 1);
      }
    },
    async tableVisibleChange(val, index, rowIndex) {
      if (this.configurationDown[index].fieldName === "resourceDetailsId") {
        const res = await getApiData("/acl/combo/maintenanceProject", {
          id: this.form.id
        }).catch(err => console.log(err));
        this.configurationDown[index].dataSource = res.data.content;
        this.configurationDown[index].dataSourceCopy = res.data.content;
      }
    },
    // 配件删除
    formDownClick(row, handleType, index) {
      if (handleType == "delete") {
        if (row.id) {
          this.accessoriesDelList.push(row.id);
        }
        this.accessoriesTableData.content.splice(index, 1);
      }
    },

    // newtWork
    async planSave(data) {
      this.toNull(data);
      const res = await planSave(data);
      if (res.success) {
        this.$message({
          message: "保存成功！",
          type: "success"
        });
        this.queryDeatil(res.data.content.id);
      }
    },
    // 分类布局
    groupLayout(layout) {
      let newObj = {};
      layout.forEach(item => {
        newObj[item.layoutId] = newObj[item.layoutId] || [];
        newObj[item.layoutId].push(item);
      });
      let layout1003 = newObj["1003"];

      let layout1020 = newObj["1020"];
      return [layout1003, layout1020];
    },
    toNull(obj) {
      function fn(params) {
        for (let key in params) {
          console.log(returnType(key), "returnType(key)");
          if (
            (returnType(params[key]) === "[object String]" &&
              params[key] === "") ||
            returnType(params[key]) === "[object Undefined]"
          ) {
            params[key] = null;
          } else if (
            returnType(params[key]) === "[object Array]" &&
            params[key].length < 1
          ) {
            params[key] = [];
          } else if (
            returnType(params[key]) === "[object Array]" &&
            params[key].length
          ) {
            params[key].forEach(item => {
              fn(item);
            });
          }
        }
      }
      fn(obj);
    }
  }
};
</script>
