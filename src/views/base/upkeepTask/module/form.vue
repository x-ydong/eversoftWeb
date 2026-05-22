<template>
  <div style="width: 100%; padding: 10px 20px">
    <!-- @chooseDialog="handleChooseDialog" @selectChange="formSelectChange" -->
    <div>
      <AdvancedForm
        ref="formUpper"
        :formName="'formUpper'"
        :configuration="configurationUpper"
        :delivery-button-show="false"
      />
    </div>
    <div style="margin-top: 10px">
      <template v-for="item in add.buttonList">
        <el-button
          v-if="item.status.includes(state)"
          :key="item.text"
          size="small"
          :type="item.col"
          @click="handBtnClick(item.type)"
          >{{ item.text }}</el-button
        >
      </template>
    </div>
    <Stamp v-if="showAllStamp" />
    <div>
      <AdvancedForm
        ref="formMiddle"
        :configuration="configurationMiddle"
        :hide-page="true"
        :table-height="300"
        :min-height="300"
        :table-data="maintenanceTaskDetailsDtoList"
        @tableBtnClick="middleTableBtnClick"
        @row_change="handleTableRowChange"
      />
    </div>
    <div>
      <AdvancedForm
        ref="formDown"
        :hide-page="true"
        :form-name="'formDown'"
        :configuration="configurationDown"
        :table-data="accessoriesTableData"
        :table-height="550"
        :min-height="400"
        @tableBtnClick="accessoriesDel"
        @tableVisibleChange="tableVisibleChange"
        @row_change="handleRowChange"
      />
    </div>
    <div class="footer">
      <!-- <div  class="item" style="margin-right: 30px;">
        <span class="tit">开单人：</span>
        <span class="content"></span>
      </div> -->
      <div class="item">
        <span class="tit">审核人：</span>
        <span class="content">{{ form.reviewPeople }}</span>
      </div>
    </div>
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm";
import ColumnConfig from "@/components/ColumnConfig";
import { iframeLocation, returnType } from "@/utils/index.js";
import {
  planSave,
  planGet,
  planRemind,
  planReview,
  planUnreview,
  TaskFinishe,
} from "@/api/base/upkeepTask";
import bus from "@/utils/bus";
import Stamp from "@/components/Stamp";
import {
  formatDatetime,
  findConfig,
  getSelectData,
  numberToUpper,
  getApiData,
} from "@/utils/configuration.js";
import { queryDoc, layoutGet, updateDoc } from "@/api/login";
import { rmSync } from "fs";
import Material from "@/components/material";
import MaterialRange from "@/components/MaterialRange";
export default {
  components: {
    AdvancedForm,
    Stamp,
  },
  watch: {
    configurationUpper: {
      handler(newVal) {
        // 回显单据类型
        if (!this.id) {
          if (!this.postData.add) {
            this.queryDeatil(this.postData.id);
          }
        }
      },
      deep: true,
      immediate: true,
    },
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
  data() {
    return {
      state: "SAVED",
      showAllStamp: false,
      tableInputField: {},
      multiple: true,
      add: {
        buttonList: [
          {
            col: "primary",
            type: "add",
            text: "添加",
            status: ["SAVED"],
          },
          {
            col: "primary",
            type: "accessories",
            text: "导入物料",
            status: ["SAVED"],
          },
          {
            col: "primary",
            type: "save",
            text: "保存",
            status: ["SAVED"],
          },
          {
            col: "warning",
            type: "review",
            text: "审核",
            status: ["SAVED"],
          },
          {
            col: "warning",
            type: "unreview",
            text: "反审核",
            status: ["REVIEWED"],
          },
          // {
          //   col: "primary",
          //   type: "unreview",
          //   text: "反审核",
          //   status: ["REVIEWED"],
          // },
          {
            col: "primary",
            type: "edit_column",
            text: "编辑栏",
            status: ["SAVED", "REVIEWED", "FINISHED", "DELETED"],
          },
        ],
      },
      footerList: [
        { label: "制单人:", value: "", key: "createPeople" },
        { label: "制单时间:", value: "", key: "gmtCreate" },
        { label: "提交生产人:", value: "", key: "submitPeople" },
        { label: "提交生产时间:", value: "", key: "submitTime" },
        { label: "审核人:", value: "", key: "reviewPeople" },
        { label: "审核时间:", value: "", key: "reviewTime" },
      ],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 200,
        visible: true,
        buttonData: [
          {
            type: "primary",
            icon: "el-icon-circle-check",
            handleType: "Finish",
            text: "完成",
            status: ["REVIEWED"],
          },
          {
            type: "danger",
            icon: "el-icon-delete",
            handleType: "delete",
            text: "删除",
            status: ["SAVED"],
          },
        ],
      },
      tableOperate1: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 200,
        visible: true,
        buttonData: [
          {
            type: "danger",
            icon: "el-icon-delete",
            handleType: "delete",
            text: "删除",
            status: ["SAVED"],
          },
        ],
      },
      // ------------
      form: {},
      // 保养项目
      delList: [],
      // 配件
      accessoriesDelList: [],

      //* *******
      maintenanceTaskDetailsDtoList: { content: [] },
      accessoriesTableData: { content: [] },
      configurationArr: [],
      configurationUpper: [],
      configurationMiddle: [],
      configurationDown: [],

      configurationUpperBack: [],
      configurationMiddleBack: [],
      configurationDownBack: [],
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
    bus.$off("docIdRefresh");
    bus.$off("refreshTableData");
    bus.$off("reception");
  },
  mounted() {
    // if (!this.postData.add) {
    //   this.queryDeatil(this.postData.id);
    // }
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
    handleTableRowChange(row, fieldName, index, tableData) {
      switch (fieldName) {
        case "isFinish":
          if (this.state === "SAVED") {
            row.isFinish = false;
            this.$message({
              message: "请先审核！",
              type: "warning",
            });
          }
          break;
      }
    },
    // 初始化表单数据防止跳焦
    initTableInputParams(configuration) {
      configuration.forEach((item) => {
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
          selectedList.forEach((item) => {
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
              batchNo: item.batchNo ? item.batchNo : "",
            };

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
      if (id) {
        const res = await planGet(id);
        if (res.success) {
          this.state = res.data.content.state;
          this.showAllStamp = res.data.content.state === "DELETED";

          const fromData = res.data.content;

          this.$refs["formUpper"].copyFromData(fromData);

          this.maintenanceTaskDetailsDtoList.content =
            res.data.content.maintenanceTaskDetailsDtoList;
          this.accessoriesTableData.content =
            res.data.content.accessoriesDtoList;
          this.form = fromData;
          if (res.data.content.state != "SAVED") {
            this.initComponentEdit();
          } else {
            this.resetComponentEdit();
          }
        }
      }
      //
    },
    handBtnClick(type) {
      switch (type) {
        case "add":
          this.handClickAdd();
          break;
        case "accessories":
          this.addAccessories();
          break;
        case "review":
          this.handClickReviewed();
          break;
        case "unreview":
          this.handClickUnreview();
          break;
        case "save":
          this.handClickSave();
          break;
        case "edit_column":
          this.editRow();
          break;
      }
    },
    // 完成
    async handClickFinishe(id) {
      const res = await TaskFinishe(id).catch((err) => console.log(err));
      if (res.success) {
        this.state = res.data.content.state;
        const fromData = res.data.content;
        this.$refs["formUpper"].copyFromData(fromData);

        this.maintenanceTaskDetailsDtoList.content =
          res.data.content.maintenanceTaskDetailsDtoList;
        this.accessoriesTableData.content = res.data.content.accessoriesDtoList;
        this.form = fromData;
        if (res.data.content.state != "SAVED") {
          this.initComponentEdit();
        }
        this.$message({
          message: "完工成功！",
          type: "success",
        });
      }
    },
    // 导入配件
    addAccessories() {
      this.layerId = this.$layer.iframe({
        content: {
          content: MaterialRange,
          parent: this,
          data: { machineId: this.postData.id },
        },
        area: ["530px", "180px"],
        title: "物料范围选择",
        shade: false,
        shadeClose: false,
        offset: iframeLocation(530, 180),
        maxmin: false, // 开启最大化最小化
        resize: false, // 允许拉伸
      });
      return;
      this.multiple = true;
      // 拿对应的dialog数据
      this.layerId = this.$layer.iframe({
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
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
    // 审核
    handClickReviewed() {
      this.planReview(this.form);
    },
    //反审核
    async handClickUnreview() {
      const res = await planUnreview(this.form.id);
      if (res.success) {
        this.$message({
          message: "反审核成功！",
          type: "success",
        });
        this.queryDeatil(res.data.content.id);
      }
    },
    // 保存
    handClickSave() {
      const validMiddle = this.$refs["formMiddle"].validateFormData();
      const validUpper = this.$refs["formUpper"].validateFormData();
      const validDown = this.$refs["formDown"].validateFormData();
      if (validMiddle && validUpper && validDown) {
        const formUpper = this.$refs["formUpper"].returnFormData();
        const form = Object.assign({}, this.form, formUpper);
        let detail = "";
        let people = "";
        let project = "";
        let peopleArr = [];
        this.configurationMiddle.forEach((item) => {
          if (item.fieldName == "peopleId") {
            peopleArr = item.dataSource;
          }
        });

        this.maintenanceTaskDetailsDtoList.content.forEach((item) => {
          peopleArr.forEach((i) => {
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
        form.maintenanceTaskDetailsDtoList =
          this.maintenanceTaskDetailsDtoList.content;
        form.accessoriesDtoList = this.accessoriesTableData.content;
        form.delList = this.delList;
        form.accessoriesDtoDelList = this.accessoriesDelList;
        this.planSave(form);
      } else {
        this.$message.warning("请输入必填项");
        return false;
      }
    },
    // 添加
    handClickAdd() {
      const obj = {};
      this.configurationMiddle.forEach((item) => {
        obj[item.fieldName] = "";
      });
      this.maintenanceTaskDetailsDtoList.content.push(obj);
    },
    // 编辑列
    editRow() {
      this.$layer.iframe({
        content: {
          content: ColumnConfig,
          parent: this,
          data: {
            formData: this.configurationArr,
          },
        },
        area: ["900px", "650px"],
        title: "栏目设置",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(900, 650),
      });
    },
    // 布局
    async hanleLayoutData() {
      const configurationUpper = findConfig("1012");
      let configurationMiddle; // 1013
      let configurationDown; // 1020 = findConfig('1020')
      let Docid = this.postData.add ? "" : this.postData.id;
      this.$store.commit("SET_DOC_ID", {
        isAdd: this.postData.add,
        docId: Docid || "",
        layoutMiddle: "1013",
        layoutDown: "1020",
      });
      const res1 = await queryDoc(Docid, 1013);
      const res2 = await queryDoc(Docid, 1020);

      if (!res1.success || !res1.data.content) {
        const res = await layoutGet(1013);
        this.formatRules(res.data.content.layoutDetailsDtos);
        configurationMiddle = res.data.content;
      } else {
        const Res = res1.data.content;
        this.formatRules(Res.layoutDetailsDtos);
        configurationMiddle = res1.data.content;
      }

      if (!res2.success || !res2.data.content) {
        const res = await layoutGet(1020);
        this.formatRules(res.data.content.layoutDetailsDtos);
        configurationDown = res.data.content;
      } else {
        const Res = res2.data.content;
        this.formatRules(Res.layoutDetailsDtos);
        configurationDown = res2.data.content;
      }

      const configurationUpperCopy = JSON.parse(
        JSON.stringify(configurationUpper)
      );
      const configurationMiddleCopy = JSON.parse(
        JSON.stringify(configurationMiddle)
      );
      const configurationDownCopy = JSON.parse(
        JSON.stringify(configurationDown)
      );

      this.configurationUpperBack = JSON.parse(
        JSON.stringify(configurationUpperCopy.layoutDetailsDtos)
      );
      this.configurationMiddleBack = JSON.parse(
        JSON.stringify(configurationMiddleCopy.layoutDetailsDtos)
      );
      this.configurationDownBack = JSON.parse(
        JSON.stringify(configurationDownCopy.layoutDetailsDtos)
      );

      configurationMiddleCopy.layoutDetailsDtos.push(this.tableOperate);
      configurationDownCopy.layoutDetailsDtos.push(this.tableOperate1);

      this.configurationUpper = configurationUpperCopy.layoutDetailsDtos;
      this.configurationMiddle = configurationMiddleCopy.layoutDetailsDtos;
      this.configurationDown = configurationDownCopy.layoutDetailsDtos;

      this.initTableInputParams(this.configurationMiddle);
      this.initTableInputParams(this.configurationDown);

      this.configurationArr = [
        configurationUpper,
        configurationMiddle,
        configurationDown,
      ];
      // console.log(this.configurationUpper, "this.configurationMiddle");
      await getSelectData(this.configurationMiddle);
      if (!this.postData.add) {
        getSelectData(this.configurationDown, { id: this.postData.id });
      }
    },
    // emit
    isRemindChange() {
      if (!this.postData.add) {
        planRemind(this.postData.id);
      }
    },
    // 保养项目删除
    middleTableBtnClick(row, handleType, index) {
      if (this.state === "REVIEWED") {
        if (handleType == "Finish") {
          if (row.isFinish) {
            console.log(111);
            this.$message({
              message: "该单据已经完工请勿重复完工！",
              type: "warning",
            });
            return;
          } else {
            this.handClickFinishe(row.id);
          }
        }
        return;
      } else if (this.state === "FINISHED" || this.state === "DELETED") {
        return;
      } else {
        if (handleType == "Finish") {
          this.$message({
            message: "请先审核！",
            type: "warning",
          });
        }
        if (handleType == "delete") {
          if (row.id) {
            this.delList.push(row.id);
          }
          this.maintenanceTaskDetailsDtoList.content.splice(index, 1);
        }
      }
      // console.log(row);
    },
    // 配件删除
    accessoriesDel(row, handleType, index) {
      if (this.state === "REVIEWED") {
        return;
      }
      if (handleType == "delete") {
        if (row.id) {
          this.accessoriesDelList.push(row.id);
        }
        this.accessoriesTableData.content.splice(index, 1);
      }
    },
    async tableVisibleChange(val, index, rowIndex) {
      if (this.configurationDown[index].fieldName === "resourceDetailsId") {
        const res = await getApiData("/acl/combo/maintenanceProject", {
          id: this.form.id,
        }).catch((err) => console.log(err));
        this.configurationDown[index].dataSource = res.data.content;
        this.configurationDown[index].dataSourceCopy = res.data.content;
      }
    },
    // 设置类型为不可编辑(查看弹窗中)
    initComponentEdit() {
      this.updateComponentEditStatus(this.configurationUpper);
      this.updateComponentEditStatus(this.configurationMiddle);
      this.updateComponentEditStatus(this.configurationDown);
    },
    updateComponentEditStatus(configuration) {
      configuration.forEach((item) => {
        item["readonly"] = true;
        if (
          item["inputType"] != "select" &&
          item["inputType"] != "operate" &&
          item["inputType"] != "checkbox"
        ) {
          item["inputType"] = "text";
        }
      });
    },
    // 重置
    resetComponentEdit() {
      this.resetUpdateComponentEditStatus(
        this.configurationUpper,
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
      configuration.forEach((item) => {
        configurationBak.forEach((item2) => {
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
    // newtWork
    async planSave(data) {
      this.toNull(data);
      this.$set(data, "type", "新建");
      const res = await planSave(data);
      if (res.success) {
        this.$message({
          message: "保存成功！",
          type: "success",
        });
        this.queryDeatil(res.data.content.id);
      }
    },
    async planReview(data) {
      const res = await planReview(data);
      if (res.success) {
        this.$message({
          message: "审核成功！",
          type: "success",
        });
        this.queryDeatil(res.data.content.id);
      }
    },
    // 分类布局
    groupLayout(layout) {
      const newObj = {};
      layout.forEach((item) => {
        newObj[item.layoutId] = newObj[item.layoutId] || [];
        newObj[item.layoutId].push(item);
      });
      // console.log(newObj);
      const layout1013 = newObj["1003"];
      const layout1020 = newObj["1020"];

      return [layout1013, layout1020 || []];
    },
    toNull(obj) {
      function fn(params) {
        for (let key in params) {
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
            params[key].forEach((item) => {
              fn(item);
            });
          }
        }
      }
      fn(obj);
    },

    /**
     * validate_rules格式化
     */
    formatRules(arr = []) {
      arr.map((item) => {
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
  },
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
