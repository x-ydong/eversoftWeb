<template>
  <div class="app-container" v-loading="receiptLoading">
    <div class="dynamicForm">
      <stamp v-if="state == 'DELETED'"></stamp>
      <!-- 上 -->
      <AdvancedForm :configuration="configurationArrCopy.configurationUp" :deliveryButtonShow="false" ref="formUpper"
        :form-name="'formUpper'" @selectChange="formSelectChange" />
      <!-- 中 -->
      <div>
        <AdvancedForm :configuration="configurationArrCopy.configurationCenter" :hide-page="true" :table-data="tableData"
          @tableBtnClick="tableBtnClick" @row_change="handleTableRowChange" :table-height="550" :min-height="400" />
      </div>

      <div style="font-size: 14px;height:30px;line-height:30px;">
        <el-row>
          <el-col :span="12">
            <div class="grid-content">大写金额：{{ totalAmountUppercase }}</div>
          </el-col>
          <el-col :span="12">
            <div class="grid-content" style="text-align: right">
              金额合计：￥{{ totalAmount }}元
            </div>
          </el-col>
        </el-row>
      </div>
      <!-- 下 -->
      <AdvancedForm :configuration="configurationArrCopy.configurationDown" :deliveryButtonShow="false" ref="formDown"
        :form-name="'formDown'" />
      <div style="height: 60px"></div>
      <div class="buttons">
        <template v-for="(item, index) in buttonList">
          <el-button style="margin-top: 5px" :key="index" :type="item.col" size="mini"
            v-if="item.status.includes(state)" @click="handleBtnClick(item.type)">{{ item.text }}</el-button>
        </template>
      </div>
    </div>
  </div>
</template>

