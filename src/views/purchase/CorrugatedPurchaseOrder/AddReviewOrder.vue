<template>
  <div class="app-container" v-loading="receiptLoading">
    <div class="add">
      <div
        v-if="showExamine == true"
        class="buttons"
      >
        <template v-for="(item, index) in add.buttonList">
          <el-button
            v-if="item.status.includes(state)"
            :disabled="item.btnDisabled"
            :key="index"
            :loading="item.btnLoading"
            style="margin-top: 5px"
            :type="item.col"
            size="mini"
            @click="handleBtnClick(item.type)"
          >{{ item.text }}</el-button>
        </template>
        <template-print
          v-if="state == 'REVIEWED' || state == 'APPROVED' || (state == 'SAVED' && id)"
          :module-name="'PURCHASE'"
          :print-template="printTemplate"
        />
      </div>
      <div
        v-else
        class="buttons"
      >
        <template v-for="(item, index) in add.buttonList2">
          <el-button
            v-if="item.status.includes(state)"
            :disabled="item.btnDisabled"
            :key="index"
            :loading="item.btnLoading"
            style="margin-top: 5px"
            :type="item.col"
            size="mini"
            @click="handleBtnClick(item.type)"
          >{{ item.text }}</el-button>
        </template>
        <template-print v-if="state == 'REVIEWED' || (state == 'SAVED' && id)" :module-name="'PURCHASE'" :print-template="printTemplate" />
      </div>
      <!-- <div class="documents-title">采购单</div> -->
      <stamp v-if="state == 'DELETED'" />
      <!-- 客户 -->
      <AdvancedForm
        style="margin-top: 10px"
        ref="formUpper"
        :form-name="'formUpper'"
        :configuration="add.configurationUpper"
        :delivery-button-data="add.buttonData"
        :delivery-button-show="add.buttonShow"
        @chooseDialog="handleChooseDialog"
      />
      <div>
        <div style="margin-top: 10px">
          <el-button size="mini" @click="allCheckQs"
            >批量勾选是否质检</el-button
          >
        </div>
        <AdvancedForm
          ref="formMiddle"
          :form-name="'formMiddle'"
          :configuration="add.configurationMiddle"
          :table-data="tableData"
          :hide-page="true"
          :table-height="550"
          :min-height="400"
          @tableBtnClick="tableBtnClick"
          @row_change="handleTableRowChange"
          @cell_click="showDialog"
        />
      </div>
      <el-divider />
      <div style="font-size: 14px">
        <el-row>
          <el-col :span="12">
            <div class="grid-content">大写金额：{{ totalAmountUppercase }}</div>
          </el-col>
          <el-col :span="12">
            <div
              class="grid-content"
              style="text-align: right"
            >
              金额合计：￥{{ totalAmount }}元
            </div>
          </el-col>
        </el-row>
      </div>
      <el-divider />
      <!-- 下部 -->
      <AdvancedForm
        ref="formLower"
        :form-name="'formLower'"
        :configuration="add.configurationLower"
        :delivery-button-data="add.buttonData"
        :delivery-button-show="add.buttonShow"
      />
    </div>
  </div>
</template>

