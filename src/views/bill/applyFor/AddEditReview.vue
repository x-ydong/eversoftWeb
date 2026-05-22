<template>
  <div class="app-container">
    <div class="add">
      <!-- <div class="documents-title">发票管理</div> -->
      <stamp v-if="state == 'DELETED'" />
      <!-- 上部 -->
      <AdvancedForm
        ref="formUpper"
        :form-name="'formUpper'"
        :configuration="add.configurationUpper"
        :delivery-button-data="add.buttonData"
        :delivery-button-show="add.buttonShow"
        @chooseDialog="handleChooseDialog"
        @selectChange="formSelectChange"
      />

      <!-- 中部 -->
      <div>
        <AdvancedForm
          ref="formMiddle"
          :hide-page="true"
          :form-name="'formMiddle'"
          :configuration="add.configurationMiddle"
          :table-data="tableData"
          :table-height="300"
          :min-height="300"
          :loading="loading"
          @tableBtnClick="tableBtnClick"
          @cell_change="handleTableChange"
        />
      </div>
      <el-divider />
      <div style="font-size: 14px">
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
      <el-divider />

      <!-- 下部 -->
      <AdvancedForm
        ref="formLower"
        :form-name="'formLower'"
        :configuration="add.configurationLower"
        :delivery-button-data="add.buttonData"
        :delivery-button-show="add.buttonShow"
      />
      <!-- <el-divider></el-divider> -->
      <!-- <div>
        <el-row :gutter="24">
          <el-col :span="12">
            <div class="grid-content bg-purple">制单人：{{operateObj.createPeople}}</div>
          </el-col>
          <el-col :span="12">
            <div class="grid-content bg-purple">制单时间：{{operateObj.gmtCreate}}</div>
          </el-col>
        </el-row>
        <el-row :gutter="24" style="margin-top: 10px">
          <el-col :span="12">
            <div class="grid-content bg-purple">审核人：{{operateObj.reviewPeople}}</div>
          </el-col>
          <el-col :span="12">
            <div class="grid-content bg-purple">审核时间：{{operateObj.reviewTime}}</div>
          </el-col>
        </el-row>
      </div>-->
      <div style="height: 60px"></div>
      <div class="buttons">
        <template v-for="(item, index) in add.buttonList">
          <el-button
            v-if="item.status.includes(state)"
            :key="index"
            :loading="item.btnLoading"
            style="margin-top: 5px"
            :type="item.col"
            size="mini"
            @click="handleBtnClick(item.type)"
          >{{ item.text }}</el-button>
        </template>
        <template-print
          v-if="state == 'REVIEWED'|| (state == 'SAVED' && id)"
          :module-name="'INVOICE'"
          :print-template="printTemplate"
        />
      </div>
    </div>
  </div>
</template>

<script>
import * as commonApi from '@/api/common'
import AdvancedForm from '@/components/AdvancedForm'
import Stamp from '@/components/Stamp'
import TemplatePrint from '@/components/TemplatePrint'
import ChooseClientSupplier from '@/components/ChooseClientSupplier'
import * as applyFor from '@/api/bill/applyFor.js'
import {
  findConfig,
  numberToUpper,
  getSelectData
} from '@/utils/configuration.js'
import { buttonDataPermission, buttonPermission } from '@/utils/permission'
import { accMul, accAdd, accDevide, accDiv, accSub } from '@/utils/math.js'
import Import from './Import.vue'
import WorkOrder from '@/components/WorkOrder'
import bus from '@/utils/bus'
import ColumnConfig from '@/components/ColumnConfig'
import { defaultWindowSize, iframeLocation } from '@/utils/index.js'

// 供应商
import { getCustomers } from '@/api/base/supplier'
// 销售单,订单
import { customerName } from '@/api/paperWork/rollCut'
// 物流公司
import { getLogistics } from '@/api/logistics/manage'
// 外协单位
import { getOutSourcer } from '@/api/base/outsourcer'