<script>
import {
  findConfig,
  numberToUpper,
  getSelectData
} from '@/utils/configuration.js'
import { accMul, accAdd, accDiv } from '@/utils/math.js'
import { defaultWindowSize, iframeLocation, getNowTime } from '@/utils/index.js'
import bus from "@/utils/bus";
import AdvancedForm from '@/components/AdvancedForm'
import ColumnConfig from "@/components/ColumnConfig";
import Stamp from "@/components/Stamp";
import Material from "@/components/material";
import { adjustmentSave, adjustmentDetail, adjustmentReview, adjustmentUnreview } from '@/api/warehouse/adjustment'
import * as OutStorageApi from "@/api/warehouse/outStorage";
export default {
  name: 'AddEditReview',
  components: {
    AdvancedForm,
    Material,
    Stamp
  },
  props: {
    layerid: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      id: null,
      state: "EDIT",
      configurationArrCopy: {
        configurationUp: [],
        configurationCenter: [],
        configurationDown: [],
        configurationUpBack: [],
        configurationCenterBack: [],
        configurationDownBack: [],
      },
      buttonList: [
        {
          col: "",
          type: "edit",
          text: "编辑",
          btnLoading: false,
          status: ["SAVED"]
        },
        {
          col: "",
          type: "importOrder",
          text: "导入物料",
          status: ["EDIT"],
        },
        {
          col: "",
          type: "save",
          text: "保存",
          status: ["EDIT"],
        },
        {
          col: "",
          type: "audit",
          text: "审核",
          status: ["SAVED"],
        },
        {
          col: '',
          type: 'unreview',
          text: '反审核',
          status: ['FINISHED', 'REVIEWED'],
        },
        {
          col: "",
          type: "close",
          text: "关闭",
          status: ["EDIT", "SAVED", "REVIEWED", "FINISHED", "DELETED"],
        },
        {
          col: "",
          type: "edit_column",
          text: "编辑列",
          status: ["EDIT", "SAVED", "REVIEWED", "FINISHED", "DELETED"],
        },
      ],
      tableOperate: {
        label: '操作',
        fieldName: '',
        inputType: 'operate',
        width: 120,
        visible: true,
        buttonData: [
          {
            type: 'text',
            icon: 'el-icon-delete',
            handleType: 'delete',
            text: '删除'
          }
        ]
      },
      configurationArr: [],
      tableData: {
        content: [],
      },
      delList: [],
      amount: '',
      multiple: true,
      contactName: '',
      warehouseName: '',
      tableInputField: {},
      numberDecimal: localStorage.getItem('numberDecimal'),
      priceDecimal: localStorage.getItem('priceDecimal'),
      amountDecimal: localStorage.getItem('amountDecimal'),
      receiptLoading: false
    }
  },
  computed: {
    // 计算物料总价
    totalAmount() {
      let totalAmount = 0
      this.tableData.content.forEach((item, index, arr) => {
        totalAmount = accAdd(totalAmount, item.amount)
      })
      return totalAmount
    },
    totalAmountUppercase() {
      return numberToUpper(this.totalAmount)
    }
  },
  mounted() {
    this.hanleLayoutData()
    getSelectData(this.configurationArrCopy.configurationUp)
    // 物料选择
    bus.$on("reception", this.reception);
    const { id } = this.$route.query;
    this.id = id;
    this.initFormTableData()
    if (!this.id) {
      this.$store.dispatch('tagsView/updateVisitedView', Object.assign({},this.$route, {title: '新增入库调整单'}))
      this.$nextTick(() => {
        let returnFormData = this.$refs["formUpper"].returnFormData();
        this.$set(returnFormData, "billingDate", getNowTime("YYYY-MM-DD"));
        this.$refs["formUpper"].copyFromData(returnFormData);
        // this.initComponentEdit();
        // // 表格数据操作回显操作处理,禁止删除操作列
        // if (
        //   this.configurationArrCopy.configurationCenterBack.length <
        //   this.configurationArrCopy.configurationCenter.length
        // ) {
        //   this.configurationArrCopy.configurationCenter.splice(
        //     this.configurationArrCopy.configurationCenter.length - 1,
        //     1
        //   );
        // }
      });
    } else {
      this.$store.dispatch('tagsView/updateVisitedView', Object.assign({},this.$route, {title: '查看入库调整单'}))
    }
  },
  destroyed() {
    // 关闭bus时间监听，防止事件多次注册，回调异常
    bus.$off("reception");
  },
  methods: {
    handleTableRowChange(row, fieldName, index, tableData) {
      row.amount = Number(row.afterAmount) - Number(row.balanceAmount)
    },
    handleBtnClick(val) {
      switch (val) {
        case "edit":
          //编辑
          this.state = "EDIT";
          // 重置表单状态
          this.resetForm();
          // 释放操作按钮
          if (
              this.configurationArrCopy.configurationCenterBack.length ==
              this.configurationArrCopy.configurationCenter.length
            ) {
              this.configurationArrCopy.configurationCenter.push(this.tableOperate);
            }
          break;
        case 'save':
          this.handleClickSave()
          break;
        case 'audit':
          this.handleClickReview()
          break;
        case 'unreview':
          this.handleCLickUnreview()
          break;
        case 'close':
        if (this.state == "EDIT") {
            this.$confirm("单据编辑中,确认关闭？").then((_) => {
              this.close();
            });
          } else {
            this.close();
          }
          break
        case "edit_column":
          this.columnConfig();
          break;
        case 'importOrder':
          // 打开导入物料窗口
          this.showImportMaterial();
          bus.$emit("refresh");
          break;
      }
    },
    // 关闭标签页
    close(){
      this.$store
        .dispatch("tagsView/delView", this.$route)
        .then(({ visitedViews }) => {
          const latestView = visitedViews.slice(-1)[0];
          if (latestView) {
            this.$router.push(latestView);
          } else {
            this.$router.push("/");
          }
        });
    },
    formSelectChange(val, item) {
      console.log(val, item);
      if (item.fieldName == "warehouseId") {
        const contactName = item.dataSourceCopy.filter(item => item.key == val)
        this.contactName = contactName[0].label
      }
      if (item.fieldName == "contactId") {
        const contactName = item.dataSourceCopy.filter(item => item.key == val)
        this.warehouseName = contactName[0].label
      }
    },
    commonMergeParams() {
      const formUpperData = this.$refs["formUpper"].returnFormData();
      const formDownData = this.$refs["formDown"].returnFormData();
      const params = Object.assign(
        {},
        formUpperData,
        formDownData,
        this.extendParams
      );
      params["adjustmentDetailsDtoList"] = this.tableData.content;
      params["delList"] = this.delList;
      params["contactName"] = this.contactName;
      params["warehouseName"] = this.warehouseName;
      params["type"] = '入库';
      params["amount"] = this.totalAmount;
      params['id'] = this.id
      return params
    },
    // tableBtnClick（点击table操作按钮）
    tableBtnClick(row, handleType, vale) {
      // 删除
      if (handleType == 'delete') {
        this.handleDelete(row)
        return
      }
    },
    // 表格删除
    handleDelete(row) {
      this.tableData.content.forEach((item, index, arr) => {
        if (item.materialCode == row.materialCode) {
          this.delList.push(this.tableData.content[index].materialId)
          this.tableData.content.splice(index, 1)
        }
      })
    },
    // 打开物料窗口
    showImportMaterial() {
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
    async initFormTableData() {
      if (this.id) {
        const res = await adjustmentDetail(this.id)
        if (res.success) {
          const fromData = res.data.content
          this.state = fromData.state
          this.$refs['formUpper'].copyFromData(fromData)
          this.$refs['formDown'].copyFromData(fromData)
          // 数据表格回显
          this.tableData.content = []
          this.delList = []
          fromData.adjustmentDetailsDtoList.forEach((item) => {
            this.tableMergeParams(item)
            item.balanceAmount = item.balanceAmount
            item.afterAmount = item.afterAmount
            item.amount = item.amount
            item.remark = item.remark
            item.materialName = item.materialName
            item.materialCode = item.materialCode
            item.size = item.size
            item.unit = item.unit
            item.brand = item.brand
            this.tableData.content.push(item)
          })
          this.initComponentEdit()
          this.configurationArrCopy.configurationCenter.splice(
            this.configurationArrCopy.configurationCenter.length - 1,
            1
          )
        }
        console.log('res', res)
      }
    },
    // 设置类型为不可编辑(查看弹窗中)
    initComponentEdit() {
      this.updateComponentEditStatus(this.configurationArrCopy.configurationUp)
      this.updateComponentEditStatus(this.configurationArrCopy.configurationCenter)
      this.updateComponentEditStatus(this.configurationArrCopy.configurationDown)
    },
    updateComponentEditStatus(configuration) {
      configuration.forEach((item) => {
        item['readonly'] = true
        if (
          item['inputType'] != 'select' &&
          item['inputType'] != 'operate' &&
          item['inputType'] != 'checkbox'
        ) {
          item['inputType'] = 'text'
        }
      })
    },
    async handleClickSave() {
      const params = this.commonMergeParams();
      if (params == null) {
        return;
      }
      try {
        params.adjustmentDetailsDtoList.forEach(item=>{
          item.afterAmount = Number(item.afterAmount)
        })

        const res = await adjustmentSave(params)
        console.log(res)
        if (res.success) {
          this.id = res.data.content.id
          this.initFormTableData()
          this.$message.success("保存成功！");
        }
      } catch (error) {
        console.log(error)
      }
    },
    async handleClickReview() {
      try {
        const params = this.commonMergeParams();
        if (params == null) {
          return;
        }
        const res = await adjustmentReview(params)
        if (res.success) {
          // 初始化数据
          this.initFormTableData()
          // 弹窗提示操作成功
          this.$message.success("审核成功！");
        }
      } catch (error) {
        console.log(error)
      }
    },
    async handleCLickUnreview() {
      try {
        const params = this.commonMergeParams();
        if (params == null) {
          return;
        }
        const res = await adjustmentUnreview(params.id)
        if (res.success) {
          // 初始化数据
          this.initFormTableData()
          // 弹窗提示操作成功
          this.$message.success("反审核成功！");
        }
      } catch (error) {
        console.log(error)
      }
    },
    // 物料选择确定
    reception(selectedList) {
      console.log(selectedList, 'selectedList')
      if (selectedList.length > 0) {
        if (this.multiple) {
          // 导入物料
          this.tableData.content.forEach((item_2, index, arr) => {
            selectedList.forEach((item, index, arr) => {
              if (item.id == item_2.materialId) {
                selectedList.splice(index, 1);
              }
            });
          });
          selectedList.forEach((item) => {
            let _item2 = {
              afterAmount: '',
              amount: '',
              balanceAmount: item.balanceAmount,
              brand: item.brand,
              gmtCreate: item.gmtCreate,
              gmtModified: item.gmtModified,
              materialCode: item.code,
              materialName: item.name,
              materialId: item.materialId,
              remark: '',
              resourceId: item.id,
              size: item.size,
              unit: item.unit,
            }
            this.tableData.content.push(_item2);
          });
        }
      }
      this.$layer.close(this.layerId);
    },
    // 合并补全默认的表格表单对象key(防止只输入一个数字后自动跳焦)
    tableMergeParams(item) {
      return Object.assign({}, this.tableInputField, item)
    },
    // 编辑栏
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
      });
    },
    hanleLayoutData() {
      // console.log(
      //   '调整管理上部50',findConfig('50'),
      //   '调整管理下部51',findConfig('51'),
      //   '新建调整界面上部52',findConfig('52'),
      //   '新建调整界面中部53',findConfig('53'),
      //   '新建调整界面下部54 ',findConfig('54')
      // )
      const formDataUpConfig = findConfig('52')
      const formDataCenterConfig = findConfig('53')
      const formDataDownConfig = findConfig('54')
      // 编辑栏
      this.configurationArr = [
        formDataUpConfig,
        formDataCenterConfig,
        formDataDownConfig,
      ];

      let formDataUpConfigCopy = JSON.parse(JSON.stringify(formDataUpConfig))
      let formDataCenterConfigCopy = JSON.parse(JSON.stringify(formDataCenterConfig))
      let formDataDownConfigCopy = JSON.parse(JSON.stringify(formDataDownConfig))

      this.configurationArrCopy.configurationUpBack = JSON.parse(
        JSON.stringify(formDataUpConfigCopy.layoutDetailsDtos)
      );

      this.configurationArrCopy.configurationCenterBack = JSON.parse(
        JSON.stringify(formDataCenterConfigCopy.layoutDetailsDtos)
      );

      this.configurationArrCopy.configurationDownBack = JSON.parse(
        JSON.stringify(formDataDownConfigCopy.layoutDetailsDtos)
      );


      formDataCenterConfigCopy.layoutDetailsDtos.push(this.tableOperate)

      this.configurationArrCopy.configurationUp = formDataUpConfigCopy.layoutDetailsDtos
      this.configurationArrCopy.configurationCenter = formDataCenterConfigCopy.layoutDetailsDtos
      this.configurationArrCopy.configurationDown = formDataDownConfigCopy.layoutDetailsDtos
    },

    resetForm() {
      this.resetComponentEdit();
    },
    // 重置组件编辑状态
    resetComponentEdit() {
      this.resetUpdateComponentEditStatus(
        this.configurationArrCopy.configurationUp,
        this.configurationArrCopy.configurationUpBack
      );
      this.resetUpdateComponentEditStatus(
        this.configurationArrCopy.configurationCenter,
        this.configurationArrCopy.configurationCenterBack
      );
      this.resetUpdateComponentEditStatus(
        this.configurationArrCopy.configurationDown,
        this.configurationArrCopy.configurationDownBack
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
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type
      })
    },
  }
}
</script>

<style lang="scss" scoped>
.app-container {
  padding-top: 10px;
}

.buttons {
  display: flex;
  justify-content: flex-start;
  // margin-bottom: 10px;
  // padding-bottom: 20px;
  background-color: #e2e0e1;
  border-radius: 3px;
  // margin-top: 5px;
  padding: 0 0 5px 12px;
  position: absolute;
  width: 100%;
  bottom: 0;
  left: 0;
}
</style>