<script>
import { getErpSettingData } from '@/api/system/sys'
import { defaultWindowSize, iframeLocation } from '@/utils/index.js'
import * as purchaseOrderApi from '@/api/purchase/order'
import AdvancedForm from '@/components/AdvancedForm'
import Stamp from '@/components/Stamp'
import TemplatePrint from '@/components/TemplatePrint'
import ColumnConfig from '@/components/ColumnConfig'
import ChooseClientSupplier from '@/components/ChooseClientSupplier'
import {
  findConfig,
  numberToUpper,
  getSelectData
} from '@/utils/configuration.js'
import { buttonDataPermission, isAdmin } from '@/utils/permission'
import { accMul, accAdd, accDiv, accSub, accDevide } from '@/utils/math.js'
import Material from '@/components/material'
import PurchaseOrderImport from './PurchaseOrderImport'
import pricingImport from './pricingImport'
import bus from '@/utils/bus'
export default {
  name: 'AddReviewOrder',
  components: {
    AdvancedForm,
    ChooseClientSupplier,
    Material,
    PurchaseOrderImport,
    TemplatePrint,
    Stamp,
    pricingImport
  },
  data() {
    return {
      id: '',
      state: 'EDIT',
      receiptLoading: false,
      multiple: true,
      add: {
        buttonList: [
          {
            col: 'primary',
            type: 'importMaterial',
            text: '导入物料',
            status: ['EDIT']
          },
          {
            col: 'primary',
            type: 'purchaseOrderImport',
            text: '导入单据',
            status: ['EDIT']
          },
          {
            col: "",
            type: "edit",
            text: "编辑",
            btnLoading: false,
            status: ["SAVED"],
            btnPermissionSingle: "purchaseOrder:orderEdit",
          },
          {
            col: 'primary',
            type: 'save',
            btnLoading: false,
            btnDisabled: false,
            text: '保存',
            status: ['EDIT'],
            btnPermissionSingle: 'purchaseOrder:add'
          },
          {
            col: 'primary',
            type: 'audit',
            btnLoading: false,
            btnDisabled: false,
            text: '审核',
            status: ['SAVED'],
            btnPermissionSingle: 'purchaseOrder:review'
          },
          {
            col: 'primary',
            type: 'unreview',
            text: '反审核',
            status: ['REVIEWED'],
            btnLoading: false,
            btnDisabled: false,
            btnPermissionSingle: 'purchaseOrder:unreview'
          },
          {
            col: 'primary',
            type: 'approve',
            btnDisabled: false,
            text: '审批',
            status: ['REVIEWED'],
            btnPermissionSingle: 'purchaseOrder:approve'
          },
          {
            col: 'primary',
            type: 'unApprove',
            text: '反审批',
            btnDisabled: false,
            status: ['APPROVED']
          },
          {
            col: 'primary',
            type: 'close',
            text: '关闭',
            status: ["EDIT",'SAVED', 'REVIEWED', 'FINISHED', 'DELETED', 'APPROVED']
          },
          {
            col: 'primary',
            type: 'edit_column',
            text: '编辑列',
            status: ["EDIT",'SAVED', 'REVIEWED', 'FINISHED', 'DELETED', 'APPROVED'],
            btnPermissionSingle: "purchaseOrder:editColumn",
          }
        ],
        buttonList2: [
          {
            col: 'primary',
            type: 'importMaterial',
            text: '导入物料',
            status: ['EDIT']
          },
          {
            col: 'primary',
            type: 'purchaseOrderImport',
            text: '导入单据',
            status: ['EDIT']
          },
          {
            col: "",
            type: "edit",
            text: "编辑",
            btnLoading: false,
            status: ["SAVED"],
          },
          {
            col: 'primary',
            type: 'save',
            btnLoading: false,
            btnDisabled: false,
            text: '保存',
            status: ['EDIT']
          },
          {
            col: 'primary',
            type: 'audit',
            btnLoading: false,
            btnDisabled: false,
            text: '审核',
            status: ['SAVED'],
            btnPermissionSingle: 'purchaseOrder:review'
          },
          {
            col: 'primary',
            type: 'unreview',
            btnLoading: false,
            btnDisabled: false,
            text: '反审核',
            status: ['REVIEWED'],
            btnPermissionSingle: 'purchaseOrder:unreview'
          },
          {
            col: 'primary',
            type: 'close',
            text: '关闭',
            status: ["EDIT",'SAVED', 'REVIEWED', 'FINISHED', 'DELETED', 'APPROVED']
          },
          {
            col: 'primary',
            type: 'edit_column',
            text: '编辑列',
            status: ["EDIT",'SAVED', 'REVIEWED', 'FINISHED', 'DELETED', 'APPROVED']
          }
        ],
        buttonData: [],
        configurationUpperBak: [],
        configurationMiddleBak: [],
        configurationLowerBak: [],
        configurationUpper: [],
        configurationMiddle: [],
        configurationLower: [],
        buttonShow: false
      },
      tableData: {
        content: []
      },
      addRowTableData: {},
      materialLayerId: null,
      tableOperate: {
        label: '操作',
        fieldName: '',
        inputType: 'operate',
        width: 130,
        visible: true,
        buttonData: [
          {
            type: 'text',
            icon: 'el-icon-delete',
            handleType: 'delete',
            text: '删除'
          },
          {
            type: 'text',
            icon: 'el-icon-zoom-in',
            handleType: 'offer',
            text: '报价'
          },
          {
            type: "text",
            icon: "el-icon-edit-outline",
            handleType: "change",
            text: "变更"
          }
        ]
      },
      emptyColumn: {
        visible: true
      },
      extendParams: {},
      tableInputField: {},
      totalAmount: 0,
      delList: [],
      originalPrintData: {}, // 审核后打印数据
      printTemplate: {
        // 打印数据
        main: [],
        details: []
      },
      configurationArr: [],
      numberDecimal: localStorage.getItem('numberDecimal'),
      priceDecimal: localStorage.getItem('priceDecimal'),
      amountDecimal: localStorage.getItem('amountDecimal'),
      permission: JSON.parse(sessionStorage.getItem('permission')),
      showExamine: false,
      _temporary: '', // 临时存放吨价，平方价
      rowIndex: '',
      currentIndex: null,
    }
  },
  computed: {
    totalAmountUppercase() {
      return numberToUpper(this.totalAmount)
    }
  },
  watch: {
    'tableData.content': {
      handler(newVal, oldVal) {
        let totalAmount = 0
        this.tableData.content.forEach((item, index) => {
          this.initDefaultVal('amount', item)
          item.amount = accMul(
            item.price,
            item.number,
            this.amountDecimal
          )
          totalAmount = accAdd(totalAmount, item.amount)
        })
        this.totalAmount = totalAmount
      },
      immediate: true,
      deep: true
    },
    state(val){
      if(val == 'EDIT'){
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: '瓦楞采购单编辑' })
        );
      }else{
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: '瓦楞采购单查看' })
        );
      }
    }
  },
  created() {
    if(this.$route.query.id){
      this.id = this.$route.query.id
    }else{
      setTimeout(()=>{
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: '瓦楞采购单编辑' })
        );
      },0)
    }
    // 初始化数据
    this.initFormTableData()
    bus.$on('selectData', this.selectedSupplier)
    bus.$on('selectPurchaseOrderData', this.selectPurchaseOrderData)
    bus.$on('refresh', this.layoutRefresh)
    bus.$on('reception', this.reception)
    const buttonList = this.add.buttonList
    this.add.buttonList = buttonDataPermission(
      buttonList,
      'btnPermissionSingle'
    )
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off('selectData')
    bus.$off('selectPurchaseOrderData')
    bus.$off('refresh')
    bus.$off('reception')
  },
  mounted() {
    this.hanleLayoutData_add()
    getSelectData(this.add.configurationUpper)
    this.queryDataNum()
    this.getErpSettingData()
  },
  methods: {
    allCheckQs() {
      console.log(this.tableData, " this.tableData");
      this.tableData.content.forEach((item) => {
        item.qcFlag = true;
      });
    },
    /**
     * 获取ERP设置数据
     */
    getErpSettingData() {
      let havePermission = false
      if (this.permission.length === 0) {
        havePermission = true
      } else {
        if (this.permission.indexOf('purchaseOrder:approve') > -1) {
          havePermission = true
        }
      }
      getErpSettingData()
        .then((res) => {
          if (res.success) {
            res.data.content.forEach((item) => {
              if (item.sysKey === '采购审批' && item.sysValue === 'true') {
                this.showExamine = true
                this.showExamine = this.showExamine && havePermission
              }
            })
          }
        })
        .catch((error) => { })
    },
    queryDataNum() {
      const params = { current: 1, size: 1 }
      purchaseOrderApi.corrugatedVoOrderImportVo(params).then((res) => {
        if (res.success) {
          this.add.buttonList[1].text =
            '导入单据(' + res.data.totalElements + ')'
          this.add.buttonList2[1].text =
            '导入单据(' + res.data.totalElements + ')'
        }
      })
    },

    // 查询初始化数据
    initFormTableData() {
      if (this.id) {
        this.receiptLoading = true
        const params = { id: this.id }
        purchaseOrderApi
          .purchaseOrderGetById(params)
          .then((res) => {
            if (res.success) {
              const fromData = res.data.content
              this.state = fromData.state
              this.$refs['formUpper'].copyFromData(fromData)
              this.$refs['formLower'].copyFromData(fromData)
              // 数据表格回显
              this.tableData.content = []
              this.delList = []
              let totalAmount = 0
              fromData.purchaseOrderDetailsDtoList.forEach((item) => {
                this.tableMergeParams(item)
                item.amount = item.amount
                  ? item.amount.toFixed(this.amountDecimal)
                  : (0).toFixed(this.amountDecimal)
                item.originalPrice = item.originalPrice
                  ? item.originalPrice.toFixed(this.priceDecimal)
                  : (0).toFixed(this.priceDecimal)
                item.number = item.number
                  ? item.number.toFixed(this.numberDecimal)
                  : (0).toFixed(this.numberDecimal)
                item.price = item.price
                  ? item.price.toFixed(this.priceDecimal)
                  : (0).toFixed(this.priceDecimal)
                this.tableData.content.push(item)
                this.initDefaultVal('amount', item)
                totalAmount = accAdd(totalAmount, item.amount)
              })
              this.totalAmount = totalAmount
              // 缓存拓展参数
              this.extendParams.supplierId = fromData.supplierId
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
              this.receiptLoading = false
              // 赋值原始打印参数
              this.originalPrintData = fromData
              this.printParams()
            }else{
              this.receiptLoading = false
            }
          })
          .catch(() => {
            this.receiptLoading = false
          })
      }
    },
    /**
     * 打印数据
     */
    printParams() {
      this.printTemplate.main = []
      this.printTemplate.details = []
      // ------------打印数据start
      const printDataObj = JSON.parse(JSON.stringify(this.originalPrintData))
      this.printTemplate.details = JSON.parse(
        JSON.stringify(printDataObj.purchaseOrderDetailsDtoList)
      )
      delete printDataObj.purchaseOrderDetailsDtoList
      // 插入人民币大写
      printDataObj.amountUppercase = this.totalAmountUppercase
      this.printTemplate.main.push(printDataObj)
      // -----------------------------打印数据end
    },
    // 合并补全默认的表格表单对象key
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
        this.add.configurationLowerBak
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
            if (item['readonly'] != item2['readonly']) {
              item['readonly'] = item2['readonly']
            }
          }
        })
      })
    },
    /**
     * 赋值操作人
     */
    operateContent(fromData) {
      this.operateObj.createPeople = fromData.createPeople
      this.operateObj.gmtCreate = fromData.gmtCreate
      this.operateObj.reviewPeople = fromData.reviewPeople
      this.operateObj.reviewTime = fromData.reviewTime
    },
    // 不可编辑
    initComponentEdit() {
      this.updateComponentEditStatus(this.add.configurationUpper)
      this.updateComponentEditStatus(this.add.configurationMiddle)
      this.updateComponentEditStatus(this.add.configurationLower)
    },
    updateComponentEditStatus(configuration) {
      configuration.forEach((item) => {
        item['readonly'] = true
        // item['inputType'] = 'text'
      })
    },
    /**
     * 选择供应商
     */
    selectedSupplier(row) {
      const formUpperData = this.$refs['formUpper'].returnFormData()
      const formUpperDataCopy = JSON.parse(JSON.stringify(formUpperData))
      formUpperDataCopy.supplierName = row[0].name
      formUpperDataCopy.supplierId = row[0].id
      formUpperDataCopy.address = row[0].address
      formUpperDataCopy.linkman = row[0].linkman
      formUpperDataCopy.tel = row[0].tel
      this.extendParams.supplierId = row[0].id
      this.$refs['formUpper'].copyFromData(formUpperDataCopy)
    },
    /**
     * 接收导入单据
     */
    selectPurchaseOrderData(selectedList) {
      if (selectedList.length > 0) {
        this.tableData.content.forEach((item_2) => {
          selectedList.forEach((item, index) => {
            if (item.reqDetailsId == item_2.reqDetailsId) {
              selectedList.splice(index, 1)
            }
          })
        })
        selectedList.forEach((item) => {
          item.number = item.number || 0
          item.hasPurchaseNumber = item.hasPurchaseNumber || 0
          const _item = {
            amount: item.amount
              ? item.amount.toFixed(this.amountDecimal)
              : (0).toFixed(this.amountDecimal),
            materialId: item.corrugatedId,
            materialName: item.materialName,
            number: (item.number - item.hasPurchaseNumber).toFixed(
              this.numberDecimal
            ),
            prodName: item.prodName,
            remark: item.remark,
            size: item.size,
            qcFlag: item.qcChoose,
            taxRate: 1 * item.taxRate, // 税率
            materialType: item.materialType,
            weight: item.weight,
            unit: item.unit,
            deliveryDate: item.arrivalDate,
            arrivalDate: item.arrivalDate,
            originalPrice: item.originalPrice
              ? item.originalPrice.toFixed(this.priceDecimal)
              : (0).toFixed(this.priceDecimal),
            reqDetailsId: item.reqDetailsId,
            saleOrderCode: item.saleOrderCode,
            saleOrderId: item.saleOrderId,
            workCode: item.workCode,
            workId: item.workId,
            // number: item.number,
            taxPrice: item.originalPrice
              ? item.originalPrice.toFixed(this.priceDecimal)
              : (0).toFixed(this.priceDecimal),
            corrugatedId: item.corrugatedId,
            // 计价尺寸
            priceSize: item.priceSize,
            // 瓦楞开数
            corrOpenNumber: item.corrOpenNumber,
          }
          console.log(item)
          const _item2 = this.tableMergeParams(_item)
          this.tableData.content.push(_item2)
        })
      }
    },
    /**
     * 提交公共校验
     */
    commonValid() {
      const validUpper = this.$refs['formUpper'].validateFormData()
      const validMiddle = this.$refs['formMiddle'].validateFormData()
      const validLower = this.$refs['formLower'].validateFormData()
      // 保底必填参数校验
      const formUpperData = this.$refs['formUpper'].returnFormData()
      if (!formUpperData.supplierName) {
        this.showMessage('警告', '未选择供应商', 'warning')
        return false
      }
      // 表格数据校验
      if (this.tableData.content.length == 0) {
        this.showMessage('警告', '未导入物料数据', 'warning')
        return false
      }
      // 表格数据校验
      let detailValid = true
      if (this.tableData.content.length > 0) {
        this.tableData.content.forEach((item) => {
          if (detailValid == false) {
            return
          }
          if (!item.number) {
            this.showMessage('警告', '未填写数量', 'warning')
            detailValid = false
            return
          }
        })
      }
      if (
        validUpper &&
        validMiddle &&
        validLower &&
        this.tableData.content.length > 0 &&
        detailValid
      ) {
        return true
      }
      this.$message.warning('请输入必填项')
      return false
    },
    commonMergeParams() {
      if (this.commonValid()) {
        const formUpperData = this.$refs['formUpper'].returnFormData()
        const formLowerData = this.$refs['formLower'].returnFormData()
        const params = Object.assign(
          {},
          formUpperData,
          formLowerData,
          this.extendParams
        )
        params['purchaseOrderDetailsDtoList'] = this.tableData.content
        // if (!this.id) {
        params['resourceType'] = 'OTHER'
        // }
        params['id'] = this.id
        params['amount'] = this.totalAmount
        params['delList'] = this.delList
        params['state'] = this.state
        return params
      }
      return null
    },
    stateLoading(type, state = true) {
      this.receiptLoading = state
    },
    /**
     *按钮列表click事件
     */
    async handleClickSave(val) {
      this.stateLoading(val)

      const params = this.commonMergeParams()
      if (params == null) {
        this.stateLoading(val, false)
        return
      }
      const res = await purchaseOrderApi.purchaseOrderSave(params)
      if (res.success) {
        if (!this.id) {
          // this.stateLoading(val, false);
          this.id = res.data.content.id
        }
        this.$message.success('保存成功！')
        this.stateLoading(val, false)
        // 初始化数据
        this.initFormTableData()
      } else {
        this.stateLoading(val, false)
        this.$message.error('保存失败！')
      }
    },
    /**
     *按钮click事件
     */
    handleBtnClick(val) {
      switch (val) {
        case 'importMaterial':
          // 打开导入物料窗口
          this.showImportMaterial()
          break
        case 'purchaseOrderImport':
          // 打开导入单据窗口
          this.showPurchaseOrderImport()
          break
        case "edit":
          //编辑
          this.state = "EDIT";
          // 重置表单状态
          this.resetForm();
          // 释放操作按钮
          if (
            this.add.configurationMiddleBak.length ==
            this.add.configurationMiddle.length
          ) {
            this.add.configurationMiddle.push(this.tableOperate);
          }
          break;
        case 'save':
          this.handleClickSave(val)
          break
        case 'audit':
          this.handleAudit(val)
          break
        case 'unreview':
          this.handleUnreview(val)
          break
        case 'approve':
          this.handleApprove()
          break
        case 'unApprove':
          this.handleUnApprove()
          break
        case "close":
          if (this.state == "EDIT") {
            this.$confirm("单据编辑中,确认关闭？").then((_) => {
              this.close();
            });
          } else {
            this.close();
          }
          break;
        case 'edit_column':
          this.columnConfig()
          break
      }
    },
    close() {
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
    /**
     * 打开导入物料选择
     */
    showImportMaterial() {
      this.multiple = true
      // 拿对应的dialog数据
      this.materialLayerId = this.$layer.iframe({
        content: {
          content: Material,
          parent: this,
          data: { multiple: this.multiple, materialType: ['CORRUGATED'] }
        },
        area: ['1224px', '740px'],
        title: '导入物料',
        shade: false,
        shadeClose: false,
        offset: iframeLocation(1224, 740),
        maxmin: false, // 开启最大化最小化
        resize: true // 允许拉伸
      })
    },
    // 物料选择确定
    reception(selectedList) {
      if (selectedList.length > 0) {
        if (this.multiple) {
          // 导入物料
          this.tableData.content.forEach((item_2) => {
            selectedList.forEach((item, index) => {
              if (
                item.materialId == item_2.materialId &&
                item.workId == item_2.workId
              ) {
                selectedList.splice(index, 1)
              }
            })
          })
          selectedList.forEach((item) => {
            const _item = {
              amount: (0).toFixed(this.amountDecimal),
              materialId: item.materialId,
              materialName: item.name,
              number: (0).toFixed(this.numberDecimal),
              // originalPrice: item.originalPrice,
              remark: '',
              size: item.size,
              unit: item.unit,
              qcFlag: item.qcChoose,
              taxRate: 1 * item.taxRate,
              materialType: item.sysMaterialType,
              weight: item.weight,
              deliveryDate: item.arrivalDate,
              arrivalDate: item.arrivalDate,
              originalPrice: item.originalPrice
                ? item.originalPrice.toFixed(this.priceDecimal)
                : (0).toFixed(this.priceDecimal),
              reqDetailsId: item.reqDetailsId,
              saleOrderCode: item.saleOrderCode,
              saleOrderId: item.saleOrderId,
              workCode: item.workCode,
              workId: item.workId,
              // number: item.number,
              taxPrice: item.originalPrice
                ? item.originalPrice.toFixed(this.priceDecimal)
                : (0).toFixed(this.priceDecimal)
            }
            const _item2 = this.tableMergeParams(_item)
            this.tableData.content.push(_item2)
          })
        } else {
          // 变更物料
          this.tableData.content[this.currentIndex].materialId =
            selectedList[0].materialId;
          this.tableData.content[this.currentIndex].materialName =
            selectedList[0].name;
          this.tableData.content[this.currentIndex].size = selectedList[0].size;
          this.tableData.content[this.currentIndex].unit = selectedList[0].unit;
        }
      }
      this.$layer.close(this.materialLayerId)
    },
    /**
     * 单据审核
     */
    handleAudit(val) {
      this.stateLoading(val)

      const params = this.commonMergeParams()
      if (params == null) {
        this.stateLoading(val, false)

        return
      }
      purchaseOrderApi
        .purchaseOrderReview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.stateLoading(val, false)

              this.id = res.data.content.id
            }
            this.stateLoading(val, false)

            this.$message.success('审核成功！')
            // 初始化数据
            this.initFormTableData()
          } else {
            this.stateLoading(val, false)
          }
        })
        .catch(() => {
          this.stateLoading(val, false)
        })
    },
    /**
     * 单据反审
     */
    handleUnreview(val) {
      this.stateLoading(val)

      const params = { id: this.id }
      purchaseOrderApi
        .purchaseOrderUnreview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.stateLoading(val, false)

              this.id = res.data.content.id
            }
            this.stateLoading(val, false)

            this.$message.success('反审核成功！')
            // 初始化数据
            this.initFormTableData()
          } else {
            this.stateLoading(val, false)
          }
        })
        .catch(() => {
          this.stateLoading(val, false)
        })
    },
    handleApprove() {
      purchaseOrderApi
        .purchaseOrderApprove(this.id)
        .then((res) => {
          if (res.success) {
            // if (!this.id) {
            //   this.id = res.data.content.id;
            // }
            this.showMessage('成功', '审批成功！', 'success')
            // 初始化数据
            this.initFormTableData()
          }
        })
        .catch(() => { })
    },
    handleUnApprove() {
      purchaseOrderApi
        .purchaseOrderUnApprove(this.id)
        .then((res) => {
          if (res.success) {
            // if (!this.id) {
            //   this.id = res.data.content.id;
            // }
            this.showMessage('成功', '反审批成功！', 'success')
            // 初始化数据
            this.initFormTableData()
          }
        })
        .catch(() => { })
    },
    /**
     * 打开导入单据选择
     */
    showPurchaseOrderImport() {
      // 拿对应的dialog数据
      this.$layer.iframe({
        content: {
          content: PurchaseOrderImport,
          parent: this,
          data: {}
        },
        area: defaultWindowSize(),
        title: '导入单据',
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
        resize: false // 允许拉伸
      })
    },
    /**
     * tabclick
     */
    handleClick() { },
    /**
     * 新增订单-自定义布局数据处理
     */
    hanleLayoutData_add() {
      // 原始数据
      const formDataUpperConfig = findConfig('81')
      const tableDataConfig = findConfig('80')
      const formDataLowerConfig = findConfig('22')
      // 构造编辑列数组
      this.configurationArr = [
        formDataUpperConfig,
        tableDataConfig,
        formDataLowerConfig
      ]
      // 处理后数据(select数据+操作项添加)
      const formDataUpperConfigCopy = JSON.parse(
        JSON.stringify(formDataUpperConfig)
      )
      const formDataLowerConfigCopy = JSON.parse(
        JSON.stringify(formDataLowerConfig)
      )
      const tableDataConfigCopy = JSON.parse(JSON.stringify(tableDataConfig))
      tableDataConfigCopy.layoutDetailsDtos.push(this.emptyColumn)
      // 备份布局配置
      this.add.configurationUpperBak = JSON.parse(
        JSON.stringify(formDataUpperConfigCopy.layoutDetailsDtos)
      )
      this.add.configurationMiddleBak = JSON.parse(
        JSON.stringify(tableDataConfigCopy.layoutDetailsDtos)
      )

      // 特定工厂“到货日期”字段不可改，除admin
      const factory = localStorage.getItem('factory')
      let factoryFlag = null
      if (factory) {
        factoryFlag = factory.indexOf('御天')
      } else {
        factoryFlag = -1
      }
      if (this.id && !isAdmin() && factoryFlag >= 0) {
        this.add.configurationMiddleBak.forEach((item) => {
          if (item.fieldName === 'arrivalDate') {
            item.readonly = true
          }
        })
      }
      if (formDataLowerConfigCopy.layoutDetailsDtos) {
        this.add.configurationLowerBak = JSON.parse(
          JSON.stringify(formDataLowerConfigCopy.layoutDetailsDtos)
        )
      }

      tableDataConfigCopy.layoutDetailsDtos.push(this.tableOperate)
      this.add.configurationUpper = formDataUpperConfigCopy.layoutDetailsDtos
      this.add.configurationMiddle = tableDataConfigCopy.layoutDetailsDtos
      this.add.configurationLower = formDataLowerConfigCopy.layoutDetailsDtos
      this.initTableInputParams(this.add.configurationMiddle)
    },
    /**
     * 编辑列后的更新
     */
    layoutRefresh() {
      this.hanleLayoutData_add()
      // 拿下拉数据
      getSelectData(this.add.configurationUpper)
      // 根据单据状态重新渲染
      this.initFormTableData()
    },
    initTableInputParams(configuration) {
      configuration.forEach((item) => {
        if (item['inputType'] != 'operate' && item['inputType'] != 'text') {
          this.tableInputField[item.fieldName] = ''
        }
      })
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
            formData: this.configurationArr
          }
        },
        area: ['900px', '650px'],
        title: '栏目设置',
        shade: true,
        shadeClose: false,
        offset: iframeLocation(900, 650),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
      })
    },
    /**
     * handleChooseDialog
     */
    handleChooseDialog(val) {
      switch (val) {
        case 'supplierId':
        case 'supplierName':
          this.showChooseClientSupplier()
          break
      }
    },
    showChooseClientSupplier() {
      // 拿对应的dialog数据
      this.$layer.iframe({
        content: {
          content: ChooseClientSupplier,
          parent: this,
          data: {
            funcType: 'supplier',
            enabled: 1,
          }
        },
        area: defaultWindowSize(),
        title: '选择供应商',
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
        resize: true // 允许拉伸
      })
    },
    /**
     * 修改table单元格
     */
    handleTableRowChange(row, fieldName, index, tableData) {
      // 采购价
      row.price = Number(accDiv(row.price, 1, this.priceDecimal))
      row.amount = Number(
        accMul(row.price, row.number, this.amountDecimal)
      )
      let totalAmount = 0
      this.tableData.content.forEach((item) => {
        this.initDefaultVal('amount', item)
        totalAmount = accAdd(totalAmount, item.amount)
      })
      this.totalAmount = totalAmount
    },
    initDefaultVal(fieldName, item) {
      if (!item[fieldName]) {
        item[fieldName] = 0
      }
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType, index) {
      // 删除
      if (handleType == 'delete') {
        this.handleDelete(row, index)
        return
      }
      if (handleType == 'offer') {
        this.showDialog(row, handleType, index)
      }
      if (handleType == "change") {
        this.currentIndex = index;
        this.showChangeMaterial();
        return;
      }
    },
    // 表格删除
    handleDelete(row, index) {
      if (row.id) {
        this.delList.push(row.id)
      }
      this.tableData.content.splice(index, 1)
    },
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type
      })
    },
    /**
     * 打开变更物料选择窗口
     */
    showChangeMaterial() {
      this.multiple = false;
      // 拿对应的dialog数据
      this.materialLayerId = this.$layer.iframe({
        content: {
          content: Material,
          parent: this,
          data: {
            multiple: this.multiple
          }
        },
        area: ["1000px", "740px"],
        title: "导入物料",
        shade: false,
        shadeClose: false,
        offset: iframeLocation(1000, 740),
        maxmin: false, // 开启最大化最小化
        resize: true // 允许拉伸
      });
    },
    // 点击报价 瓦楞物料信息及供应商报价表
    showDialog(row, handleType, index) {
      this.rowIndex = index
      const layerid = this.$layer.iframe({
        content: {
          content: pricingImport, // 传递的组件对象
          parent: this, // 当前的vue对象
          data: { layerid: layerid, materialId: row.materialId || row.corrugatedId } // props
        },
        shadeClose: false, // 点击遮罩是否关闭
        maxmin: true, // 开启最大化最小化
        shade: true,
        area: ['825px', '680px'],
        title: '瓦楞物料信息及供应商报价表',
        cancel: () => {

        }
      })
    },
    pricingPriceOver(data) {
      const { supplierId, supplierName, priceSize, squarePrice, price, outCorrugatedName } = data[0]
      this.$set(this.tableData.content[this.rowIndex], 'priceSize', priceSize)
      this.$set(this.tableData.content[this.rowIndex], 'price', price)
      this.$set(this.tableData.content[this.rowIndex], 'squarePrice', squarePrice)
      this.$set(this.tableData.content[this.rowIndex], 'corrugatedName', outCorrugatedName)
      const formHeader = this.$refs.formUpper.returnFormData()
      this.$set(formHeader, 'supplierName', supplierName)
      this.$set(formHeader, 'supplierId', supplierId)
      this.getSupplierDetails(formHeader.supplierId)
      if (this.tableData.content[this.rowIndex].number > 0) {
        this.handleTableRowChange(this.tableData.content[this.rowIndex], 'taxPrice', this.rowIndex, this.tableData)
      }
    },
    async getSupplierDetails(id) {
      const res = await purchaseOrderApi.getSupplierDetails(id)
      if (res.success) {
        const { linkman, fax, tel, address } = res.data.content
        const formHeader = this.$refs.formUpper.returnFormData()
        this.$set(formHeader, 'linkman', linkman)
        this.$set(formHeader, 'tel', tel)
        this.$set(formHeader, 'fax', fax)
        this.$set(formHeader, 'address', address)
      }
    }

  }
}
</script>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
  // margin-bottom: 10px;
  // padding-bottom: 20px;
  background-color: #e2e0e1;
  border-radius: 3px;
  // margin-top: 5px;
  padding: 0 0 5px 12px;
  position: sticky;
  width: 100%;
  top: 0px;
  left: 0;
  z-index: 4;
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
