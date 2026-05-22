<template>
  <div class="app-container">
    <div class="add">
      <!-- 上部 -->
      <AdvancedForm
        ref="formUpper"
        :formName="'formUpper'"
        :configuration="add.configurationUpper"
        :deliveryButtonShow="add.buttonShow"
        @chooseDialog="handleChooseDialog"
      />
      <div style="display: flex;justify-content: flex-end;padding-top: 10px;">
        <el-select v-model="optionValue" placeholder="请选择类别" clearable style="width:100px;">
          <el-option v-for="(item,index) in options" :key="index" :label="item.label" :value="item.value"> </el-option>
        </el-select>
      </div>
      <AdvancedForm
        :configuration="add.configurationMiddle"
        :tableData="tableData"
        :hidePage="true"
        :tableHeight="550"
        :minHeight="400"
      />
      <!-- <el-divider></el-divider> -->
      <!-- <el-divider></el-divider> -->
      <!-- <div class="buttons">
        <template v-for="(item, index) in add.buttonList">
          <el-button
            style="margin-top: 5px"
            :key="index"
            :type="item.col"
            size="mini"
          >{{ item.text }}</el-button>
        </template>
        <template-print :moduleName="'OUT_STORAGE'" :printTemplate="printTemplate"></template-print>
      </div> -->
    </div>
  </div>
</template>

