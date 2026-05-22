<template>
  <div class="app-container">
    <div class="add">
      <!-- <div class="documents-title">物流公司</div> -->
      <!-- 客户 -->
      <AdvancedForm
        ref="formUpper"
        :formName="'formUpper'"
        :configuration="add.configurationUpper"
        :deliveryButtonData="add.buttonData"
        :deliveryButtonShow="add.buttonShow"
        @chooseDialog="handleChooseDialog"
      />
      <div style="position: relative">
        <div class="material">
          <div class="btns">
            <el-button
              style="margin: 5px"
              type="primary"
              plain
              v-if="activeName == 'first'"
              size="mini"
              @click="handleBtnClick('driver')"
              >新增司机</el-button
            >
            <el-button
              style="margin: 5px"
              type="primary"
              plain
              v-if="activeName == 'second'"
              size="mini"
              @click="handleBtnClick('car')"
              >新增车辆</el-button
            >
          </div>
        </div>
        <el-tabs v-model="activeName">
          <el-tab-pane label="司机信息" name="first">
            <AdvancedForm
              @tableBtnClick="tableBtnClick"
              :formName="'formLeft'"
              :configuration="add.configurationLeft"
              :tableData="tableDriverData"
              @cell_change="handleTableChange"
              @row_change="handleTableRowChange"
              :hidePage="true"
              :tableHeight="550"
              :minHeight="400"
            />
          </el-tab-pane>
          <el-tab-pane label="车辆信息" name="second">
            <AdvancedForm
              @tableBtnClick="tableBtnClick"
              :formName="'formRight'"
              :configuration="add.configurationRight"
              :tableData="tableCarData"
              @cell_change="handleTableChange"
              @row_change="handleTableRowChange"
              :hidePage="true"
              :tableHeight="550"
              :minHeight="400"
            />
          </el-tab-pane>
        </el-tabs>
      </div>
      <!-- <el-divider></el-divider> -->
      <div class="buttons">
        <template v-for="(item, index) in add.buttonList">
          <el-button
            :loading="item.btnLoading"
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
  </div>
</template>

