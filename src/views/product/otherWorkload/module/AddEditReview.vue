<template>
  <div class="app-container">
    <div class="add">
      <stamp v-if="state == 'DELETED'" />
      <!-- 上部 -->
      <AdvancedForm
        ref="formUpper"
        :form-name="'formUpper'"
        :isCustomSelect="true"
        :configuration="add.configurationUpper"
        :delivery-button-data="add.buttonData"
        :delivery-button-show="add.buttonShow"
        @chooseDialog="handleChooseDialog"
        @inputChange="inputChange"
        @selectChange="formSelectChange"
        @dateChange="dateChange"
      />
      <el-divider />
      <div class="buttons">
        <template v-for="(item, index) in add.buttonList">
          <el-button
            :loading="item.btnLoading"
            v-if="item.status.includes(state)"
            :key="index"
            style="margin-top: 5px"
            :type="item.col"
            size="mini"
            @click="handleBtnClick(item.type)"
            >{{ item.text }}
          </el-button>
        </template>
      </div>
    </div>
  </div>
</template>

<script>
import { accMul } from "@/utils/math";
import crudApi from "@/api/production/otherWorkload";
import { initData } from "@/api/data";
import AdvancedForm from "@/components/AdvancedForm";
import ChooseClientSupplier from "@/components/ChooseClientSupplier";
import { findConfig } from "@/utils/configuration.js";
import bus from "@/utils/bus";
import ColumnConfig from "@/components/ColumnConfig";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import importWork from "./importWork";
export default {
  name: "AddEditReview",
  components: {
    AdvancedForm,
    ChooseClientSupplier,
  },
  props: {
    id: {
      type: String,
      default: "",
    },
    layerid: {
      type: String,
      default: "",
    },
    oprate: {
      type: String,
      default: "",
    },
    workGroup: {
      type: String,
      default: "PREPRESS",
    },
    workId: {
      type: String,
      default: "",
    },
    workCode: {
      type: String,
      default: "",
    },
    prodName:{
      type: String,
      default: "",
    },
    prodId:{
      type: String,
      default: "",
    }
  },
  data() {
    return {
      layerId: "",
      state: "SAVED",
      add: {
        buttonList: [
          {
            col: "primary",
            type: "save",
            text: "保存",
            btnLoading: false,
            status: ["SAVED"],
            btnPermission: ["otherWorkload:save"],
          },
          {
            col: "warning",
            type: "audit",
            text: "审核",
            btnLoading: false,
            status: ["SAVED"],
            btnPermission: ["otherWorkload:review"],
          },
          {
            col: "warning",
            type: "unreview",
            text: "反审核",
            status: ["FINISHED", "REVIEWED"],
            btnPermission: ["otherWorkload:unreview"],
          },
          {
            col: "primary",
            type: "close",
            text: "关闭",
            status: ["SAVED", "REVIEWED", "FINISHED", "DELETED"],
          },
          {
            col: "warning",
            type: "edit_column",
            text: "编辑列",
            status: ["SAVED", "REVIEWED", "FINISHED", "DELETED"],
          },
        ],
        buttonData: [],
        configurationUpperBak: [],
        configurationUpper: [],
        buttonShow: false,
      },
      extendParams: {},
      configurationArr: [],
      beginTime: null,
      endTime: null,
    };
  },
  created() {
    // 单据选择
    bus.$on("selectWorkData", this.selectWorkData);
    bus.$on("refresh", this.layoutRefresh);
  },
  destroyed() {
    // 关闭bus时间监听，防止事件多次注册，回调异常
    bus.$off("selectWorkData");
    bus.$off("refresh");
  },
  mounted() {
    this.hanleLayoutData_add();
  },
  methods: {
    // 查询初始化数据
    initFormTableData() {
      if (this.id) {
        crudApi
          .queryOne(this.id)
          .then((res) => {
            if (res.success) {
              const fromData = res.data.content;
              fromData.workType = fromData.workType + "";
              this.state = fromData.state;
              this.$refs["formUpper"].copyFromData(fromData);

              this.add.configurationUpper.some((item) => {
                if (
                  item.fieldName == "machId" ||
                  item.fieldName == "detailDtoList"
                ) {
                  this.getSelectData(item, {});
                }
              });

              if (fromData.state != "SAVED") {
                this.initComponentEdit();
              } else {
                // 重置表单状态
                this.resetForm();
              }
            }
          })
          .catch(() => {});
      }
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
    },
    resetUpdateComponentEditStatus(configuration, configurationBak) {
      configuration.forEach((item) => {
        configurationBak.forEach((item2) => {
          if (
            item.fieldName == item2.fieldName &&
            item.fieldName &&
            item2.fieldName
          ) {
            // 还原只读类型
            if (item["readonly"] != item2["readonly"]) {
              item["readonly"] = item2["readonly"];
            }
            // 还原数据显示类型
            if (item["inputType"] != item2["inputType"]) {
              item["inputType"] = item2["inputType"];
            }
          }
          // item['readonly'] = true
        });
      });
    },
    // 设置类型为不可编辑(查看弹窗中)
    initComponentEdit() {
      this.updateComponentEditStatus(this.add.configurationUpper);
    },
    updateComponentEditStatus(configuration) {
      configuration.forEach((item) => {
        if (
          item["inputType"] == "dialog" &&
          item["fieldName"] == "volumeNumber"
        ) {
          item["readonly"] = false;
        } else {
          item["readonly"] = true;
          if (
            item["inputType"] != "multi-select" &&
            item["inputType"] != "radio" &&
            item["inputType"] != "select" &&
            item["inputType"] != "operate" &&
            item["inputType"] != "checkbox"
          ) {
            item["inputType"] = "text";
          }
        }
      });
    },
    stateLoading(type, state = true) {
      this.add.buttonList.some((v) => {
        if (v.type == type) {
          v.btnLoading = state;
        }
      });
    },
    /**
     *单据保存
     */
    handleClickSave(val) {
      this.stateLoading(val);
      const params = this.commonMergeParams();
      console.log(params, "resourceType");
      if (params == null) {
        this.stateLoading(val, false);
        return;
      }
      crudApi
        .add(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.stateLoading(val, false);

            // 初始化数据
            this.initFormTableData();
            // 弹窗提示操作成功
            this.$message.success("保存成功！");
          } else {
            this.stateLoading(val, false);
          }
        })
        .catch(() => {
          this.stateLoading(val, false);
        });
    },
    /**
     * 单据审核
     */
    async handleAudit(val) {
      this.stateLoading(val);
      try {
        const res = await crudApi.review(this.id);
        if (res.success) {
          if (!this.id) {
            this.stateLoading(val, false);
            this.id = res.data.content.id;
          }
          // 初始化数据
          this.initFormTableData();
          // 弹窗提示操作成功
          this.$message.success("审核成功！");
          this.stateLoading(val, false);
        } else {
          this.stateLoading(val, false);
        }
      } catch (error) {
        this.stateLoading(val, false);
      }
    },
    /**
     * 单据反审
     */
    handleUnreview(val) {
      this.stateLoading(val);
      crudApi
        .unreview(this.id)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.stateLoading(val, false);

              this.id = res.data.content.id;
            }
            this.stateLoading(val, false);

            // 初始化数据
            this.initFormTableData();
            // 弹窗提示操作成功
            this.$message.success("反审核成功！");
          } else {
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
        case "audit":
          this.handleAudit(val);
          break;
        case "unreview":
          this.handleUnreview(val);
          break;
        case "close":
          // 关闭操作
          this.$layer.close(this.layerid);
          break;
        case "edit_column":
          this.columnConfig();
          break;
      }
    },
    /**
     * 提交公共校验
     */
    commonValid() {
      const validUpper = this.$refs["formUpper"].validateFormData();
      if (validUpper) {
        return true;
      }
      this.$message.warning("请输入必填项");
      return false;
    },
    commonMergeParams() {
      if (this.commonValid()) {
        const formUpperData = this.$refs["formUpper"].returnFormData();
        const params = Object.assign({}, formUpperData, this.extendParams);
        params["id"] = this.id;
        return params;
      }
      return null;
    },
    // 单据导入选择确定
    selectWorkData(selectedList) {
      const formData = this.$refs.formUpper.returnFormData();
      formData.workCode = selectedList[0].code;
      this.extendParams.workId = selectedList[0].id;
      formData.prodName = selectedList[0].prodName;
      formData.prodId = selectedList[0].prodId;
    },
    handleChooseDialog(val) {
      if (val == "workCode") {
        this.$layer.iframe({
          content: {
            content: importWork, // 传递的组件对象
            parent: this, // 当前的vue对象
            data: {},
          },
          shadeClose: false, // 点击遮罩是否关闭
          maxmin: true, // 开启最大化最小化
          shade: true,
          area: defaultWindowSize(),
          offset: iframeLocation(),
          title: "导入单据",
        });
      }
    },
    // 输入框改变
    inputChange(val, item) {
      if(item.fieldName == "num" || item.fieldName == "workPrice"){
        this.check_price(item.fieldName, val);
        const formData = this.$refs.formUpper.returnFormData();
        if (formData.num && formData.workPrice) {
          formData.amount = accMul(
            Number(formData.num),
            Number(formData.workPrice)
          );
        } else {
          formData.amount = 0;
        }
      }
    },
    check_price(name, num) {
      const formData = this.$refs.formUpper.returnFormData();
      var price = "" + num;
      price = price
        .replace(/[^\d.]/g, "") // 清除“数字”和“.”以外的字符
        .replace(/\.{2,}/g, ".") // 只保留第一个. 清除多余的
        .replace(".", "$#$")
        .replace(/\./g, "")
        .replace("$#$", ".")
        .replace(/^(\-)*(\d+)\.(\d\d).*$/, "$1$2.$3"); // 只能输入两个小数
      if (price.indexOf(".") < 0 && price != "") {
        // 以上已经过滤，此处控制的是如果没有小数点，首位不能为类似于 01、02的金额
        price = parseFloat(price);
      }
      formData[name] = price;
    },
    // 下拉框选择
    formSelectChange(val, item) {
      const formData = this.$refs.formUpper.returnFormData();
      switch (item.fieldName) {
        case "workGroup":
          formData.machId = "";
          formData.detailDtoList = [];
          //工序改变重新查对应工序的下拉框数据
          this.add.configurationUpper.forEach((item) => {
            if (item.fieldName == "machId") {
              if (val) {
                this.getSelectData(item, {});
              } else {
                //没有选工序置空下拉框数据
                item.dataSource = "";
                item.dataSource = [];
                item.dataSourceCopy = [];
              }
            } else if (item.fieldName == "detailDtoList") {
              item.dataSource = "";
              item.dataSource = [];
              item.dataSourceCopy = [];
            }
          });
          break;
        case "machId":
          formData.detailDtoList = [];
          //设备改变重新查人员
          this.add.configurationUpper.some((item) => {
            if (item.fieldName == "detailDtoList") {
              if (val) {
                this.getSelectData(item, {});
              } else {
                //没有选工序置空下拉框数据
                item.dataSource = "";
                item.dataSource = [];
                item.dataSourceCopy = [];
              }
              return true;
            }
          });
          break;
        case "detailDtoList":
          let num  = 0 
          val.forEach(item=>{
            if(item.number){
              num += Number(item.number)
            }
          })
          formData.num = num
          break;
        default:
          break;
      }
    },
    // 日期变更
    dateChange(val, item) {
      console.log(val, item);
      if (item.fieldName == "workBeginTime") {
        this.beginTime = val;
      }
      if (item.fieldName == "workEndTime") {
        this.endTime = val;
      }
      if (this.beginTime && this.endTime) {
        let startTime = new Date(this.beginTime)
        let lowTime = new Date(this.endTime)
        if (startTime > lowTime) {
          this.$refs.formUpper.headFormData[item.fieldName] = null;
          this.$message.warning("结束时间不能比开始时间更早，请重新选择!");
        }
      }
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
        offset: iframeLocation(900, 650),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
      });
    },
    /**
     * 自定义布局数据处理
     */
    async hanleLayoutData_add() {
      // 原始数据
      const formDataUpperConfig = findConfig("1156");
      // 构造编辑列数组
      this.configurationArr = [formDataUpperConfig];
      // 处理后数据(select数据+操作项添加)
      const formDataUpperConfigCopy = JSON.parse(
        JSON.stringify(formDataUpperConfig)
      );
      // 备份布局配置
      this.add.configurationUpperBak = JSON.parse(
        JSON.stringify(formDataUpperConfigCopy.layoutDetailsDtos)
      );
      this.add.configurationUpper = formDataUpperConfigCopy.layoutDetailsDtos;
      if (this.oprate == "add") {
        this.$nextTick(() => {
          const formUpperData = this.$refs["formUpper"].returnFormData();
          const formUpperDataCopy = JSON.parse(JSON.stringify(formUpperData));
          formUpperDataCopy.workGroup = this.workGroup;
          formUpperDataCopy.workId = this.workId;
          formUpperDataCopy.workCode = this.workCode;
          formUpperDataCopy.prodName = this.prodName;
          formUpperDataCopy.prodId = this.prodId;
          formUpperDataCopy.workType = "0";
          formUpperDataCopy.num = 0;
          formUpperDataCopy.workPrice = 0;
          this.$refs["formUpper"].copyFromData(formUpperDataCopy);
          this.add.configurationUpper.forEach((item) => {
            this.getSelectData(item, {});
          });
        });
      } else {
        this.add.configurationUpper.forEach((item) => {
          this.getSelectData(item, {});
        });
        // 初始化数据
        this.initFormTableData();
      }
    },
    /**
     * 编辑列后的更新
     */
    layoutRefresh() {
      this.hanleLayoutData_add();
      // 拿下拉数据
      this.add.configurationUpper.forEach((item) => {
        this.getSelectData(item, {});
      });
      // 根据单据状态重新渲染
      this.initFormTableData();
    },
    async getSelectData(item, params) {
      const formData = this.$refs.formUpper.returnFormData();
      if (
        item.inputType == "select" ||
        item.inputType == "multi-select" ||
        item.inputType == "editable-select" ||
        item.inputType == "radio"
      ) {
        if (item.fieldName == "machId" ) {
          if(formData.workGroup){
            item.dataSource = '/base/machine'
            params.groupType = formData.workGroup
            params.enabled = 1
            params.size = 9999
            params.current = 1
          }
        } else if (item.fieldName == "detailDtoList" && formData.machId) {
          switch (formData.workGroup) {
            case "PREPRESS": //印前
              item.dataSource = "mes/plan-pre/prePeoples";
              break;
            case "CUTTING": //切纸
              item.dataSource = "mes/plan-cut/cutPeoples";
              break;
            case "CORRUGATED": //瓦楞
              item.dataSource = "mes/plan-cut/cutPeoples";
              break;
            case "PRINT": //印刷 //报业和印刷是一个
              item.dataSource = "mes/plan-print/printPeoples";
              break;
            case "POSTPRINT": //印后
              item.dataSource = "mes/plan-after/afterPeoples";
              break;
            case "FORMING": //成型
              item.dataSource = "mes/plan-after/afterPeoples";
              break;
          }
          params.machId = formData.machId;
        }
        if (item.dataSource) {
          const res = await initData(item.dataSource, params);
          if (res.success) {
            if (
              item.fieldName == "machId" ||
              item.fieldName == "detailDtoList"
            ) {
              res.data.content.forEach((resItem) => {
                resItem.value = resItem.id;
                resItem.key = resItem.id;
                if (item.fieldName == "machId") {
                  resItem.label = resItem.name;
                }
                if (item.fieldName == "detailDtoList") {
                  resItem.label = resItem.username;
                  resItem.peopleId = resItem.id;
                  if (
                    formData.detailDtoList &&
                    formData.detailDtoList.length > 0
                  ) {
                    const active = formData.detailDtoList.find(
                      (el) => {
                        return el.peopleId == resItem.id
                      }
                    );
                    active !== undefined
                      ? (resItem.number = active.number)
                      : (resItem.number = 0);
                  } else {
                    this.$set(resItem,'number',0)
                  }
                }
              });
            }
            item.dataSource = res.data.content ? res.data.content : [];
            item.dataSourceCopy = item.dataSource
          }
        }
      } else {
        item.dataSource = [];
      }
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
  margin-top: 5px;
  padding: 0 0 5px 5px;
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
</style>