export default {
  name: 'AddEditReview',
  components: {
    AdvancedForm,
    ChooseClientSupplier,
    Import,
    WorkOrder,
    TemplatePrint,
    Stamp
  },
  props: {
    pageType: {
      type: String,
      default: ''
    },
    id: {
      type: String,
      default: ''
    },
    layerid: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      state: 'SAVED',
      add: {
        buttonList: [
          {
            col: 'primary',
            type: 'importOrder',
            text: '导入单据',
            status: ['SAVED']
          },
          {
            col: 'primary',
            type: 'save',
            text: '保存',
            status: ['SAVED'],
            btnLoading: false,
            btnPermissionSingle: 'invoice:edit'
          },
          {
            col: 'primary',
            type: 'audit',
            text: '审核',
            btnLoading: false,
            status: ['SAVED'],
            btnPermissionSingle: 'invoice:review'
          },
          {
            col: 'primary',
            type: 'unreview',
            text: '反审核',
            btnLoading: false,

            status: ['REVIEWED'],
            btnPermissionSingle: 'invoice:unreview'
          },
          {
            col: 'primary',
            type: 'close',
            text: '关闭',
            status: ['SAVED', 'REVIEWED', 'FINISHED', 'DELETED']
          },
          {
            col: 'warning',
            type: 'edit_column',
            text: '编辑列',
            status: ['SAVED', 'REVIEWED', 'FINISHED', 'DELETED']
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
        width: 100,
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
      extendParams: {},
      operateObj: {
        createPeople: '',
        gmtCreate: '',
        reviewPeople: '',
        reviewTime: ''
      },
      delList: [],
      loading: false,
      onfigurationArr: [],
      originalPrintData: {}, // 审核后打印数据
      printTemplate: {
        // 打印数据
        main: [],
        details: []
      },
      emptyColumn: {
        visible: true
      },
      numberDecimal: localStorage.getItem('numberDecimal'),
      priceDecimal: localStorage.getItem('priceDecimal'),
      amountDecimal: localStorage.getItem('amountDecimal')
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
  created() {
    // 初始化数据
    this.initFormTableData()
    bus.$on('selectOrderData2', this.reception)
    bus.$on('selectedWorkOrder', this.selectedWorkOrder)
    bus.$on('selectData', this.selectedClient)
    bus.$on('refresh', this.layoutRefresh)
    this.add.buttonList = buttonDataPermission(
      this.add.buttonList,
      'btnPermissionSingle'
    )
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off('refresh')
    bus.$off('selectedWorkOrder')
    bus.$off('selectData')
    bus.$off('selectOrderData2')
  },
  mounted() {
    this.hanleLayoutData_add()
    this.$nextTick(() => {
      this.$refs['formUpper'].copyFromData({
        redBlue: '蓝头'
      })
    })
  },
  methods: {
    // 下拉选择改变
    formSelectChange(val, item) {
      if (item.fieldName == 'deptId') {
        const params = { id: val }
        this.deptSelectChange(val, 'id', ['id'])
      }
      // 选择来源为物流单时，隐藏一些字段
      const layout_arr = [
        'materialName',
        'size',
        'unit',
        'number',
        'taxPrice',
        'taxRate',
        'saleOrderCode'
      ]
      if (val === '物流单') {
        for (const i in this.add.configurationMiddle) {
          if (layout_arr.includes(this.add.configurationMiddle[i].fieldName)) {
            this.add.configurationMiddle[i].visible = false
          }
        }
      }
      this.switchInvoiceResource(val)
    },
    // 发票来源选择触发发票抬头
    switchInvoiceResource(val) {
      switch (val) {
        case '采购入库单':
          getCustomers().then(res => {
            if (res.success) {
              this.add.configurationUpper.forEach(item => {
                if (item.fieldName == 'invoiceTitle') {
                  this.$set(item, 'dataSource', res.data.content)
                  this.$set(item, 'dataSourceCopy', res.data.content)
                }
              })
            }
          })
          break
        case '销售出库单':
          customerName().then(res => {
            console.log('销售出库单', this.add.configurationUpper, res)
            if (res.success) {
              this.add.configurationUpper.forEach(item => {
                if (item.fieldName == 'invoiceTitle') {
                  this.$set(item, 'dataSource', res.data.content)
                  this.$set(item, 'dataSourceCopy', res.data.content)
                }
              })
            }
          })
          break
        case '物流单':
          getLogistics().then(res => {
            if (res.success) {
              this.add.configurationUpper.forEach(item => {
                if (item.fieldName == 'invoiceTitle') {
                  this.$set(item, 'dataSource', res.data.content)
                  this.$set(item, 'dataSourceCopy', res.data.content)
                }
              })
            }
          })
          break
        case '订单':
          customerName().then(res => {
            if (res.success) {
              this.add.configurationUpper.forEach(item => {
                if (item.fieldName == 'invoiceTitle') {
                  this.$set(item, 'dataSource', res.data.content)
                  this.$set(item, 'dataSourceCopy', res.data.content)
                }
              })
            }
          })
          break
        case '外协回单':
          getOutSourcer().then(res => {
            if (res.success) {
              this.add.configurationUpper.forEach(item => {
                if (item.fieldName == 'invoiceTitle') {
                  this.$set(item, 'dataSource', res.data.content)
                  this.$set(item, 'dataSourceCopy', res.data.content)
                }
              })
            }
          })
          break
      }
      getSelectData(this.add.configurationUpper)
    },

    // 级联选择
    deptSelectChange(deptId, fieldName, resetFields, selectedVal) {
      const params = { id: deptId }
      this.cascadeSelect(
        '/acl/combo/deptUser',
        params,
        this.add.configurationUpper,
        fieldName,
        resetFields,
        selectedVal
      )
    },
    /**
     * url 下拉框请求
     * params 请求参数
     * configuration 布局相关配置
     * fieldName 下拉框字段名
     * resetFields 需重置下拉框字段名数组
     * selectedVal 下拉框字段选择值
     */
    cascadeSelect(
      url,
      params,
      configuration,
      fieldName,
      resetFields,
      selectedVal
    ) {
      commonApi
        .getComboCascade(url, params)
        .then((res) => {
          if (res.success) {
            configuration.forEach((item) => {
              if (resetFields.includes(item.fieldName)) {
                const formUpperData = this.$refs['formUpper'].returnFormData()
                const formUpperDataCopy = JSON.parse(
                  JSON.stringify(formUpperData)
                )
                if (selectedVal) {
                  formUpperDataCopy[fieldName] = selectedVal
                } else {
                  formUpperDataCopy[fieldName] = ''
                }
                this.$refs['formUpper'].copyFromData(formUpperDataCopy)
                item.dataSource = []
              }
            })
            configuration.forEach((item) => {
              if (item.fieldName == fieldName) {
                item.dataSource = res.data.content ? res.data.content : []
                return
              }
            })
          }
        })
        .catch(() => {})
    },
    // 查询初始化数据
    initFormTableData() {
      if (this.id) {
        const params = { id: this.id }
        applyFor
          .invoiceFindById(params)
          .then((res) => {
            if (res.success) {
              const fromData = res.data.content
              this.state = fromData.state
              this.$refs['formUpper'].copyFromData(fromData)
              this.$refs['formLower'].copyFromData(fromData)
              // // 下拉框人员回显
              this.deptSelectChange(fromData.deptId, 'id', ['id'], fromData.id)
              this.switchInvoiceResource(res.data.content.invoiceResource)
              // 数据表格回显
              this.tableData.content = []
              this.delList = []
              fromData.invoiceApplyDetailsDtoList.forEach((item) => {
                item.currencyTypeId = res.data.content.currencyTypeId || null
                item.amount = item.amount
                  ? item.amount.toFixed(this.amountDecimal)
                  : (0).toFixed(this.amountDecimal)
                item.number = item.number
                  ? item.number.toFixed(this.numberDecimal)
                  : (0).toFixed(this.numberDecimal)
                item.taxPrice = item.taxPrice
                  ? item.taxPrice.toFixed(this.priceDecimal)
                  : (0).toFixed(this.priceDecimal)
                item.taxAmount = item.taxAmount
                  ? item.taxAmount.toFixed(this.amountDecimal)
                  : (0).toFixed(this.amountDecimal);
                (item.taxRate = item.taxRate ? item.taxRate : 0),
                (item.price = item.price
                  ? item.price.toFixed(this.priceDecimal)
                  : (0).toFixed(this.priceDecimal))
                item.invoiceAmount = item.invoiceAmount
                  ? item.invoiceAmount.toFixed(this.amountDecimal)
                  : (0).toFixed(this.amountDecimal)
                item.unusualAmount = item.unusualAmount.toFixed(
                  this.amountDecimal
                )
                item.tax = accSub(item.invoiceAmount, item.amount)
                this.tableData.content.push(item)
              })
              // 缓存拓展参数
              // this.extendParams.workCode = fromData.workCode;
              // this.extendParams.workId = fromData.workId;
              // this.extendParams.saleOrderId = fromData.saleOrderId
              // this.extendParams.saleOrderCode = fromData.saleOrderCode
              // this.extendParams.customerName = fromData.customerName
              // this.extendParams.customerId = fromData.customerId
              // 回显操作人
              // this.operateContent(fromData)
              if (fromData.state != 'SAVED') {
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
                // 释放操作按钮
                if (
                  this.add.configurationMiddleBak.length ==
                  this.add.configurationMiddle.length
                ) {
                  this.add.configurationMiddle.push(this.tableOperate)
                }
              }
              // 赋值原始打印参数
              this.originalPrintData = fromData
              this.printParams()
            }
          })
          .catch(() => {})
          .finally(() => {
            this.loading = false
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
        JSON.stringify(printDataObj.invoiceApplyDetailsDtoList)
      )
      delete printDataObj.invoiceApplyDetailsDtoList
      // 插入人民币大写
      printDataObj.amountUppercase = this.totalAmountUppercase
      this.printTemplate.main.push(printDataObj)
      // -----------------------------打印数据end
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
          // item['readonly'] = true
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
     * 工单选择返回数据
     */
    selectedWorkOrder(row) {
      const formUpperData = this.$refs['formUpper'].returnFormData()
      const formUpperDataCopy = JSON.parse(JSON.stringify(formUpperData))
      formUpperDataCopy.workCode = row.workCode
      formUpperDataCopy.workId = row.workId
      // formUpperDataCopy.saleOrderId = row.orderId
      // formUpperDataCopy.saleOrderCode = row.orderCode
      this.extendParams.workCode = row.workCode
      this.extendParams.workId = row.workId

      // this.extendParams.saleOrderId = row.orderId
      // this.extendParams.saleOrderCode = row.orderCode
      this.$refs['formUpper'].copyFromData(formUpperDataCopy)
    },
    /**
     * 选择客户
     */
    selectedClient(row) {
      const formUpperData = this.$refs['formUpper'].returnFormData()
      const formUpperDataCopy = JSON.parse(JSON.stringify(formUpperData))
      formUpperDataCopy.customerName = row[0].name
      formUpperDataCopy.customerId = row[0].id
      this.extendParams.customerName = row[0].name
      this.extendParams.customerId = row[0].id
      this.$refs['formUpper'].copyFromData(formUpperDataCopy)
    },
    /**
     * 提交公共校验
     */
    commonValid() {
      const validUpper = this.$refs['formUpper'].validateFormData()
      const validMiddle = this.$refs['formMiddle'].validateFormData()
      const validLower = this.$refs['formLower'].validateFormData()
      // 表格数据校验
      if (this.tableData.content.length == 0) {
        this.showMessage('警告', '未导入发票数据', 'warning')
      }
      // 表格数据校验
      const detailValid = true
      if (this.tableData.content.length > 0) {
        this.tableData.content.forEach((item) => {
          if (detailValid == false) {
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
        params['invoiceApplyDetailsDtoList'] = this.tableData.content
        // if (!this.id) {
        params['resourceType'] = 'OTHER'
        // }
        params['id'] = this.id
        params['amount'] = this.totalAmount

        params['delList'] = this.delList
        return params
      }
      return null
    },
    stateLoading(type, state = true) {
      this.add.buttonList.some((v) => {
        if (v.type == type) {
          v.btnLoading = state
        }
      })
    },
    /**
     *按钮列表click事件
     */
    handleClickSave(val) {
      this.stateLoading(val)
      const params = this.commonMergeParams()
      if (params == null) {
        this.stateLoading(val, false)
        return
      }
      applyFor
        .invoiceSave(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id
            }
            this.stateLoading(val, false)
            this.$message.success('保存成功！')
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
     *按钮click事件
     */
    handleBtnClick(val) {
      switch (val) {
        case 'importOrder':
          // 打开导入单据窗口
          this.showimportOrder()
          break
        case 'save':
          this.handleClickSave(val)
          break
        case 'audit':
          this.handleAudit(val)
          break
        case 'unreview':
          this.handleUnreview(val)
          break
        case 'close':
          this.$layer.close(this.layerid)
          bus.$emit('refresh')
          break
        case 'edit_column':
          this.columnConfig()
          break
      }
    },
    /**
     * 单据审核
     */
    handleAudit(val) {
      this.stateLoading(val)

      const params = this.commonMergeParams()
      if (params == null) {
        this.stateLoading(val)
        this.stateLoading(val, false)

        return
      }
      applyFor
        .invoiceReview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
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
      applyFor
        .invoiceUnreview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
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
    /**
     * 打开导入单据选择
     */
    showimportOrder() {
      // 拿对应的dialog数据
      const formUpperData = this.$refs['formUpper'].returnFormData()
      if (formUpperData.invoiceResource) {
        this.ImportLayerId = this.$layer.iframe({
          content: {
            content: Import,
            parent: this,
            data: { invoiceResource: formUpperData.invoiceResource }
          },
          area: defaultWindowSize(),
          title: '发票数据来源',
          shade: true,
          shadeClose: false,
          offset: iframeLocation(),
          maxmin: false, // 开启最大化最小化
          resize: true // 允许拉伸
        })
      } else {
        this.$message.warning('请先选择发票申请来源')
        return
      }
    },
    // 导入订单选择确定
    reception(selectedList) {
      if (
        this.tableData.content.length > 0 &&
        this.tableData.content[0].invoiceResource !=
          selectedList[0].invoiceResource
      ) {
        this.tableData.content = []
      }
      if (selectedList.length > 0) {
        // 去重
        this.tableData.content.forEach((item_2) => {
          selectedList.forEach((item, index) => {
            if (item.resourceDetailsId == item_2.resourceDetailsId) {
              selectedList.splice(index, 1)
            }
          })
        })
        // 赋值
        selectedList.forEach((item) => {
          console.log(item)
          this.tableData.content.push({
            currencyTypeId: item.currencyTypeId || null,
            amount: item.amount
              ? parseFloat(item.amount).toFixed(this.amountDecimal)
              : (0).toFixed(this.amountDecimal),
            materialName: item.materialName,
            materialId: item.materialId,
            number: item.invoiceNumber
              ? item.invoiceNumber.toFixed(this.numberDecimal)
              : (0).toFixed(this.numberDecimal),
            taxPrice: item.taxPrice
              ? item.taxPrice.toFixed(this.priceDecimal)
              : (0).toFixed(this.priceDecimal),
            taxAmount: item.taxAmount
              ? parseFloat(item.taxAmount).toFixed(this.amountDecimal)
              : (0).toFixed(this.amountDecimal),
            taxRate: item.taxRate ? item.taxRate : 0,
            price: accDiv(
              item.taxPrice ? item.taxPrice : 0,
              accAdd(
                1,
                accDiv(item.taxRate ? item.taxRate : 0, 100),
                this.priceDecimal
              )
            ),
            remark: item.remark,
            size: item.size,
            unit: item.unit,
            saleOrderCode: item.saleOrderCode,
            saleOrderId: item.saleOrderId,
            contactId: item.contactId,
            resourceDetailsId: item.resourceDetailsId,
            resourceId: item.resourceId,
            resourceCode: item.resourceCode,
            invoiceAmount: item.invoiceAmount
              ? parseFloat(item.invoiceAmount).toFixed(this.amountDecimal)
              : (0).toFixed(this.amountDecimal),
            unusualAmount: (0).toFixed(this.amountDecimal),
            invoiceResource: item.invoiceResource,
            workId: item.workId,
            workCode: item.workCode,
            resourceType: item.resourceType,
            customerInvoice: item.customerInvoice,
            taxCode: item.taxCode,
            bankName: item.bankName,
            bankCode: item.bankCode,
            inOutDate: item.inOutDate,
            gmtCreate: item.gmtCreate,
            createPeopleId: item.createPeople,
            tax: accSub(item.invoiceAmount, item.amount) // 税额
          })
        })
        // 顶部form赋值
        const formUpperData = this.$refs['formUpper'].returnFormData()
        formUpperData.invoiceTitle = selectedList[0].contactName
        formUpperData.contactId = selectedList[0].contactId
        formUpperData.contactName = selectedList[0].contactName
        formUpperData.contactType = selectedList[0].contactType
        formUpperData.salesmanId = selectedList[0].salesmanId // 业务员ID
        this.$set(formUpperData, 'operatorId', this.$store.getters.user.id)
        // formUpperData.operatorId = this.$store.getters.user.id;
        this.$refs['formUpper'].copyFromData(formUpperData)
      }
      this.$layer.close(this.materialLayerId)
      this.calcTotalAmount()
    },
    /**
     * tabclick
     */
    handleClick() {},
    /**
     * 新增订单-自定义布局数据处理
     */
    async hanleLayoutData_add() {
      // 原始数据
      const formDataUpperConfig = findConfig('1072')
      const tableDataConfig = findConfig('1073')
      const formDataLowerConfig = findConfig('1074')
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
      // 添加空列填充，必须放在操作列上面
      tableDataConfigCopy.layoutDetailsDtos.push(this.emptyColumn)
      // 备份布局配置
      this.add.configurationUpperBak = JSON.parse(
        JSON.stringify(formDataUpperConfigCopy.layoutDetailsDtos)
      )
      this.add.configurationMiddleBak = JSON.parse(
        JSON.stringify(tableDataConfigCopy.layoutDetailsDtos)
      )
      this.add.configurationLowerBak = JSON.parse(
        JSON.stringify(formDataLowerConfigCopy.layoutDetailsDtos)
      )
      tableDataConfigCopy.layoutDetailsDtos.push(this.tableOperate)

      this.add.configurationUpper = formDataUpperConfigCopy.layoutDetailsDtos
      this.add.configurationMiddle = tableDataConfigCopy.layoutDetailsDtos
      this.add.configurationLower = formDataLowerConfigCopy.layoutDetailsDtos

      await getSelectData(this.add.configurationUpper)
      await getSelectData(this.add.configurationMiddle)
      await getSelectData(this.add.configurationLower)
      this.add.configurationUpper.forEach((item) => {
        if (item.fieldName == 'invoiceResource') {
          // 这个data通过权限判断删除没有权限的项目
          let data = [
            {
              key: '0',
              label: '采购入库单',
              value: '采购入库单',
              name: null,
              enableLocation: false,
              btnPermissionSingle: 'invoice:inStorage'
            },
            {
              key: '1',
              label: '销售出库单',
              value: '销售出库单',
              name: null,
              enableLocation: false,
              btnPermissionSingle: 'invoice:sell'
            },
            {
              key: '2',
              label: '物流单',
              value: '物流单',
              name: null,
              enableLocation: false,
              btnPermissionSingle: 'invoice:manage'
            },
            {
              key: '3',
              label: '订单',
              value: '订单',
              name: null,
              enableLocation: false,
              btnPermissionSingle: 'invoice:order'
            },
            {
              key: '4',
              label: '外协回单',
              value: '外协回单',
              name: null,
              enableLocation: false,
              btnPermissionSingle: 'invoice:out'
            }
          ]
          data = buttonDataPermission(data, 'btnPermissionSingle')
          this.$set(item, 'dataSource', data)
          this.$set(item, 'dataSourceCopy', data)
          return
        }
      })
      // 发票类别
      if (!buttonPermission('invoice:type')) {
        this.add.configurationUpper.splice(0, 1)
      }
    },
    /**
     * handleChooseDialog
     */
    handleChooseDialog(val) {
      switch (val) {
        case 'saleOrderCode':
          this.importWorkOrderCode()
          break
        case 'workCode':
          this.importWorkOrderCode()
          break
        case 'customerId':
          this.showChooseClientSupplier()
          break
        case 'customerName':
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
            funcType: 'client',
            enabled: 1,
          }
        },
        area: ['1000px', '650px'],
        title: '选择客户',
        shade: true,
        shadeClose: false,
        offset: iframeLocation(1000, 650),
        maxmin: false, // 开启最大化最小化
        resize: true // 允许拉伸
      })
    },
    importWorkOrderCode() {
      this.$layer.iframe({
        content: {
          content: WorkOrder,
          parent: this,
          data: {}
        },
        area: ['1000px', '650px'],
        title: '导入工单',
        shade: true,
        shadeClose: false,
        offset: iframeLocation(1000, 650),
        maxmin: false, // 开启最大化最小化
        resize: true // 允许拉伸
      })
    },
    /**
     * 修改table单元格
     */
    handleTableChange(val, tableRowData) {
      tableRowData.content.forEach((item, index, arr) => {
        if (item.number && item.invoiceAmount) {
          item.taxAmount = accMul(item.invoiceAmount, 1, this.amountDecimal) // 含税金额
          item.taxPrice = accDevide(
            item.taxAmount,
            item.number,
            this.priceDecimal
          )
          // 含税单价
          item.price = accDiv(
            // 不含税单机
            item.taxPrice ? item.taxPrice : 0,
            accAdd(1, accDiv(item.taxRate ? item.taxRate : 0, 100)),
            this.priceDecimal
          )
          item.amount = accDiv(
            // 不含税金额
            item.taxAmount ? item.taxAmount : 0,
            accAdd(1, accDiv(item.taxRate ? item.taxRate : 0, 100)),
            this.amountDecimal
          )
          item.tax = accSub(item.invoiceAmount, item.amount) // 税额
        }
      })
      this.calcTotalAmount()
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      // 删除
      if (handleType == 'delete') {
        this.handleDelete(row)
        this.calcTotalAmount()
        return
      }
    },
    // 表格删除
    handleDelete(row) {
      this.tableData.content.forEach((item, index, arr) => {
        if (item.materialId == row.materialId) {
          if (row.id) {
            this.delList.push(row.id)
          }
          this.tableData.content.splice(index, 1)
        }
      })
    },
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type
      })
    },

    // 计算合计金额
    calcTotalAmount() {
      const form = {
        invoiceAmount: 0,
        taxAmount: 0,
        amount: 0,
        invoiceActualAmount: 0,
        tax: 0
      }
      // 开票合计
      this.tableData.content.forEach((item, index, arr) => {
        // console.log(item.invoiceAmount,"开票合计");
        if (!item.invoiceAmount) {
          item.invoiceAmount = 0
        }
        if (item.invoiceResource == '物流单') {
          for (let i = 0; i < arr.length; i++) {
            item.invoiceAmount = arr[i].amount
          }
        }
        form.invoiceAmount = accAdd(form.invoiceAmount, item.invoiceAmount)
      })
      // 含税合计
      this.tableData.content.forEach((item, index, arr) => {
        // console.log( item.taxAmount,"含税合计");
        if (!item.taxAmount) {
          item.taxAmount = 0
        }
        if (item.invoiceResource == '物流单') {
          item.taxAmount = item.invoiceAmount
        }
        form.taxAmount = accAdd(form.taxAmount, item.taxAmount)
      })
      // 不含税合计
      this.tableData.content.forEach((item, index, arr) => {
        // console.log(item.price,"不含税合计");
        if (!item.price) {
          item.price = 0
        }
        if (item.invoiceResource == '物流单') {
          item.price = item.invoiceAmount
        }
        form.amount = accAdd(form.amount, item.amount || 0)
      })
      // 实际合计
      this.tableData.content.forEach((item, index, arr) => {
        // console.log(item.invoiceAmount,item.unusualAmount,"实际合计");
        form.invoiceActualAmount += item.invoiceAmount - item.unusualAmount
        if (item.invoiceResource == '物流单') {
          item.invoiceActualAmount = item.invoiceAmount
        }
      })
      // 税额合计
      this.tableData.content.forEach((item, index, arr) => {
        form.tax = accAdd(form.tax, item.tax || 0)
      })

      // 预防取不到Dom元素报错
      setTimeout(() => {
        this.$refs['formLower'].copyFromData(form)
      }, 500)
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
        offset: iframeLocation(900, 650)
      })
    },
    /**
     * 编辑列后的更新
     */
    async layoutRefresh() {
      // 原始数据
      const formDataUpperConfig = findConfig('402')
      const tableDataConfig = findConfig('403')
      const formDataLowerConfig = findConfig('404')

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
      // 备份布局配置
      this.add.configurationUpperBak = JSON.parse(
        JSON.stringify(formDataUpperConfigCopy.layoutDetailsDtos)
      )
      this.add.configurationMiddleBak = JSON.parse(
        JSON.stringify(tableDataConfigCopy.layoutDetailsDtos)
      )
      this.add.configurationLowerBak = JSON.parse(
        JSON.stringify(formDataLowerConfigCopy.layoutDetailsDtos)
      )
      tableDataConfigCopy.layoutDetailsDtos.push(this.tableOperate)
      this.add.configurationUpper = formDataUpperConfigCopy.layoutDetailsDtos
      this.add.configurationMiddle = tableDataConfigCopy.layoutDetailsDtos
      this.add.configurationLower = formDataLowerConfigCopy.layoutDetailsDtos
      // 拿下拉数据
      await getSelectData(this.add.configurationUpper)
      await getSelectData(this.add.configurationMiddle)
      await getSelectData(this.add.configurationLower)
      // 根据单据状态重新渲染
      this.initFormTableData()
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
  position: absolute;
  width: 100%;
  bottom: 0;
  left: 0;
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