<script>
import * as companyApi from "@/api/logistics/company.js";
import AdvancedForm from "@/components/AdvancedForm";
import ColumnConfig from "@/components/ColumnConfig";
import {
  findConfig,
  numberToUpper,
  getSelectData,
} from "@/utils/configuration.js";
import bus from "@/utils/bus";
export default {
  name: "AddReviewOrder",
  components: {
    AdvancedForm,
  },
  props: {
    pageType: {
      type: String,
      default: "",
    },
    dataId: {
      type: String,
      default: "",
    },
    layerid: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      activeName: "first",
      id: "",
      state: "SAVED",
      add: {
        buttonList: [
          {
            col: "primary",
            type: "save",
            text: "保存",
            btnLoading: false,
          },
          {
            col: "primary",
            type: "close",
            text: "关闭",
          },
          {
            col: "warning",
            type: "edit_column",
            text: "编辑列",
          },
        ],
        buttonData: [],
        configurationUpperBak: [],
        configurationLeftBak: [],
        configurationRightBak: [],
        configurationUpper: [],
        configurationLeft: [],
        configurationRight: [],
        buttonShow: false,
      },
      tableCarData: {
        content: [],
      },
      tableDriverData: {
        content: [],
      },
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
            handleType: "deleteDriver",
            text: "删除",
          },
        ],
      },
      tableOperate2: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 100,
        visible: true,
        buttonData: [
          {
            type: "text",
            icon: "el-icon-delete",
            handleType: "deleteCar",
            text: "删除",
          },
        ],
      },
      emptyColumn: {
        visible: true,
      },
      extendParams: {},
      tableInputField: {},
      totalAmount: 0,
      delCarDtoList: [],
      delDriverDtoList: [],
      configurationArr: [],
    };
  },
  computed: {
    totalAmountUppercase() {
      return numberToUpper(this.totalAmount);
    },
  },
  created() {
    this.id = this.dataId;
    // 初始化数据
    this.initFormTableData();
    bus.$on("refresh", this.layoutRefresh);
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("refresh");
  },
  mounted() {
    this.hanleLayoutData_add();
    getSelectData(this.add.configurationUpper);
    getSelectData(this.add.configurationLeft);
  },
  watch: {},
  methods: {
    // 查询初始化数据
    initFormTableData() {
      if (this.id) {
        let params = { id: this.id };
        companyApi
          .logisticsGetById(params)
          .then((res) => {
            if (res.success) {
              const fromData = res.data.content;
              this.state = fromData.state;
              this.$refs["formUpper"].copyFromData(fromData);
              // 数据表格回显
              this.tableCarData.content = [];
              this.tableDriverData.content = [];
              this.delDriverDtoList = [];
              this.delCarDtoList = [];
              fromData.driverDtoList.forEach((item) => {
                this.tableMergeParams(item);
                this.tableDriverData.content.push(item);
              });
              fromData.carDtoList.forEach((item) => {
                this.tableMergeParams(item);
                this.tableCarData.content.push(item);
              });
              // if (fromData.state != "SAVED") {
              //   this.initComponentEdit()
              //   // 表格数据操作回显操作处理,禁止删除操作列
              //   if (
              //     this.add.configurationLeftBak.length <
              //     this.add.configurationLeft.length
              //   ) {
              //     this.add.configurationLeft.splice(
              //       this.add.configurationLeft.length - 1,
              //       1
              //     )
              //   }
              // } else {
              // 重置表单状态
              this.resetForm();
              // 释放操作按钮
              if (
                this.add.configurationLeftBak.length ==
                this.add.configurationLeft.length
              ) {
                this.add.configurationLeft.push(this.tableOperate);
              }
              // 释放操作按钮
              if (
                this.add.configurationRightBak.length ==
                this.add.configurationRight.length
              ) {
                this.add.configurationRight.push(this.tableOperate2);
              }
              // }
            }
          })
          .catch(() => {});
      }
    },
    // 合并补全默认的表格表单对象key
    tableMergeParams(item) {
      return Object.assign({}, this.tableInputField, item);
    },
    resetForm() {
      this.resetComponentEdit();
    },
    // 重置组件编辑状态
    resetComponentEdit() {
      this.resetUpdateComponentEditStatus(
        this.add.configurationUpper,
        this.add.configurationUpperBak
      );
      this.resetUpdateComponentEditStatus(
        this.add.configurationLeft,
        this.add.configurationLeftBak
      );
      this.resetUpdateComponentEditStatus(
        this.add.configurationRight,
        this.add.configurationRightBak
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
          }
          // item['readonly'] = true
        });
      });
    },
    /**
     * 赋值操作人
     */
    operateContent(fromData) {
      this.operateObj.createPeople = fromData.createPeople;
      this.operateObj.gmtCreate = fromData.gmtCreate;
      this.operateObj.reviewPeople = fromData.reviewPeople;
      this.operateObj.reviewTime = fromData.reviewTime;
    },
    // 不可编辑
    initComponentEdit() {
      this.updateComponentEditStatus(this.add.configurationUpper);
      this.updateComponentEditStatus(this.add.configurationLeft);
      this.updateComponentEditStatus(this.add.configurationRight);
    },
    updateComponentEditStatus(configuration) {
      configuration.forEach((item) => {
        item["readonly"] = true;
        // item['inputType'] = 'text'
      });
    },
    /**
     * 提交公共校验
     */
    commonValid() {
      const validUpper = this.$refs["formUpper"].validateFormData();
      // 保底必填参数校验
      // const formUpperData = this.$refs["formUpper"].returnFormData()
      // if (!formUpperData.supplierName) {
      //   this.showMessage("警告", "未选择供应商", "warning")
      //   return false
      // }
      // 表格数据校验
      // if (this.tableCarData.content.length == 0) {
      //   this.showMessage("警告", "未导入物料数据", "warning")
      //   return false
      // }
      // 表格数据校验
      let detailValid = true;
      if (this.tableDriverData.content.length > 0) {
        this.tableDriverData.content.forEach((item) => {
          if (detailValid == false) {
            return;
          }
          if (!item.name) {
            this.showMessage("警告", "姓名必填", "warning");
            detailValid = false;
            return;
          }
          if (!item.gender) {
            this.showMessage("警告", "性别必填", "warning");
            detailValid = false;
            return;
          }
          if (!item.age) {
            this.showMessage("警告", "年龄必填", "warning");
            detailValid = false;
            return;
          }
          if (!item.drivingAge) {
            this.showMessage("警告", "驾龄必填", "warning");
            detailValid = false;
            return;
          }
          if (!item.drivingLicense) {
            this.showMessage("警告", "驾照必填", "warning");
            detailValid = false;
            return;
          }
          if (!item.tel) {
            this.showMessage("警告", "电话必填", "warning");
            detailValid = false;
            return;
          }
        });
      }
      if (this.tableCarData.content.length > 0) {
        this.tableCarData.content.forEach((item) => {
          if (detailValid == false) {
            return;
          }
          if (!item.name) {
            this.showMessage("警告", "名称必填", "warning");
            detailValid = false;
            return;
          }
          if (!item.code) {
            this.showMessage("警告", "车牌号必填", "warning");
            detailValid = false;
            return;
          }
        });
      }
      if (validUpper && detailValid) {
        return true;
      }
      return false;
    },
    commonMergeParams() {
      if (this.commonValid()) {
        const formUpperData = this.$refs["formUpper"].returnFormData();
        let params = Object.assign({}, formUpperData, this.extendParams);
        params["driverDtoList"] = this.tableDriverData.content;
        params["carDtoList"] = this.tableCarData.content;
        params["id"] = this.id;
        params["delDriverDtoList"] = this.delDriverDtoList;
        params["delCarDtoList"] = this.delCarDtoList;
        params["state"] = this.state;
        return params;
      }
      return null;
    },
    stateLoading(type, state = true) {
      this.add.buttonList.some((v) => {
        if (v.type == type) {
          v.btnLoading = state;
        }
      });
    },
    /**
     *按钮列表click事件
     */
    handleClickSave(val) {
      this.stateLoading(val);

      const params = this.commonMergeParams();
      if (params == null) {
        this.stateLoading(val, false);

        return;
      }
      companyApi
        .logisticsSave(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.stateLoading(val, false);

            this.$message.success("保存成功！");
            // 初始化数据
            this.initFormTableData();
          }else{
            this.stateLoading(val, false);
          }
        })
        .catch(() => {
          this.stateLoading(val, false);
        });
    },
    /**
     *按钮click事件
     */
    handleBtnClick(val) {
      switch (val) {
        case "save":
          this.handleClickSave(val);
          break;
        case "close":
          this.$layer.close(this.layerid);
          bus.$emit("refreshTableData");
          break;
        case "edit_column":
          this.columnConfig();
          break;
        case "driver":
          this.addDriver();
          break;
        case "car":
          this.addCar();
          break;
      }
    },
    addDriver() {
      this.tableDriverData.content.push({
        name: "",
        gender: "",
        age: "",
        drivingAge: "",
        drivingLicense: "",
        tel: "",
      });
    },
    addCar() {
      this.tableCarData.content.push({
        name: "",
        code: "",
        carType: "",
        maxLoad: "",
        box: "",
        length: "",
        width: "",
        height: "",
        capacity: "",
      });
    },
    /**
     * tabclick
     */
    handleClick() {},
    /**
     * 新增订单-自定义布局数据处理
     */
    hanleLayoutData_add() {
      //原始数据
      const formDataUpperConfig = findConfig("753");
      const tableDataLeftConfig = findConfig("754");
      const tableDataRightConfig = findConfig("755");
      //构造编辑列数组
      this.configurationArr = [
        formDataUpperConfig,
        tableDataLeftConfig,
        tableDataRightConfig,
      ];
      //处理后数据(select数据+操作项添加)
      let formDataUpperConfigCopy = JSON.parse(
        JSON.stringify(formDataUpperConfig)
      );
      let tableDataLeftConfigCopy = JSON.parse(
        JSON.stringify(tableDataLeftConfig)
      );
      let tableDataRightConfigCopy = JSON.parse(
        JSON.stringify(tableDataRightConfig)
      );
      tableDataLeftConfigCopy.layoutDetailsDtos.push(this.emptyColumn);
      tableDataRightConfigCopy.layoutDetailsDtos.push(this.emptyColumn);
      // 备份布局配置
      this.add.configurationUpperBak = JSON.parse(
        JSON.stringify(formDataUpperConfigCopy.layoutDetailsDtos)
      );
      this.add.configurationLeftBak = JSON.parse(
        JSON.stringify(tableDataLeftConfigCopy.layoutDetailsDtos)
      );
      this.add.configurationRightBak = JSON.parse(
        JSON.stringify(tableDataRightConfigCopy.layoutDetailsDtos)
      );
      tableDataLeftConfigCopy.layoutDetailsDtos.push(this.tableOperate);
      tableDataRightConfigCopy.layoutDetailsDtos.push(this.tableOperate2);
      this.add.configurationUpper = formDataUpperConfigCopy.layoutDetailsDtos;
      this.add.configurationLeft = tableDataLeftConfigCopy.layoutDetailsDtos;
      this.add.configurationRight = tableDataRightConfigCopy.layoutDetailsDtos;
      this.initTableInputParams(this.add.configurationLeft);
    },
    /**
     * 编辑列后的更新
     */
    layoutRefresh() {
      this.hanleLayoutData_add();
      //拿下拉数据
      getSelectData(this.add.configurationUpper);
      // 根据单据状态重新渲染
      this.initFormTableData();
    },
    initTableInputParams(configuration) {
      configuration.forEach((item) => {
        if (item["inputType"] != "operate" && item["inputType"] != "text") {
          this.tableInputField[item.fieldName] = "";
        }
      });
    },
    /**
     * 编辑列/表单
     */
    columnConfig() {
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
        maxmin: true, //开启最大化最小化
        minBtnOnly: true, //默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
      });
    },
    /**
     * handleChooseDialog
     */
    handleChooseDialog(val) {},
    /**
     * 修改table单元格
     */
    handleTableChange(val, tableData) {},
    handleTableRowChange(row, fieldName, index, tableData) {},
    initDefaultVal(fieldName, item) {
      if (!item[fieldName]) {
        item[fieldName] = 0;
      }
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType, index) {
      // 删除
      switch (handleType) {
        case "deleteDriver":
          this.handleDeleteDriver(row, index);
          break;
        case "deleteCar":
          this.handleDeleteCar(row, index);
          break;
      }
    },
    // 表格删除
    handleDeleteDriver(row, index) {
      if (row.id) {
        this.delDriverDtoList.push(row.id);
      }
      this.tableDriverData.content.splice(index, 1);
    },
    // 表格删除
    handleDeleteCar(row, index) {
      if (row.id) {
        this.delCarDtoList.push(row.id);
      }
      this.tableCarData.content.splice(index, 1);
    },
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type,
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
</style>