<script>
import * as OrderApi from "@/api/order/index"
import AdvancedForm from "@/components/AdvancedForm"
import ChooseClientSupplier from "@/components/ChooseClientSupplier"
import { findConfig, getSelectData } from "@/utils/configuration.js"
import Material from "@/components/material"
import bus from "@/utils/bus"
import TemplatePrint from "@/components/TemplatePrint"
import ColumnConfig from "@/components/ColumnConfig"
import Stamp from "@/components/Stamp"
import { defaultWindowSize, iframeLocation } from "@/utils/index.js"
export default {
  name: "AddEditReview",
  components: {
    AdvancedForm,
    ChooseClientSupplier,
    Material,
    TemplatePrint,
    Stamp,
  },
  data() {
    return {
      workId:'',
      saleDId: '',
      id: "",
      state: "SAVED",
      emptyColumn: {
        visible: true,
      },
      tableData: {
        content: [],
      },
      copyTableData: [],
      add: {
        buttonList: [],
        configurationUpperBak: [],
        configurationMiddleBak: [],
        configurationUpper: [],
        configurationMiddle: [],
        buttonShow: false,
      },
      addRowTableData: {},
      delList: [],
      tableInputField: {},
      resourceType: "其他",
      originalPrintData: {}, // 审核后打印数据
      printTemplate: {
        // 打印数据
        main: [],
        details: [],
      },
      configurationArr: [],
      options: [
        {
          label: "印前",
          value: "PREPRESS"
        },
        {
          label: "切纸",
          value: "CUTTING"
        },
        {
          label: "印刷",
          value: "PRINT"
        },
        {
          label: "印后",
          value: "POSTPRINT"
        },
        {
          label: "外协",
          value: "OUT"
        },
        {
          label: "采购",
          value: "PURCHASEORDER"
        },
        {
          label: "其他",
          value: ["PREPRESS", "CUTTING", "PRINT", "POSTPRINT", "OUT", "PURCHASEORDER", "FORMING"]
          // value: "WORK,INSTORAGE"
        },
        {
          label: "成型",
          value: "FORMING"
        }
      ],
      optionValue: ""
    }
  },
  watch: {
    optionValue: {
      handler(newVal, oldVal) {
        if (newVal instanceof Array) {
          this.tableData.content = this.copyTableData.filter(item => !newVal.includes(item.type));
          return;
        }
        if (newVal == "") {
          this.tableData.content = this.copyTableData;
          return;
        }
        this.tableData.content = this.copyTableData.filter(item => item.type === newVal);
      }
    }
  },
  created() {
    const { workId = "",saleDId = "" } = this.$route.query;
    this.workId = workId;
    this.saleDId = saleDId;
    // 初始化数据
    this.initFormTableData();
    bus.$on("refresh", this.layoutRefresh)
  },
  destroyed() {
    // 关闭bus时间监听，防止事件多次注册，回调异常
    bus.$off("refresh")
  },
  mounted() {
    this.hanleLayoutData_add()
    getSelectData(this.add.configurationUpper)
    getSelectData(this.add.configurationMiddle)
  },
  methods: {
    // 查询初始化数据
    initFormTableData() {
      var params = {
        workId: this.workId,
        saleDId:this.saleDId
      }
      OrderApi.getWorkLog(params)
        .then((res) => {
          if (res.success) {
            const fromData = res.data.content
            this.state = fromData.state
            this.$refs["formUpper"].copyFromData(fromData)
            // 数据表格回显
            this.tableData.content = []
            this.delList = []
            fromData.workLogDetailList.forEach((item,index) => {
              item.sort=index+1
              this.tableMergeParams(item)
              this.tableData.content.push(item)
            })
            this.copyTableData = this.tableData.content;
            if (fromData.state != "SAVED") {
              this.initComponentEdit()
              // 表格数据操作回显操作处理,禁止删除操作列
              if (
                this.add.configurationMiddleBak.length <
                this.add.configurationMiddle.length
              ) {
                this.add.configurationMiddle.splice(
                  this.add.configurationMiddle.length - 1,
                  1
                )
              }
            } else {
              // 重置表单状态
              this.resetForm()
            }
            // 赋值原始打印参数
            this.originalPrintData = fromData
            this.printParams()
          }
        })
        .catch(() => {})
    },
    // 合并补全默认的表格表单对象key(防止只输入一个数字后自动跳焦)
    tableMergeParams(item) {
      return Object.assign({}, this.tableInputField, item)
    },
    resetForm() {
      this.resetComponentEdit()
    },
    // 重置组件编辑状态
    resetComponentEdit() {
      this.resetUpdateComponentEditStatus(
        this.add.configurationUpper,
        this.add.configurationUpperBak
      )
      this.resetUpdateComponentEditStatus(
        this.add.configurationMiddle,
        this.add.configurationMiddleBak
      )
      this.resetUpdateComponentEditStatus(
        this.add.configurationLower,
        this.add.configurationMiddleBak
      )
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
              item["readonly"] = item2["readonly"]
            }
            if (item["inputType"] != item2["inputType"]) {
              item["inputType"] = item2["inputType"]
            }
          }
        })
      })
    },
    // 设置类型为不可编辑(查看弹窗中)
    initComponentEdit() {
      //更新上部配置
      this.updateComponentEditStatus(this.add.configurationUpper)
      //更新中部配置
      this.updateComponentEditStatus(this.add.configurationMiddle)
      //更新下部配置
      this.updateComponentEditStatus(this.add.configurationLower)
    },
    updateComponentEditStatus(configuration) {
      configuration.forEach((item) => {
        item["readonly"] = true
        if (item["inputType"] != "select" && item["inputType"] != "operate" && item["inputType"] != "textarea") {
          item["inputType"] = "text"
        }
      })
    },
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type,
      })
    },
    /**
     * 新增订单-自定义布局数据处理
     */
    hanleLayoutData_add() {
      //原始数据
      var formDataUpperConfig = findConfig("887")
      var tableDataConfig = findConfig("888")

      //构造编辑列数组
      this.configurationArr = [
        formDataUpperConfig,
        tableDataConfig,
        // formDataLowerConfig,
      ]
      let tableDataConfigCopy = JSON.parse(JSON.stringify(tableDataConfig))
      tableDataConfigCopy.layoutDetailsDtos.push(this.emptyColumn)
      //处理后数据(select数据+操作项添加)
      let formDataUpperConfigCopy = JSON.parse(
        JSON.stringify(formDataUpperConfig)
      )
      // 备份布局配置
      this.add.configurationUpperBak = JSON.parse(
        JSON.stringify(formDataUpperConfigCopy.layoutDetailsDtos)
      )
      this.add.configurationMiddleBak = JSON.parse(
        JSON.stringify(tableDataConfigCopy.layoutDetailsDtos)
      )

      this.add.configurationUpper = formDataUpperConfigCopy.layoutDetailsDtos
      this.add.configurationMiddle = tableDataConfigCopy.layoutDetailsDtos
      this.initTableInputParams(this.add.configurationMiddle)
      if (this.oprate == "add") {
        setTimeout(() => {
          const formUpperData = this.$refs["formUpper"].returnFormData()
          let formUpperDataCopy = JSON.parse(JSON.stringify(formUpperData))
          formUpperDataCopy.outStorageDate = this.nowTime
          this.$refs["formUpper"].copyFromData(formUpperDataCopy)
        }, 300)
      }
    },
    //初始化表单数据防止跳焦
    initTableInputParams(configuration) {
      configuration.forEach((item) => {
        if (item["inputType"] != "operate" && item["inputType"] != "text") {
          this.tableInputField[item.fieldName] = ""
        }
      })
    },
    /**
     * handleChooseDialog
     */
    handleChooseDialog(val) {
      //拿对应的dialog数据
      this.$layer.iframe({
        content: {
          content: ChooseClientSupplier,
          parent: this,
          data: {
            funcType: "client",
            enabled: 1,
          },
        },
        area: defaultWindowSize(),
        title: "新增订单",
        shade: false,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: false, //开启最大化最小化
        resize: true, //允许拉伸
      })
    },
    /**
     * 打印数据
     */
    printParams() {
      this.printTemplate.main = []
      this.printTemplate.details = []
      //------------打印数据start
      let printDataObj = JSON.parse(JSON.stringify(this.originalPrintData))
      this.printTemplate.details = JSON.parse(
        JSON.stringify(printDataObj.outStorageDetailsDtoList)
      )
      delete printDataObj.outStorageDetailsDtoList
      //插入人民币大写
      printDataObj.amountUppercase = this.totalAmountUppercase
      this.printTemplate.main.push(printDataObj)
      //-----------------------------打印数据end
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
        maxmin: true, //开启最大化最小化
        minBtnOnly: true, //默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
      })
    },
    /**
     * 编辑列后的更新
     */
    layoutRefresh() {
      this.hanleLayoutData_add()
      //拿下拉数据
      getSelectData(this.add.configurationUpper)
      // getSelectData(this.add.configurationLower)
      // 根据单据状态重新渲染
      this.initFormTableData()
    }
  },
}
</script scoped>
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
</style>
