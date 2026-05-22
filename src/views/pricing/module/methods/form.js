import processSelector from '@/components/processSelector'
import openSize from '@/components/OpenSize'
import { queryWorkMate } from '@/api/enum'
import { queryAllMachine } from '@/api/base/machine'
import matrialOption from '@/api/base/material'
import modelOption from '@/api/base/workModel'
import {
  EnumToArray,
  setCalculation,
  formingNumberCalculation,
  loseCalculation,
  lostNumberCalculation,
  posNumCalculation,
  packPosNumCalculation,
  excuteResult,
  materialNumberCalculation,
  printNumberCalculation,
  machFinishNumberCalculation,
  firstAfterWorkNumCalculation,
  formaingWorkNumCalculation
} from '@/utils/nuclear-calc-function'
import CRUD from '@crud/crud'
import columnEditor from '@/components/ColumnEditor2'
import workOption from '@/api/production/workSheet'
import customerSelecter from '@/components/customerSelecter'
import materialSelect from '../../../product/work/module/materialSelect'
import { form } from '@crud/crud'
import crudWork from '@/api/production/work'
import crudCustomer from '@/api/base/customer'
import uploadForm from '../../../product/work/module/upload'
import reorder from '../reorder'
import { parseTime } from '@/utils/index'
import subDialog from '../../../product/work/module/subDialog'
import sopDialog from '../../../product/work/module/sopDialog'
import { mapState } from 'vuex'
import matDialog from '@/components/material'
import nForm from '../pricingForm'
import crudPrice from '@/api/pricing'
import { queryUnionPrsc } from '@/api/base/dict'
import { debug } from 'loglevel'

const defaultForm = {
  id: null,
  code: null,
  writeManName: null,
  writeTime: null,
  boxNumber: null,
  businessMan: null,
  businessType: null,
  deliveryTime: null,
  manuscript: null,
  prodName: null,
  // 用料集合
  pricingMaterialDtoList: [],
  // 部件集合
  pricingPartDtoList: [],
  modelId: null,
  state: null,
  workType: null,
  chids: null,
  follower: null,
  customerName: null,
  customerId: null
}
// 用料
const material = {
  id: null,
  materialId: null,
  partId: null,
  pricingPartName: null,
  planNumber: null,
  purNumber: null,
  requiredTime: null,
  rollCut: null,
  silkFlowHv: null,
  silkFlowLw: null,
  workId: null
}
// 新部件
const newPart = {
  id: '0',
  name: '新的部件'
}
/*
  以下用于工艺选择组件返回数据重组对象
*/
// 印刷
// eslint-disable-next-line no-unused-vars
const printObj = {
  backC: [],
  backSc: [],
  frontC: [],
  frontSc: [],
  id: null,
  machFinishNumber: null,
  machineId: null,
  out: false,
  partId: null,
  planState: null,
  postprintLoss: null,
  printLoss: null,
  processId: null,
  processName: null,
  prod: false,
  produceState: 'NO',
  qc: false,
  readyMin: null,
  rollLength: null,
  stdTime: null,
  workId: null,
  workMin: null
}

// 印后
// eslint-disable-next-line no-unused-vars
const afterObj = {
  dieId: null,
  id: null,
  loss: null,
  number: null,
  out: false,
  partId: null,
  planState: null,
  processId: null,
  processName: null,
  prod: false,
  produceState: 'NO',
  qc: false,
  readyMin: null,
  remark: null,
  stdTime: null,
  workId: null,
  workMin: null
}

// 成型
// eslint-disable-next-line no-unused-vars
const formingObj = {
  id: null,
  loss: null,
  number: null,
  out: false,
  planState: null,
  processId: null,
  processName: null,
  prod: false,
  produceState: null,
  qc: false,
  readyMin: null,
  remark: null,
  stdTime: null,
  workId: null,
  workMin: null
}

// 印前
// eslint-disable-next-line no-unused-vars
const prepressObj = {
  comboNumber: null,
  formeNumber: null,
  id: null,
  number: null,
  out: false,
  pageNumber: null,
  partId: null,
  planState: null,
  processId: null,
  processName: null,
  prod: false,
  produceState: 'NO',
  qc: false,
  readyMin: null,
  setNumber: null,
  spellNumber: null,
  stdTime: null,
  workId: null,
  workMin: null
}

export default {
  name: 'FormSheet',
  components: {
    nForm,
    customerSelecter,
    columnEditor,
    materialSelect,
    processSelector,
    uploadForm,
    reorder,
    openSize,
    subDialog,
    sopDialog,
    matDialog
  },
  mixins: [form(defaultForm)],

  data() {
    return {
      //复选框显示隐藏
      checkboxShow:false,
      // 联机工艺
      unionPrs: [],
      saveable: false,
      // 允许编辑
      editable: true,
      codeTypeSelectVisible: false,
      // 编码类型-打印用
      codeType: [],

      reviewDisable: true,
      // 上一页按钮可用
      btnLastPageEnable: true,
      // 下一页按钮可用
      btnNextPageEnable: true,
      // 当前工单所对应外部数据列表的序号
      sheetIndex: null,
      // 是否允许自动计算
      isCalc: false,
      // 自动计算标识
      autoCalc: true,
      // 新增专色默认提示文字
      colorPointTxt: '输入添加新专色',
      colorRepeat: false,
      // 当前tabs值
      activeTabVal: '0',
      // 当前tab页所代表的部件对象
      currentTab: {},
      // 当前部件裁切纸张类型集合
      currentPartPapers: [],
      // 当前部件印机类型集合
      currentMachines: [],
      tabIndex: null,
      paperIndex: null,
      value: null,
      // 新增专色
      newSpcColor: '',
      // 印色
      colours: [
        {
          label: 'C',
          value: 'C'
        },
        {
          label: 'M',
          value: 'M'
        },
        {
          label: 'Y',
          value: 'Y'
        },
        {
          label: 'K',
          value: 'K'
        }
      ],
      // 纸张丝流：横向/竖向
      silkFlowHv: [
        {
          label: '纵向',
          value: '纵向'
        },
        {
          label: '横向',
          value: '横向'
        }
      ],
      // 纸张丝流：长边/宽边
      silkFlowLw: [
        {
          label: '长边',
          value: '长边'
        },
        {
          label: '宽边',
          value: '宽边'
        }
      ],
      // 专色
      spcColors: [],
      // 交货时间
      deliveryTime: null,
      // 选择的客户对象
      selectedCustomer: {},
      // 成品类型
      productType: [],
      // 印刷标准
      printRule: [],
      // 来搞方式
      manuscript: [],
      // 打样方式
      proofing: [],
      // 工单类型
      workType: [],
      // 包装方式
      packType: [],
      // 质量级别
      qcLevel: [],

      /* 右侧 */

      // 跟单员
      flowManList: [],
      // 业务员数据
      businessManList: [],
      // 选择的档案
      selectedArchive: [],
      // 新增部件弹窗可见
      popoverVisible: false,
      // 产品建模信息
      prodModel: {},
      // 拼版策略
      pasteupType: [],
      // 制版方式
      plateType: [],
      // 用料列数据
      materialsColumn: [],
      // 印前列数据
      prepressColumn: [],
      // 印刷列数据
      printColumn: [],
      // 印后列数据
      afterColumn: [],
      // 成型列数据
      formaingColumn: [],
      // 物料项目类型
      matType: [],
      // 传给子组件的项目类型--枚举
      workMaterial: null,
      // 用料中选择的部件纸张类型id
      materialTypeId: null,
      // 当前所在操作的表格数据--用于传给工艺选择组件
      currentTableData: [],
      // 当前所操作表格类型:印前、印后...--用于工艺组件选择完毕后回传数组归属选择
      groupType: null,
      // 用料--物料选择弹窗参数传输对象
      obj: {},
      // 用料表格新增数据项自增id
      idx: null,
      // 用料表格当前单击选择的行id--前端id&后端id
      currentMatId: null,
      workSheet: {},
      // 显隐开数
      isShowKaishu: false,
      // 日期选择
      pickerOptions: {
        selectableRange: `${parseTime(new Date()).slice(10)}-23:59:59`,
        disabledDate(val) {
          return val.getTime() < Date.now() - 8.64e7
        }
      },
      // 判断是否是重新获得的数据
      isNewData: false,
      matDialogVisible: false,
      canSave: true, // 核价是否允许保存
      showCuser: false
    }
  },

  computed: {
    reviewCheck() {
      let title = ''
      this.form.state === 'REVIEWED' ? (title = '反审核') : (title = '审核')
      return title
    },
    ...mapState({
      tooltipDisabled: state => state.settings.showTip
    })
  },
  watch: {
    'form.state': {
      handler(val) {
        val !== 'SAVED' && val !== 'REVIEWED'
          ? (this.reviewDisable = true)
          : (this.reviewDisable = false)
        val === 'SAVED' || val === null ? this.editable = true : this.editable = false
      }
    },

    colorRepeat: {
      handler(val) {
        val
          ? (this.colorPointTxt = '重复添加！')
          : (this.colorPointTxt = '输入添加专色')
      }
    },

    sheetIndex: {
      handler(val) {
        val > 0
          ? (this.btnLastPageEnable = false)
          : (this.btnLastPageEnable = true)
        val < this.crud.data.length - 1
          ? (this.btnNextPageEnable = false)
          : (this.btnNextPageEnable = true)
        val === null
          ? ((this.btnLastPageEnable = false), (this.btnLastPageEnable = false))
          : ''
      }
    },

    // 监听总申放
    'currentTab.lostNumber': {
      handler() {
        this.materialNumberCalc()
        this.printNumberCalc()
      }
    },

    // 正数
    'currentTab.znumber': {
      handler() {
        this.materialNumberCalc()
        this.machFinishNumber()
        this.firstAfterWorkNumCalc()
      }
    },

    // 领料合计
    'currentTab.materialNumber': {
      handler(newVal, oldVal) {
        if (oldVal && oldVal != undefined) {
          this.cutTimeCalc(this.currentTab)
          this.getMaterialPlanNum(this.currentTab)
          this.printNumberCalc()
        }
      },
    },

    // 小料开数
  'currentTab.paperOpen': {
        handler() {
          if (this.autoCalc && this.isCalc) {
            this.partOpenNumCalc()
            this.printNumberCalc()
            this.machFinishNumber()
            this.firstAfterWorkNumCalc()
            this.lostNumberCalc()
            if (this.form.businessType === 'PACKING') {
              this.packPosNumCalc()
            }
          }
        }
      }, 

    // 工单生产数监听->成型第一道
    'form.orderNumber': {
      handler() {
        this.formaingWorkNumCalc()
      }
    },

    // 贴数->总申放、下机小料数
    'currentTab.postNum': {
      handler() {
        if (this.autoCalc && this.isCalc) {
          this.lostNumberCalc()
          this.machFinishNumber()
          this.formeNumberCalc(this.currentTab)
        }
      },
      deep: true
    },

    // 包装工单--上机小料数->正数
    'form.printNumber': {
      handler() {
        if (this.form.businessType === 'PACKING') {
          this.packPosNumCalc()
        }
      }
    },

    // 根据工单类型获取不同的印前列配置
    'form.businessType': {
      handler(val) {
        if (this.form.businessType === 'PACKING') {
          this.getpackingWorkPrepressTableColumn()
        } else {
          this.getworkPrepressTableColumn()
        }
      }
    }
  },
  methods: {
    listenMonth(e, val) {
      if ((val === "版次" && e > 12) || (val === "版次" && e < 0)) {
        this.$message({
          type: "warning",
          message: "请输入正确月份",
          duration: 1000,
        });
        this.form.bookEdition_2 = 0;
      }
      if ((val === "印刷" && e > 12) || (val === "印刷" && e < 0)) {
        this.$message({
          type: "warning",
          message: "请输入正确月份",
          duration: 1000,
        });
        this.form.bookPrint_2 = 0;
      }
    },
    settlementAmountCalc(row) {
      const rst = (row.stockPrice || 0) * ((row.managementCoefficient || 0) / 100 + 1)
      this.$set(row, 'settlementPrice', rst)
    },

    nuclearPrice() {
      this.$refs.nForm.form = {
        pricingCostMaterialDtoList: [],
        pricingCostOtherDto: {},
        pricingCostProcessDtoList: [],
        pricingCostSummaryDtoList: [],
        pricingCostOfferDto: {}
      }
      if (this.form.id && this.form.pricingPartDtoList.length > 0) {
        // console.log(this.form.state)
        if (this.form.state !== 'SAVED') {
          this.canSave = false
        } else {
          this.canSave = true
        }
        this.$refs.nForm.openDialog(this.form.id)
      } else {
        this.$message.warning('请先填写核报价工单')
        return false
      }
    },

    openMatDialog() {
      if (!this.editable) return
      this.matDialogVisible = true
    },

    reception(val) {
      
      this.form.prodId = val.id
      this.form.prodName = val.name
      this.$set(this.form,'prodSpec',val.size)
      const slist = val.size.split('*')
      this.form.prodLength= slist[0] || 0
      this.form.prodWidth = slist[1] || 0
      this.form.prodHeight  = 0
      if (slist.length > 2) {
        this.form.prodHeight = slist[2]
      }
      this.matDialogVisible = false
    },

    closeMatDialog() {
      this.matDialogVisible = false
    },

    machLock(row) {
      if (!this.editable) return
      if ((row.machineId === null && row.machineId === '') || !row.machineId) {
        this.$confirm('请先选择印机！', '提示', {
          confirmButtonText: '确定',
          type: 'warning'
        })
      } else {
        row.lockMach
          ? this.$set(row, 'lockMach', false)
          : this.$set(row, 'lockMach', true)
      }
    },

    // 获取编码
    getCodeType() {
      crudWork.queryPeintModel("PRODUCTION").then(res => {
        if (res.success) {
          this.codeType = res.data.content
        }
      })
    },

    // 点击打印
    printClick(item) {
      // const fid = sessionStorage.getItem('fid')
      // const url = `${item.reportUrl}&factoryId=${fid}&id=${this.form.id}`
      // window.open(url, '_blank')
      // if (this.form.state === 'SAVED' || this.form.state === 'DELETED') {
      //   // this.$message({
      //   //   message: '请先审核单据',
      //   //   type: 'warning',
      //   //   duration: 1500
      //   // })
      //   return true
      // }
      const printTemplate = { main: [], prepress: [], cut: [], print: [], after: [], corrugationDetails: [], formings: [], processFlow: [], materials: [] }
      const printDataObj = JSON.parse(JSON.stringify(this.form))
      // 打印里面数组里不能套数组
      if (printDataObj.chids) {
        delete printDataObj.chids
      }
      printTemplate.formings = JSON.parse(JSON.stringify(this.form.formings)) // 成型
      if (printTemplate.formings.length == 0) {
        printTemplate.formings[0] = {}
        printTemplate.formings[0].index = ''
        printTemplate.formings[0].processName = ''
        printTemplate.formings[0].number = ''
        printTemplate.formings[0].loss = ''
      } else {
        printTemplate.formings.forEach((res, index) => {
          res.index = index + 1
        })
      }

      // 工序
      this.form.processFlow.map(item => {
        printTemplate.processFlow.push({ processFlow: item })
      })
      printTemplate.processFlow.push({ processFlow: this.form.formProcessFlow })
      this.form.materials.map(item => { delete item.partObj })
      printTemplate.materials = JSON.parse(JSON.stringify(this.form.materials)) // 物料

      for (const i in printDataObj.parts) {
        const item = printDataObj.parts[i] || ''
        // 印前
        item.prepressDtos.map(it => {
          it.partName = item.name || ''
          it.plateDesc = item.plateDesc || ''
          it.remark = item.prepressRemark || ''
          this.pasteupType.forEach(res => {
            if (item.pasteupType === res.value) {
              it.pasteupType = res.label || ''
            }
          })
          printTemplate.prepress.push(it)
        })
        // 裁切
        printTemplate.cut.push({
          name: item.name || '',
          paper: item.paper || '',
          materialSpec: item.materialSpec || '',
          materialNumber: item.materialNumber || '',
          openNumber: item.openNumber || '',
          materialLength: item.materialLength || '',
          materialWidth: item.materialWidth || '',
          print_number: item.print_number || '',
          cuttingRemark: item.cuttingRemark || '',
          remark: item.cuttingRemark || '',
          printNumber: item.printNumber || ''
        })
        // 印刷
        item.printDtos.map(it => {
          delete it.machineObj
          delete it.unionProcess
          delete it.upObjs
          it.partName = item.name || ''
          it.remark = item.printRemark || ''
          it.backC = JSON.stringify([...it.backC]) || ''
          it.backSc = JSON.stringify([...it.backSc]) || ''
          it.frontC = JSON.stringify([...it.frontC]) || ''
          it.frontSc = JSON.stringify([...it.frontSc]) || ''
          printTemplate.print.push(it)
        })
        // 印后
        if (item.afterDtos.length == 0) {
          const it = {}
          it.partName = item.name || ''
          it.goldCodesList = item.goldCodesList || ''
          it.dieCode = item.dieCode || ''
          it.processName = item.processName || ''
          it.loss = item.loss || ''
          it.size = item.size || ''
          it.number = item.number || ''
          printTemplate.after.push(it)
        } else {
          item.afterDtos.map(it => {
            it.partName = item.name || ''
            it.goldCodesList = item.goldCodesList || ''
            it.dieCode = item.dieCode || ''
            printTemplate.after.push(it)
          })
        }
        // 瓦楞
        if (item.corrugationDetails.length == 0) {
          const it = {}
          it.sort = item.sort || ''
          it.usedKg = item.usedKg || ''
          it.type = item.type || ''
          it.materialName = item.materialName || ''
          it.recipe = item.recipe || ''
          it.shrinkageThan = item.shrinkageThan || ''
          it.size = item.size || ''
          it.kg = item.kg || ''
          printTemplate.corrugationDetails.push(it)
        } else {
          item.corrugationDetails.map(it => {
            const itt = JSON.parse(JSON.stringify(it))
            itt.kg = it.usedKg
            printTemplate.corrugationDetails.push(itt)
          })
        }
        printDataObj.corrugationNumber = item.corrugationNumber || ''
        printDataObj.corrugationSize = item.corrugationSize || ''
        printDataObj.heightDirection = item.heightDirection || ''
      }

      delete printDataObj.formings
      delete printDataObj.processFlow
      delete printDataObj.materials
      delete printDataObj.parts
      delete printDataObj.model
      this.printRule.forEach(res => {
        if (printDataObj.printRuleId === res.id) {
          printDataObj.printRuleId = res.name || ''
        }
      })

      printTemplate.main.push(printDataObj) // 工单
      // console.log("printTemplate", printTemplate)
      // 打印
      const templateId = 'b126f428713c41d2819ccb767ddd22ce'
      const obj = []
      obj.push(printTemplate.main)
      obj.push(printTemplate.prepress)
      obj.push(printTemplate.cut)
      obj.push(printTemplate.print)
      obj.push(printTemplate.after)
      obj.push(printTemplate.formings)
      obj.push(printTemplate.processFlow)
      obj.push(printTemplate.materials)
      obj.push(printTemplate.corrugationDetails)

      console.log('工单打印', obj)
      const params = {
        templateId: templateId,
        json: JSON.stringify(obj),
        format: 'html',
        inline: true
      }
      previewForm(params)
        .then((res) => {
          const iframe = document.createElement('iframe')
          iframe.style.display = 'none'
          document.body.appendChild(iframe)
          const doc = iframe.contentWindow.document
          doc.write(res.data)
          doc.close()
          iframe.contentWindow.print()
        })
        .catch(() => { })
    },

    procSop() {
      // if (!this.editable) return
      const params = {
        currentPart: this.currentTab,
        pricingFormingDtoList: this.form.pricingFormingDtoList,
        prodName: this.form.prodName,
        workCode: this.form.code,
        form: this.form,
        module:'pricing'
      }
      this.$refs.sopDialog.openDialog(params)
    },

    // 接受裁切sop
    getCutSop(val) {
      this.currentTab.cutSop = val
    },

    // 分版
    subEdition() {
      const list = this.form.pricingPartDtoList.map(item => {
        return {
          partName: item.name,
          partId: item.id
        }
      })
      this.$refs.subDialog.openDialog(list, this.form.id)
    },

    // 强制更新--解决印后表外协、质检无法渲染勾选的问题
    forceUpadate() {
      this.$forceUpdate()
    },

    // 拼版策略改变
    pasteupTypeChange(e) {
      if (
        this.currentTab.pricingPrepressDtoList &&
        this.currentTab.pricingPrepressDtoList.length > 0
      ) {
        // 工单里有页数，这里没有，所以不需要做判断
        // if (this.form.businessType === 'PACKING') {
        const obj = this.getPrepressPlateData()
        e === 'DOUBLE'
          ? (this.$set(this.currentTab, 'setNumber', 2),
          this.$set(obj, 'setNumber', 2))
          : (this.$set(this.currentTab, 'setNumber', 1),
          this.$set(obj, 'setNumber', 1))
          // 包装贴数为1
        this.$set(this.currentTab, 'postNum', 1)
        // } else {
        //   e === 'DOUBLE'
        //     ? this.$set(
        //       this.currentTab,
        //       'postNum',
        //       Math.ceil(this.currentTab.setNumber / 2)
        //     )
        //     : this.$set(
        //       this.currentTab,
        //       'postNum',
        //       Math.ceil(this.currentTab.setNumber)
        //     )
        // }
        this.pointCheck()
        if (e === 'LR_TURN' || e === 'UD_TURN') { this.changePrintColor() }
        this.formeNumberCalc()
        if (e === 'NONE') {
          this.$set(this.currentTab, 'editable', false)
        } else {
          this.$set(this.currentTab, 'editable', true)
        }
      }
    },

    // 拼版为左右翻、天地翻时，正反印色相同
    changePrintColor() {
      this.currentTab.pricingPrintDtoList.forEach(item => {
        item.backC = item.frontC
        item.backSc = item.frontSc
      })
    },

    // 手输套数改变--会改变贴数但是这里不会触发与贴数相关的公式计算！！
    setNumberChange(row) {
			this.$set(this.currentTab, 'postNum', 1)

			this.currentTab.pasteupType === 'DOUBLE' ?
			  this.$set(this.currentTab, 'postNum', Math.ceil(row.setNumber / 2)) :
			  this.$set(this.currentTab, 'postNum', Math.ceil(row.setNumber))

			
      // if (this.form.businessType === 'PACKING') {
      //   this.$set(this.currentTab, 'postNum', 1)
      // } else {
      //   this.currentTab.pasteupType === 'DOUBLE'
      //     ? this.$set(this.currentTab, 'postNum', Math.ceil(row.setNumber / 2))
      //     : this.$set(this.currentTab, 'postNum', Math.ceil(row.setNumber))
      // }

      if (row.setNumber % 2 === 1 && this.currentTab.pasteupType === 'DOUBLE') {
        this.$alert(
          '正反套印，套数最少为2，且套数必须为2的倍数，请修改！',
          '提示',
          {
            confirmButtonText: '确定'
          }
        )
      }
      // this.prepressTimeCalc(row)
    },

    // 印前标准工时
    prepressTimeCalc(row) {
      const rst = row.setNumber * (row.workMin || 0) + (row.readyMin || 0)
      this.$set(row, 'stdTime', rst)
    },

    // 裁切工时
    cutTimeCalc(part) {
      const rst =
        (part.cutReadyMin || 0) + part.materialNumber * (part.cutWorkMin || 0)
      this.$set(part, 'cutStdTime', rst)
    },

    // 印刷工时
    printTimeCalc(row) {
      const rst =
        (row.readyMin || 0) +
        (row.printLoss || 0 + row.machFinishNumber || 0) * (row.readyMin || 0)
      this.$set(row, 'stdTime', rst)
    },

    // 其他工时
    timeCalc(row) {
      const rst = (row.readyMin || 0) + (row.number || 0) * (row.workMin || 0)
      this.$set(row, 'stdTime', rst)
    },

    // 自动计算触发的工时计算:印后、成型
    autoTimeCalc(list) {
      if (list && list !== null && list.length > 0) {
        list.forEach(row => {
          const rst =
            (row.readyMin || 0) + (row.number || 0) * (row.workMin || 0)
          this.$set(row, 'stdTime', rst)
        })
      }
    },

    // 接收返回的翻单表单信息
    getReOrderForm(form) {
      this.form = { ...form }
      this.getProductType()
      this.backProdType()
      this.backValShow()
      this.getPackType()
      this.getQcLevel()
      this.backPart()
      this.queryCutPaperType()
      // 回显印机
      this.queryMachine()
      this.comboNumberChange()
       console.log(this.form ,'翻单数据') 
      this.toggleSelection('formingTable', this.form.pricingFormingDtoList)
      this.reviewDisable = true
      // 在翻单后本次生产数需清0
      this.currentTab.productNumber = 0
    },

    // 翻单
    openReorder() {
      if (!this.form.prodId) {
        this.$message.warning('请先选择成品名称')
        return false
      }
      if (!this.form.customerId) {
        this.$message.warning('请先选择客户')
        return false
      }
      this.$refs.reorder.openDialog(this.form.customerId, this.form.prodId)
    },

    // 补单
    async replaceOrder() {
      const calcFlag = this.isCalc
      this.isCalc = false
      const res = await workOption.replaceOrder(this.form.id)
      if (res.success) {
        this.form = { ...res.data.content }
        this.toggleSelection('formingTable', this.form.pricingFormingDtoList)
        this.backProdType()
        this.backPart()
        // 部件名称回显
        this.backValShow()
      }
      this.isCalc = calcFlag
    },
    // 印机选择
    selectMachine(e,row){
      const machColor = this.currentMachines.filter(item=>item.id == e)
      console.log('印机选择',this.currentMachines,e,machColor)
      this.$set(row, 'machColor', machColor.length ? machColor[0].color : 0)
      this.printTimesCalc(row)
    },

    // 修改
    modifyOrder() {
      const calcFlag = this.isCalc
      this.isCalc = false
      this.$confirm(
        '工单' + this.form.code + '修改之后会产生新的编号，确定进行修改吗',
        '提示',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      )
        .then(() => {
          workOption.modifyOrder(this.form.id).then(res => {
            if (res.success) {
              this.form = { ...res.data.content }
              this.form.pricingPartDtoList.forEach((item, index) => {
                item.id = index + ''
              })
              this.toggleSelection('formingTable', this.form.pricingFormingDtoList)
              this.backProdType()
              this.backPart()
              // 用料部件名称回显
              this.backValShow()
            }
          })
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消',
            duration: 1000
          })
        })
      this.isCalc = calcFlag
    },

    // 成型任务数计算
    formaingWorkNumCalc() {
      if (this.autoCalc) {
        const num = formaingWorkNumCalculation(this.form)
        if (this.form.pricingFormingDtoList && this.form.pricingFormingDtoList.length > 0) {
          this.$set(this.form.pricingFormingDtoList[0], 'number', num)
          this.afterWorkNumCalc(this.form.pricingFormingDtoList)
        }
        this.autoTimeCalc(this.form.pricingFormingDtoList)
      }
    },

    // 第一道印后任务数计算
    firstAfterWorkNumCalc() {
      if (this.autoCalc) {
        const num = firstAfterWorkNumCalculation(this.currentTab)
        if (this.currentTab.pricingAfterDtoList && this.currentTab.pricingAfterDtoList.length > 0) {
          this.$set(this.currentTab.pricingAfterDtoList[0], 'number', num)
          this.afterWorkNumCalc(this.currentTab.pricingAfterDtoList)
        }
      }
    },

    // 后续任务数处理--每个任务数等于上一个任务数-上一个损耗
    afterWorkNumCalc(list) {
      for (const i in list) {
        if (i > 0) {
          const number =
            parseInt(list[i - 1].number) - parseInt(list[i - 1].loss || 0)
          this.$set(list[i], 'number', number)
        }
      }
      this.autoTimeCalc(this.currentTab.pricingAfterDtoList)
    },

    // 第一道下机小料数计算
    machFinishNumber() {
      if (this.autoCalc && this.isCalc) {
        const rst = machFinishNumberCalculation(
          this.currentTab,
          this.form.businessType
        )
        if (this.currentTab.pricingPrintDtoList && this.currentTab.pricingPrintDtoList.length > 0) {
          this.$set(this.currentTab.pricingPrintDtoList[0], 'machFinishNumber', rst)
          if (this.currentTab.pricingPrintDtoList.length > 1) {
            this.afterMachFinishNumberCalc(this.currentTab.pricingPrintDtoList)
          }
          this.currentTab.pricingPrintDtoList.forEach(item => {
            this.printTimesCalc(item)
          })
        }
      }
    },

    // 后续小料数计算
    afterMachFinishNumberCalc(list) {
      for (const i in list) {
        if (i > 0) {
          const machFinishNumber =
            parseInt(list[i - 1].machFinishNumber) -
            parseInt(list[i - 1].printLoss || 0)
          this.$set(list[i], 'machFinishNumber', machFinishNumber)
        }
      }
      // 触发印后第一道任务数计算
      this.firstAfterWorkNumCalc()
    },

    // 上机小料数计算
    printNumberCalc() {
      if (this.autoCalc && this.isCalc) {
        this.$nextTick(()=>{
          console.log('开数计算上机小料数');
          console.log(this.currentTab.printNumber);
          console.log( this.currentTab.materialNumber,this.currentTab.paperOpen)
          this.materialNumberCalc()
          this.currentTab.printNumber = printNumberCalculation(
            this.currentTab,
            this.form.businessType
          )
          console.log(this.currentTab.printNumber,'赋值后打印');
        })
        
      }
    },

    // 联拼数改变
    comboNumberChange() {
      this.partOpenNumCalc()
      this.printNumberCalc()
    },

    // 领料合计计算
    materialNumberCalc() {
      if (this.autoCalc && this.isCalc) {
        this.currentTab.materialNumber = materialNumberCalculation(this.currentTab)
      }
    },

    // 总申放计算
    lostNumberCalc() {
      if (this.autoCalc && this.isCalc) {
        const rst = lostNumberCalculation(this.currentTab)
        this.$set(this.currentTab, 'lostNumber', rst)
      }
    },

    // 印损改变触发
    printLossChange(row) {
      if (this.autoCalc && this.isCalc) {
        this.lostNumberCalc()
        this.machFinishNumber()
        this.printTimeCalc(row)
        this.printTimesCalc(row)
      }
    },

    // 装损计算
    loseCalc() {
      const rst = loseCalculation(this.currentTab, this.form)
      if (this.currentTab.pricingPrintDtoList.length > 0 && this.currentTab.pricingPrintDtoList) {
        this.currentTab.pricingPrintDtoList.forEach(ele => {
          const postprintLoss = excuteResult(rst)
          this.$set(ele, 'postprintLoss', postprintLoss)
        })
      }
      if (this.autoCalc) {
        // 触发下机小料数计算
        this.machFinishNumber()
        // 触发第一道印后任务数计算
        this.firstAfterWorkNumCalc()
        // 成型任务数计算触发
        this.formaingWorkNumCalc()
        // 触发总申放计算
        this.lostNumberCalc()
      }
    },

    // 非包装工单裁切--正数计算
    posNumCalc() {
      if (this.autoCalc && this.isCalc) {
        console.log(this.form.businessType)
        if (this.form.businessType === 'PACKING' ) {
          this.printNumberCalc()
        }else if(this.form.businessType === 'LABEL'){
					this.packPosNumCalc()
				} else {
					const pasteupTypeBusinessType = ['BUSINESS','BOOK']
					// 商务、书刊、票据 正数计算
					if (pasteupTypeBusinessType.includes(this.form.businessType)) {
						// 正数=（部件本次生产数×部件张数）/部件开数
						// 部件张数：部件页数/2
						// 拼版策略为单面印刷 ：部件张数=部件页数
						// 其他拼版策略 ： 部件张数=部件页数/2
						const prepress = this.getPrepressPlateData()
						console.log(prepress,'prepress')
						let zhangNumbre = prepress.pageNumber
						if (this.currentTab.pasteupType !== 'SINGLE'){
						 zhangNumbre = zhangNumbre / 2
						}
						const machineSelectedch = ["胶印","丝印","数码"]
						const machineSelecteden = ["OFFSET","SCREEN","DIGITAL"]
						// console.log(this.currentMachines,'currentMachinescurrentMachines',) // printTypeDesc
						const printTypeDesc = this.currentMachines.filter(item=>item.id == this.currentTab.pricingPrintDtoList[0].machineId)
						let _printTypeDescCh = printTypeDesc.length > 0 ? printTypeDesc[0].printTypeDesc : ''
						let _printTypeDescZh = printTypeDesc.length > 0 ? printTypeDesc[0].printType : ''
						console.log(printTypeDesc,'printTypeDesc')
						if( machineSelectedch.includes( _printTypeDescCh)  || machineSelecteden.includes(_printTypeDescZh)){ //
							if(this.form.businessType === 'BUSINESS' || this.form.businessType === 'BOOK' ){
								const res  = excuteResult((Number(this.currentTab.productNumber) * zhangNumbre) / Number(this.currentTab.partOpen))
								this.currentTab.znumber = Math.ceil(res)
							}
						}else if(!_printTypeDescZh || !_printTypeDescCh){ // 
							const res  = excuteResult((Number(this.currentTab.productNumber) * zhangNumbre) / Number(this.currentTab.partOpen))
							this.$nextTick(()=>{
								this.currentTab.znumber = Math.ceil(res)
							})
						
						}else{
							const res  =  excuteResult((Number(this.currentTab.productNumber) * zhangNumbre) / Number(this.currentTab.partOpen))
							this.currentTab.znumber = res
						}
					}
          // this.currentTab = posNumCalculation(this.currentTab, pageNum)
          // 计算
          this.printNumberCalc()
        }
      }
    },

    // 部件开数
    partOpenNumCalc() {
      if (this.autoCalc && this.isCalc) {
        const plate = this.getPrepressPlateData()
        const num = (plate.comboNumber || 0) * (plate.spellNumber || 0) * (this.currentTab.paperOpen || 0)
        this.$set(this.currentTab, 'partOpen', num)
        if (this.form.businessType === 'PACKING') {
          this.packPosNumCalc()
        } else {
          this.posNumCalc()
        }
        // setTimeout(() => {          
        //     this.printNumberCalc();
        // }, 0);
      }
    },

    // 包装工单--正数计算
    packPosNumCalc() {
      if (this.autoCalc && this.isCalc) {
        this.currentTab = packPosNumCalculation(this.currentTab)
      }
    },

    // 改变用料计划数
    getMaterialPlanNum(part) {
      if (this.form.pricingMaterialDtoList && this.form.pricingMaterialDtoList.length > 0) {
        this.form.pricingMaterialDtoList.forEach(item => {
          if (item.pricingPartName === part.name) {
            const planNum = part.materialNumber
            if (item.workMaterial == 'ACCESSORIES' || item.workMaterial == 'PANEL' || item.workMaterial == 'PRINTINK') {
              // this.$set(item, 'planNumber', null)
            } else {
              this.$set(item, 'planNumber', planNum)
            }
            if((item.unit.indexOf("公斤")!=-1|item.unit.indexOf("KG")!=-1)|item.unit.indexOf("kg")!=-1|item.unit.indexOf("千克")!=-1){
              this.$set(item, 'planNumber', Math.ceil(this.currentTab.materialNumber*this.currentTab.paperWeight*Number(item.size.split("*")[0]*this.currentTab.materialWidth)*0.000000001))
            }
          }
        })
      }
    },

    // 获取当前部件印前制版工艺数据
    getPrepressPlateData() {
      if (
        this.currentTab.pricingPrepressDtoList &&
        this.currentTab.pricingPrepressDtoList.length > 0
      ) {
        const data = this.currentTab.pricingPrepressDtoList.find(item => {
          return item.isDefault === true
        })
        return data
      } else { // 如果没有制版
        const obj = {}
        return obj
      }
    },

    // 正面印色全选
    frontCselectAll(row) {
      if (row.frontC && row.frontC.length < this.colours.length) {
        row.frontC = []
        this.colours.map(item => {
          row.frontC.push(item.value)
        })
        this.$forceUpdate()
      } else {
        row.frontC = []
      }
      if (this.currentTab.pasteupType == 'LR_TURN' || this.currentTab.pasteupType == 'UD_TURN') {
        this.changePrintColor()
      }

      this.formeNumberCalc()
    },

    // 反面印色全选
    backCselectAll(row) {
      if (row.backC && row.backC.length < this.colours.length) {
        row.backC = []
        this.colours.map(item => {
          row.backC.push(item.value)
        })
        this.$forceUpdate()
      } else {
        row.backC = []
      }
      if (this.currentTab.pasteupType == 'LR_TURN' || this.currentTab.pasteupType == 'UD_TURN') { this.changePrintColor() }
      this.formeNumberCalc()
    },

    // 印色选择回调->版数计算
    colorSelect(val, row) {
      if (this.currentTab.pasteupType == 'LR_TURN' || this.currentTab.pasteupType == 'UD_TURN') { this.changePrintColor() }
      this.formeNumberCalc()
      this.printTimesCalc(row)
    },

    spColorSelect(val, row) {
      if (this.currentTab.pasteupType == 'LR_TURN' || this.currentTab.pasteupType == 'UD_TURN') { this.changePrintColor() }
      this.formeNumberCalc()
    },

    // 印前版数计算
    formeNumberCalc() {
      if (this.autoCalc) {
        const num = formingNumberCalculation(this.currentTab)
        const data = this.getPrepressPlateData()
        this.$set(data, 'formeNumber', num)
      }
    },

    // 印前--页数变更->1.正数  2.套数
    pageNumChange(row) {
      if (this.autoCalc && this.isCalc) {
        if (row.pageNumber % 2 === 1) {
          this.$message.warning('页数请输入偶数！')
          return
        }
        // 套数计算
        this.setNumberCalculation(row)
        // 正数计算
        this.posNumCalc()
      }
    },

    // 拼版数
    spellNumberChange(row) {
      if (this.autoCalc && this.isCalc) {
        this.partOpenNumCalc()
        this.setNumberCalculation(row)
      }
    },

    // 印前--套数计算  套数->贴数->1.总申放  2.下机小料数
    setNumberCalculation(row) {
      if (this.autoCalc && this.isCalc) {
        setCalculation(row)
        // 设置贴数--postNum
        this.currentTab.pasteupType === 'DOUBLE'
          ? this.$set(this.currentTab, 'postNum', Math.ceil(row.setNumber / 2))
          : this.$set(this.currentTab, 'postNum', Math.ceil(row.setNumber))
        // 正反套印情况下单数提示
        if (
          row.setNumber % 2 === 1 &&
          this.currentTab.pasteupType === 'DOUBLE'
        ) {
          this.$alert(
            '正反套印，套数最少为2，且套数必须为2的倍数，请修改！',
            '提示',
            {
              confirmButtonText: '确定'
            }
          )
        }
        //正数计算
        this.packPosNumCalc()
        // 触发总申放计算
        this.lostNumberCalc()
        // 触发下机小料计算
        this.machFinishNumber()
      }
    },

    // 获取专色
    getSpecialColor() {
      crudWork.querySpecialColor().then(res => {
        if (res.success) {
          this.spcColors = res.data.content
        }
      })
    },

    [CRUD.HOOK.beforeToCU](crud, form) {
      this.getSpecialColor()
      this.getPackType()
      this.getQcLevel()
      this.getWorkType()
      this.getProofing()
      this.getManuScript()
      this.getPrintRule()
      this.getProductType()
      this.queryPasteupType()
      this.queryPlateType()
      this.getMaterialColumn()
      this.getPrintTableColumn()
      this.getFormaingTableColumn()
      this.getWorkAfterTableColumn()
      this.queryWorkMate()
    },

    [CRUD.HOOK.afterToCU](crud, form) {
      this.productType = []
      this.sheetIndex = 0
    },

    [CRUD.HOOK.beforeToEdit](crud, form) {
      this.querySheet(form.id)
      this.getUnionPrs()
    },

    // 编辑获取工单详情
    async querySheet(id) {
      // 记录当前的自动计算标识
      // const calcFlag = this.autoCalc
      this.isCalc = false
      const res = await crudPrice.queryById(id)
      if (res.success) {
        this.form = res.data.content
        this.getProductType()
        this.backProdType()
        this.getPackType()
        this.getQcLevel()
        this.backPart()
        this.backValShow()
        // this.queryCutPaperType()
        // 回显印机
        this.queryMachine()
        // 当前工单序号
        const index = this.crud.data.findIndex(item => item.id === id)
        this.sheetIndex = index
        this.toggleSelection('formingTable', this.form.pricingFormingDtoList)
      }
    },

    /* 新增成功后--上下页切换不可用 */
    // 上一页
    lastPage() {
      const id = this.crud.data[this.sheetIndex - 1].id
      this.querySheet(id)
    },

    // 下一页
    nextPage() {
      const id = this.crud.data[this.sheetIndex + 1].id
      this.querySheet(id)
    },
    upVisChange(e) {
      if (e) {
        this.getUnionPrs()
      }
    },
    upChange(val, row) {
      const list = []
      if (val && val.length > 0) {
        val.forEach(item => {
          list.push(item.id)
        })
      }
      this.$set(row, 'unionProcess', list)
      const plateData = this.getPrepressPlateData()
      const num = this.calcUnionPrsToForme() * this.currentTab.postNum
      const colorNum = formingNumberCalculation(this.currentTab)
      console.log(plateData)
      if (plateData.formeNumber) {
        plateData.formeNumber = num + colorNum
      } else {
        this.$set(plateData, 'formeNumber', num)
      }
    },
    // 计算联机工艺影响的版数问题
    calcUnionPrsToForme() {
      let num = 0
      this.currentTab.pricingPrintDtoList.forEach(item => {
        if (item.upObjs) {
          item.upObjs.forEach(ele => {
            if (ele.addForme) {
              num++
            }
          })
        }
      })
      return num
    },
    // 获取联机工艺
    async getUnionPrs() {
      const res = await queryUnionPrsc()
      if (res.success) {
        this.unionPrs = res.data.content
      }
    },

    // 回显成品类型
    backProdType() {
      const obj = {
        id: this.form.modelId
      }
      this.$set(this.form, 'model', obj)
    },

    /*
      部件回显，默认高亮第一个tab页，当前激活部件对象页切换到对应的数据
    */
    backPart() {
      console.log(this.form,'backpart')
      if (this.form.pricingPartDtoList && this.form.pricingPartDtoList.length > 0) {
        this.activeTabVal = this.form.pricingPartDtoList[0].id
        const tabObj = this.form.pricingPartDtoList.find(item => {
          return item.id === this.activeTabVal
        })
         this.currentTab = tabObj
        this.queryCutPaperType()
        this.tableCheckFunction(tabObj)
        // 回显每个部件的纸张类型
        this.form.pricingPartDtoList.forEach(part => {
          const obj = {
            label: part.paperWeight + 'g' + part.paper,
            paperId: part.paperId,
            paperWeight: part.paperWeight
          }
          this.$set(part, 'cutPaperType', obj)
        })
        // 这里需要重新设置贴数--postNum
        if (this.form.businessType === 'PACKING') {
          this.$set(this.currentTab, 'postNum', 1)
        } else {
          if (this.currentTab.pricingPrepressDtoList && this.currentTab.pricingPrepressDtoList.length > 0) {
            console.log(this.currentTab.pricingPrepressDtoList, 'this.currentTab.pricingPrepressDtoList')
            this.currentTab.pasteupType === 'DOUBLE'
              ? this.$set(
                this.currentTab,
                'postNum',
                Math.ceil(this.currentTab.pricingPrepressDtoList[0].setNumber / 2)
              )
              : this.$set(
                this.currentTab,
                'postNum',
                Math.ceil(this.currentTab.pricingPrepressDtoList[0].setNumber)
              )
          }
        }
        this.currentTab.pricingPrintDtoList.forEach(item => {
          const upObjs = []
          item.unionProcess.forEach(ele => {
            const obj = this.unionPrs.find(ins => ins.id === ele)
            upObjs.push(obj)
          })
          this.$set(item, 'upObjs', upObjs)
        })
      } else {
        this.currentTab = {}
      }
    },
 
    // 用料部件名称下拉回显
    backValShow() {
      if (this.form.pricingMaterialDtoList && this.form.pricingMaterialDtoList.length > 0) {
        this.form.pricingMaterialDtoList.forEach(item => {
          const obj = {
            name: item.pricingPartName,
            // 翻单时已清除部件id
            id: item.partId ? item.partId : null
          }
          this.$set(item, 'partObj', obj)
        })
      }
    },

    [CRUD.HOOK.beforeToAdd]() {
      this.clearSheet()
    },

    [CRUD.HOOK.afterToAdd]() {
      this.selectedCustomer = {}
    },

    /*
      表格全选事件--复选框回显解决
    */
    handleSelectAll(rows, tableData) {
      if (rows.length > 0) {
        rows.forEach(row => {
          row.prod = true
        })
      } else {
        if (tableData) {
          tableData.forEach(row => {
            row.prod = false
          })
        }
      }
    },

    /*
      根据表格数据prod为true勾选复选框
    */
    toggleSelection(tableName, tableData) {
      this.$nextTick(() => {
        if (tableData !== null && tableData !== undefined) {
          tableData.forEach(row => {
            if (row.prod) {
              this.$refs[tableName].toggleRowSelection(row, true)
            }
          })
        }
      })
    },

    /*
     列表选择项事件--改变对应行的prod生产：true/false
    */
    handleSelectionChange(selection, row) {
      const obj = selection.find(item => {
        return item === row
      })
      obj ? (row.prod = true) : (row.prod = false)
    },

    /*
     用于列配置组件调用完毕后刷新表格data绑定的数据--防止列移动时某些组件渲染错误
    */
    refreshColumn(tableType) {
    
      if (tableType === 'prepress') {
        const arr = [...this.currentTab.pricingPrepressDtoList]
        this.currentTab.pricingPrepressDtoList = []
        this.currentTab.pricingPrepressDtoList = [...arr]
      }
      if (tableType === 'print') {
        const arr = [...this.currentTab.pricingPrintDtoList]
        this.currentTab.pricingPrintDtoList = []
        this.currentTab.pricingPrintDtoList = [...arr]
      }
      if (tableType === 'after') {
        const arr = [...this.currentTab.pricingAfterDtoList]
        this.currentTab.pricingAfterDtoList = []
        this.currentTab.pricingAfterDtoList = [...arr]
      }
      this.tableCheckFunction(this.currentTab)
      if (tableType === 'formaing') {
        const arr = [...this.form.pricingFormingDtoList]
        this.form.pricingFormingDtoList = []
        this.form.pricingFormingDtoList = [...arr]
        this.toggleSelection('formingTable', this.form.pricingFormingDtoList)
      }
      if (tableType === 'materials') {
        const arr = [...this.form.pricingMaterialDtoList]
        this.form.pricingMaterialDtoList = []
        this.form.pricingMaterialDtoList = [...arr]
      }
    },

    // 执行审核
    reviewSheet() {
      this.form.state === 'SAVED' ? this.review() : this.disReview()
    },

    // 审核
    async review() {
      const res = await crudPrice.review(this.form)
      if (res.success) {
        /*this.$message({
          message: '审核中...',
          type: 'success',
          duration: 1000
        })*/
        this.$message.success("审核成功！");
        this.form.state = res.data.content.state
        this.crud.refresh()
        this.canSave = false
      }
    },

    // 反审核
    async disReview() {
      const res = await crudPrice.unreview(this.form.id)
      if (res.success) {
        /*this.$message({
          message: '操作成功',
          type: 'success',
          duration: 1000
        })*/
        this.$message.success("反审核成功！");
        this.form.state = res.data.content.state
        this.crud.refresh()
        this.canSave = true
      }
    },

    // 校验部件名称重复
    checkPartName(list) {
      let flag = 0
      list.forEach(part => {
        const list2 = list.filter(item => part.id !== item.id)
        list2.forEach(ele => {
          if (ele.name === part.name) {
            flag = 1
          }
        })
      })
      if (flag === 1) {
        return true
      } else return false
    },

    pointCheck() {
      const plateData = this.getPrepressPlateData()
      if (
        plateData.setNumber % 2 === 1 &&
        this.currentTab.pasteupType === 'DOUBLE'
      ) {
        this.$alert(
          '正反套印，制版套数最少为2，且套数必须为2的倍数，请修改！',
          '提示',
          {
            confirmButtonText: '确定'
          }
        )
        return false
      } else {
        return true
      }
    },

    // 保存--新增/更新
    saveSheet() {

      if (!this.form.customerId) {
        this.$message.warning('请先选择客户名称')
        return false
      }
      if (!this.form.orderNumber) {
        this.$message.warning('请先输入订单数量')
        return false
      }
      if (this.form.pricingPartDtoList.length === 0) {
        this.$message.warning('请先增加一个部件')
        return false
      }
      this.saveable = true
      if (this.form.pricingMaterialDtoList && this.form.pricingMaterialDtoList.length > 0) {
        let count = 0
        this.form.pricingMaterialDtoList.forEach(item => {
          item.pricingPartName === '' || item.pricingPartName === null ? count++ : ''
        })
        if (count > 0) {
          this.$message.error('请为用料表的数据选择用料对应的部件！')
          this.saveable = false
          return
        }
      }
      const nameCheck = this.checkPartName(this.form.pricingPartDtoList)
      if (nameCheck) {
        this.$message.warning('部件名称重复！')
        this.saveable = false
        return
      }
      const numCheck = this.pointCheck()
      if (!numCheck) {
        this.saveable = false
        return
      }
      let rst = false
      this.form.pricingPartDtoList.forEach(item => {
        item.pricingPrepressDtoList.forEach(ele => {
          if (
            ele.pageNumber > 99999 ||
            ele.spellNumber > 99999 ||
            ele.comboNumber > 99999 ||
            ele.setNumber > 99999 ||
            ele.formeNumber > 99999
          ) {
            rst = true
          }
        })
      
				if (item.pricingPrepressDtoList) {
					item.pricingPrepressDtoList.forEach(i => { // 印前
						if(i.sop){
							i.sop = i.sop.toString()
						}
					})
				}
				if (item.pricingPrintDtoList) {
					item.pricingPrintDtoList.forEach(i => { // 印刷
						if(i.sop){
							i.sop = i.sop.toString()
						}
					})
				}
				if (item.pricingAfterDtoList) {
					item.pricingAfterDtoList.forEach(i => { // 印后
						if(i.sop){
							i.sop = i.sop.toString()
						}
					})
				}
				if (item.cutSop) {
					if(item.cutSop){
						item.cutSop = item.cutSop.toString()
					}
				}
				if (this.form.businessType == 'GRAVURE') {
					item.cutProd = false
				}
			})
			this.form.pricingFormingDtoList.forEach(item=>{
				if(item.sop){
					item.sop = item.sop.toString()
				}
			})
      if (rst === true) {
        this.$message.warning('最大数据不能超过99999！请修改！')
        this.saveable = false
        return
      }
      this.lostNumberCalc() // 防止原先没有自动计算，后面才勾上的自动计算导致的总申放实际数据不一致
      const flag = this.form.pricingPartDtoList.every(item => { return item.pasteupType != null })
      if(this.form.bookPrint_2&&this.form.bookPrint_2.length==1)this.form.bookPrint_2='0'+this.form.bookPrint_2
      if(this.form.bookPrint_3&&this.form.bookPrint_3.length==1)this.form.bookPrint_3='0'+this.form.bookPrint_3
      this.form.id && flag ? this.updateWorkSheet() : this.addWorkSheet()
      this.compare()
      form.id === null
        ? (this.reviewDisable = true)
        : (this.reviewDisable = false)
    },

    // 后端校对
    compare() {
      crudWork.compare(this.form)
    },

    // 新增工单
    async addWorkSheet() {
      const calcFlag = this.isCalc
      // this.form.prodId = this.form.modelId
      this.form.state = 'SAVED'
      this.form.planState = 'NO'
      this.form.produceState = 'NO'
      this.isCalc = false
      // 清除部件id
      this.form.pricingPartDtoList.forEach(item => {
        item.produceState = 'NO'
        item.planState = 'NO'
        item.id = null
      })

      this.form.pricingMaterialDtoList.forEach(item => {
        item.partId = null
        item.id = null
      })

      this.form.pricingFormingDtoList.forEach(item=>{
        item.id =null
      })

      const res = await crudPrice.save(this.form)
      if (res.success) {
        this.$message({
          message: '新增工单成功！',
          type: 'success',
          duration: 1000
        })
        this.saveable = false
        this.form = res.data.content
        this.backPart()
        this.toggleSelection('formingTable', this.form.pricingFormingDtoList)
        // 部件名称回显
        this.backValShow()
        this.backProdType()
        // 禁用上下翻页
        this.sheetIndex = null
        this.crud.refresh()
      } else {
        this.form.pricingPartDtoList.forEach((ele, index) => {
          this.$set(ele, 'id', index.toString())
        })
        this.saveable = false
        this.backPart()
        // this.form.businessType = type
      }
      this.saveable = false
      this.isCalc = calcFlag
    },

    // 更新工单
    async updateWorkSheet() {
      const calcFlag = this.isCalc
      this.isCalc = false
      // 更新清用料部件名称id还需要判断这个id对应的部件是否为新增
      this.form.pricingMaterialDtoList.forEach(item => {
        const part = this.form.pricingPartDtoList.find(ele => {
          return ele.id === item.partId
        })
        if (part) {
          if (part.isNew) {
            item.partId = null
          }
        }
      })
      // 清除部件id
      this.form.pricingPartDtoList.forEach(item => {
        if (item.isNew) {
          item.id = null
        }
      })
      // 清用料id
      this.form.pricingMaterialDtoList.forEach(item => {
        if (item.isNew) {
          item.id = null
        }
      })
      const res = await crudPrice.save(this.form)
      if (res.success) {
        this.$message.success("保存成功！");
        this.saveable = false
        this.form = res.data.content
        this.toggleSelection('formingTable', this.form.pricingFormingDtoList)
        this.backProdType()
        this.backPart()
        // 部件名称回显
        this.backValShow()
        this.crud.refresh()
      }
      this.saveable = false
      this.isCalc = calcFlag
    },

    // 启动新增时清空表单
    clearSheet() {
      // 清除之前存储的tab页数据
      this.currentTab = {}
      Object.keys(this.form).forEach(key => {
        if (Array.isArray(this.form[key])) {
          this.form[key] = []
        } else {
          this.form[key] = null
        }
      })
      if (this.crud.props) {
        this.form.businessType = this.crud.props.businessType
      }
    },

    /*
      description:获取组件返回的工艺数组，给指定表格
                  "PREPRESS": "印前",
                  "PRINT": "印刷",
                  "POSTPRINT": "印后",
                  "FORMING": "成型"
                  当印后和成型工艺操作后重新触发一遍任务数计算
    */
    finishProcessSelect(list) {
      // 复选框要有默认值false,否则无法勾选
      list.forEach(item => {
        // 如果原先传入数据有值，则不改变，新增数据无值，赋予默认值false
        item.hasOwnProperty('prod') ? '' : this.$set(item, 'prod', true)
        item.qc ? '' : this.$set(item, 'qc', false)
      })
      this.groupType === 'PREPRESS'
        ? this.$set(this.currentTab, 'pricingPrepressDtoList', [...list])
        : this.groupType === 'PRINT'
          ? (this.$set(this.currentTab, 'pricingPrintDtoList', [...list]),
          this.machFinishNumber(),
          this.loseCalc())
          : this.groupType === 'POSTPRINT'
            ? (this.$set(this.currentTab, 'pricingAfterDtoList', [...list]),
            this.loseCalc(),
            this.machFinishNumber(),
            this.firstAfterWorkNumCalc())
            : this.groupType === 'FORMING'
              ? (this.$set(this.form, 'pricingFormingDtoList', [...list]),
              this.formaingWorkNumCalc(),
              this.loseCalc())
              : ''
      this.currentTab.pricingAfterDtoList.forEach(item => {
        if (!item.time&&item.time!=0)item.time = 1
      })
      this.tableCheckFunction(this.currentTab)
      this.toggleSelection('formingTable', this.form.pricingFormingDtoList)
      this.$forceUpdate()
    },

    // 打开工艺选择弹窗
    openProcessDialog(data, groupType) {
      if (!this.editable) {
        return
      }
      if (data === null || data === undefined) {
        this.currentTableData = []
      } else {
        this.currentTableData = [...data]
      }
      this.groupType = groupType
      this.$nextTick(() => {
        this.$refs.prcstr.openProcessDialog()
        this.$refs.prcstr.getTypeByGroup(groupType)
      })
    },

    // 自定义添加专色
    addOption() {
      if (this.newSpcColor === '') {
        return
      } else {
        const obj = this.spcColors.find(item => {
          return item.name === this.newSpcColor
        })
        if (obj) {
          this.colorRepeat = true
          setTimeout(() => {
            this.colorRepeat = false
          }, 1500)
        } else {
          this.spcColors.push({
            id: this.newSpcColor,
            name: this.newSpcColor
          })
        }
      }
      this.newSpcColor = ''
    },

    // 添加部件
    showAddPart() {
      if (this.form.modelId !== null && this.form.modelId !== '') {
        modelOption.queryById(this.form.modelId).then(res => {
          if (res.success) {
            // 这里直接存储查询获得的产品建模数据
            this.prodModel = res.data.content
            // 添加“新的部件”对象--只加一遍
            this.prodModel.parts.unshift(newPart)
            this.prodModel.processes.forEach(item => {
              this.$set(item, 'qc', false)
              this.$set(item, 'out', false)
              this.$set(item, 'prod', true)
            })
          }
        })
      }
    },

    // 成品类型选择更换时更换成型表格中的数据
    prodModleChange(val) {
      val
        ? ((this.form.modelId = val.id), (this.form.modelName = val.name))
        : ''
      if (this.form.modelId !== null && this.form.modelId !== '') {
        modelOption.queryById(this.form.modelId).then(res => {
          if (res.success) {
            // 这里直接存储查询获得的产品建模数据
            this.prodModel = res.data.content
            // 添加“新的部件”对象--只加一遍
            this.prodModel.parts.unshift(newPart)
            this.prodModel.processes.forEach(item => {
              this.$set(item, 'qc', false)
              this.$set(item, 'out', false)
              this.$set(item, 'prod', true)
            })
            console.log('this.prodModel.processes',this.prodModel.processes)
            this.form.pricingFormingDtoList = [...this.prodModel.processes]
            this.toggleSelection('formingTable', this.form.pricingFormingDtoList)
          }
        })
      }
    },

    /*  tabs标签页--tabFunction */
    // 上传
    uploadFile() {
      if (!this.form.id) {
        return this.$message({
          message: '工单未保存不能上传',
          type: 'warning'
        })
      }
      this.workSheet.workId = this.form.id
      this.workSheet.code = this.form.code
      this.workSheet.prodName = this.form.prodName
      this.workSheet.customerName = this.form.customerName
      const parts = []
      this.form.pricingPartDtoList.forEach(part => {
        const obj = {
          id: part.id,
          name: part.name
        }
        parts.push(obj)
      })
      this.$set(this.workSheet, 'parts', parts)
      this.$set(this.workSheet,'module','pricing')
      this.$refs.fileform.openDialog()
    },

    // 复制部件
    partCopy() {
      if (!this.editable) return
      if (this.form.pricingPartDtoList.length > 0) {
        // workOption.copyPart(this.currentTab).then(res => {
        //   if (res.success) {
        //     const index = ++this.tabIndex + ''
        //     const copyPart = res.data.content
        //     copyPart.id = index
        //     // 给新增的部件添加临时字段，用于清空id时做判断该部件是否为当前操作时新增的
        //     this.$set(copyPart, 'isNew', true)
        //     this.form.pricingPartDtoList = this.form.pricingPartDtoList.concat(copyPart)
        //     this.backPart()
        //   }
        // })

        const index = ++this.tabIndex + ''
        const copyPart = JSON.parse(JSON.stringify(this.currentTab))
        copyPart.id = ''
        copyPart.pid = ''
        copyPart.pricingAfterDtoList.forEach(it => {
          it.id = ''
          it.pid = ''
        })
        copyPart.pricingPrepressDtoList.forEach(it => {
          it.id = ''
          it.pid = ''
        })
        copyPart.pricingPrintDtoList.forEach(it => {
          it.id = ''
          it.pid = ''
        })
        copyPart.id = index
        // 给新增的部件添加临时字段，用于清空id时做判断该部件是否为当前操作时新增的
        this.$set(copyPart, 'isNew', true)
        this.form.pricingPartDtoList = this.form.pricingPartDtoList.concat(copyPart)
        this.backPart()
      } else {
        this.$message.error('当前无部件..')
      }
    },

    // 删除部件
   async removeTab(targetName) {
      const currentTabName = this.form.pricingPartDtoList.filter(i=>i.id == targetName)
      const res = await this.$confirm(`是否确认删除当前部件：${currentTabName[0].name}`, '提示', {
        distinguishCancelAndClose: true,
        confirmButtonText: '确定',
        cancelButtonText: '取消'
      })
      if (res !== 'confirm') {
        return
      }

      const tabList = this.form.pricingPartDtoList
      let activeTabVal = this.activeTabVal
      if (activeTabVal === targetName) {
        tabList.forEach((tab, index) => {
          if (tab.id === targetName) {
            const nextTab = tabList[index + 1] || tabList[index - 1]
            if (nextTab) {
              activeTabVal = nextTab.id
            }
          }
        })
      }
      this.activeTabVal = activeTabVal
      this.form.pricingPartDtoList = tabList.filter(tab => tab.id !== targetName)
      this.currentTab = tabList.find(item => {
        return item.id === activeTabVal
      })
      if (this.form.pricingPartDtoList.length === 0) {
        this.currentTab = {}
      }
      this.tableCheckFunction(this.currentTab)
    },
    // 印次计算
    printTimesCalc(row){
      console.log(row,1111111111)

      
      const machColor = this.currentMachines.filter(item=>item.id == row.machineId)
      console.log('印机选择',machColor)
      this.$set(row, 'machColor', machColor.length ? machColor[0].color : 0)
     

      const prenum = excuteResult(parseInt(row.printLoss)) + parseInt(row.machFinishNumber) //  印损 + 下机小料数
      let passnum = 0
      let frontCn = 0
      if (row.frontC && row.frontSc) { // 正面印色 正面专色
        frontCn = ((0 || row.frontC.length) + (0 || row.frontSc.length))
      }
      // debugger 
      let rst = 0
      if (this.currentTab.pasteupType === 'SINGLE') {
        passnum = excuteResult(Math.ceil(frontCn / parseInt(row.machColor)))
      } else { 
        let backCn = 0
        if (row.backC && row.backSc) { //反面印色 反面专色
          backCn = ((0 || row.backC.length) + (0 || row.backSc.length))
        }
        // frontCn / 	机器颜色 + backCn / 机器颜色
        passnum = excuteResult(Math.ceil(frontCn / parseInt(row.machColor)) + Math.ceil(backCn / parseInt(row.machColor)))
        // debugger
      }
      // rst = Math.ceil(excuteResult(prenum * passnum / this.currentTab.postNum))
      rst = Math.ceil(excuteResult(prenum * passnum))
      console.log(rst,22222222222)
      // debugger
      this.$set(row, 'times', rst)
    },

    // 点击tab切换印前、裁切、印刷、印后的表格数据
    clickTab(tab) {
      const calcFlag = this.autoCalc
      this.autoCalc ? (this.autoCalc = false) : ''
  
      const tabObj = this.form.pricingPartDtoList.find(item => {
        return item.id === tab.name
      })
      this.currentTab = tabObj
      this.queryCutPaperType()
      this.tableCheckFunction(tabObj)
      // this.autoCalc = true
      // 这里需要重新设置贴数--postNum
      if (this.form.businessType === 'PACKING') {
        this.$set(this.currentTab, 'postNum', 1)
      } else {
        this.currentTab.pasteupType === 'DOUBLE'
          ? this.$set(
            this.currentTab,
            'postNum',
            Math.ceil(this.currentTab.pricingPrepressDtoList[0].setNumber / 2)
          )
          : this.$set(
            this.currentTab,
            'postNum',
            Math.ceil(this.currentTab.pricingPrepressDtoList[0].setNumber)
          )
      }
      this.autoCalc = calcFlag
    },

    // 部件三个表格复选框勾选事件
    tableCheckFunction(part) {
      this.toggleSelection('processTable', part.pricingPrepressDtoList)
      this.toggleSelection('printTable', part.pricingPrintDtoList)
      this.toggleSelection('afterTable', part.pricingAfterDtoList)
    },

    // 确定增加哪些部件通过selected标识筛选
    sureAddPart() {
      const list = this.prodModel.parts.filter(item => {
        return item.selected
      })
      const ids = []
      list.forEach(item => {
        ids.push(item.id)
      })
      // 获取接口转换部件数据
      crudPrice.modelToPart(ids).then(res => {
        if (res.success) {
          const newParts = res.data.content
          newParts.forEach(item => {
            const index = ++this.tabIndex + ''
            item.id = index // 临时id ，tab定位用,保存时要清空
            // 给新增的部件添加临时字段，用于清空id时做判断该部件是否为当前操作时新增的
            this.$set(item, 'isNew', true)
          })
          if (!this.form.pricingPartDtoList) {
            this.$set(this.form, 'pricingPartDtoList', newParts)
          } else {
            this.form.pricingPartDtoList = this.form.pricingPartDtoList.concat(newParts)
          }
          this.activeTabVal = this.form.pricingPartDtoList[this.form.pricingPartDtoList.length - 1].id
          const tabObj = this.form.pricingPartDtoList.find(item => {
            return item.id === this.activeTabVal
          })
          newParts.forEach(ele => {
            if (this.form.orderNumber !== null && this.form.orderNumber !== '') {
              ele.productNumber = this.form.orderNumber
            } else {
              tabObj.productNumber = 0
            }
          })
          this.currentTab = tabObj
          this.tableCheckFunction(tabObj)
        }
      })
      this.popoverVisible = false
    },

    // 选中的显示‘√’符号
    partCheck(item) {
      item.selected
        ? (item.selected = !item.selected)
        : this.$set(item, 'selected', true)
    },
    /* tabFunction end */

    // 获取印前列配置
    getworkPrepressTableColumn() {
      crudPrice.queryPreTable().then(res => {
        if (res.success) {
          // 在选择为工单标签，印前，不显示页数
          if(this.crud.props.businessType ==='LABEL'){
            this.prepressColumn  =   res.data.content.filter(item=>{
              return item.title !== "页数"
            })
          }else{
            this.prepressColumn = res.data.content
          }
        }
      })
    },

    // 获取包装印前列配置
    getpackingWorkPrepressTableColumn() {
      workOption.getPackingWorkPrepressTableColumn().then(res => {
        if (res.success) {
          this.prepressColumn = res.data.content
        }
      })
    },

    // 获取印刷列配置
    getPrintTableColumn() {
      crudPrice.queryPrintTable().then(res => {
        if (res.success) {
          this.printColumn = res.data.content.filter(item => {
            return item.field !== 'prod'
          })
        }
      })
    },

    // 获取成型列配置
    getFormaingTableColumn() {
      crudPrice.queryFormingTable().then(res => {
        if (res.success) {
          this.formaingColumn = res.data.content
        }
      })
    },

    // 获取印后列配置
    getWorkAfterTableColumn() {
      crudPrice.queryAfterTable().then(res => {
        if (res.success) {
          this.afterColumn = res.data.content
        }
      })
    },

    /* 用料--function */
    // 单选表格--用于单行删除
    handleCurrentChange(row) {
      if (row) {
        this.currentMatId = row.id
      }
    },

    // 用于子组件调用，接受返回的物料信息--data; 根据下标index，将相应数据填入
    getSelectMaterial(data, index) {
      const obj = this.form.pricingMaterialDtoList[index]
      console.log(obj, 'obj')
      /* if((data.unit.indexOf("公斤")!=-1|data.unit.indexOf("KG")!=-1)|data.unit.indexOf("kg")!=-1|data.unit.indexOf("千克")!=-1){
        const rst = (parseInt(this.currentTab.positiveNumberKg) || 0) + (parseInt(this.currentTab.lostNumberKg) || 0)
        this.$set(obj, 'planNumber', rst)
      }else{
        this.$set(obj, 'planNumber', this.currentTab.materialNumber)
      } */

      // 辅料 计划数自定义
      if (obj.workMaterial == 'ACCESSORIES' || obj.workMaterial == 'PANEL' || obj.workMaterial == 'PRINTINK') {
        this.$set(obj, 'planNumber', null)
      } else {
        this.$set(obj, 'planNumber', this.currentTab.materialNumber)
      }
      if((data.unit.indexOf("公斤")!=-1|data.unit.indexOf("KG")!=-1)|data.unit.indexOf("kg")!=-1|data.unit.indexOf("千克")!=-1){
        this.$set(obj, 'planNumber', Math.ceil(this.currentTab.materialNumber*this.currentTab.paperWeight*Number(data.size.split("*")[0]*this.currentTab.materialWidth)*0.000000001))
      }
      // console.log(this.currentTab.materialNumber,this.currentTab.paperWeight,Number(data.size.split("*")[0]),this.currentTab.materialWidth)
      this.$set(obj, 'unit', data.unit)
      this.$set(obj, 'materialId', data.id)
      this.$set(obj, 'materialName', data.name)
      this.$set(obj, 'size', data.size)
      this.$set(obj, 'materialUnit', data.unit)
      this.$set(obj, 'stockPrice', data.finalPrice)
      this.$set(obj, 'managementCoefficient', data.coefficient)
    },

    // 打开物料选择弹窗
    openMaterialDialog(row, index) {
      if (!this.editable) return
      this.workMaterial = row.workMaterial
      const part = this.form.pricingPartDtoList.find(ele => {
        return ele.name === row.pricingPartName
      })
      this.obj.paperId = part.paperId
      this.obj.paperWeight = part.paperWeight
      const tableName = 'matTable'
      this.$nextTick(() => {
        this.$refs.matser.openDialog(index, this.obj, tableName)
      })
    },

    // 获取物料项目类型
    queryWorkMate() {
      queryWorkMate().then(res => {
        if (res.success) {
          this.matType = EnumToArray(res.data)
        }
      })
    },

    // 选取部件名称切换回调
    partNameChange(val, row) {
      console.log(row, 'row')
      // row.partId = val.id
      row.pricingPartName = val.name
      const planNum = ''
      const rst = this.form.pricingPartDtoList.find(item => {
        return item.name === val.name
      })
      if (rst !== undefined) {
        /* planNum = rst.materialNumber
        this.$set(row, 'planNumber', planNum) */
      }
      // 获取选择的部件的纸张类型id，当选择的项目为原料时
      this.obj.paperId = val.paperId
      this.obj.paperWeight = val.paperWeight
      this.obj.workMaterial = val.workMaterial
      this.materialTypeId = val.paperId
    },

    // 获取用料列配置
    getMaterialColumn() {
      crudPrice.queryMaterialTable().then(res => {
        if (res.success) {
          this.materialsColumn = res.data.content
        }
      })
    },

    // 用料新增项
    addMatrialItem() {
      const obj = {
        ...material
      }
      obj.id = ++this.idx
      this.$set(obj, 'isNew', true)
      // console.log(this.form);
      if (!this.form.pricingMaterialDtoList) {
        const list = []
        this.$set(this.form, 'pricingMaterialDtoList', list)
      }
      this.form.pricingMaterialDtoList.push(obj)
    },

    // 删除用料项
    delMatrialItem() {
      this.$refs.matTable.setCurrentRow()
      this.form.pricingMaterialDtoList = this.form.pricingMaterialDtoList.filter(item => {
        return item.id !== this.currentMatId
      })
      this.currentMatId = null
    },
    /* 用料--end */

    // 印机选择框下拉触发回调
    machineSelectVisible(e) {
      if (e) {
        this.queryMachine()
      }
    },

    // 查询印机
    queryMachine() {
      queryAllMachine().then(res => {
        if (res.success) {
          this.currentMachines = res.data.content
        }
      })
    },

    // 裁切纸张类型选值变化
    cutPaperChange(obj) {
      this.currentTab.paperWeight = obj.weight
      this.currentTab.paper = obj.materialType
      this.currentTab.paperId = obj.materialTypeId
      // this.printNumberCalc()
    },

    // 裁切纸张类型下拉框触发回调
    paperSelectVisible(e) {
      if (e) {
        this.queryCutPaperType()
      }
    },

    // 查询裁切纸张类型
    async queryCutPaperType() {
      let modelPartId = ''
      !this.currentTab.modelPartId
        ? (modelPartId = 0)
        : (modelPartId = this.currentTab.modelPartId)
      const res = await matrialOption.getPartPaper(modelPartId)
      if (res.success) {
        const list = res.data.content
        list.forEach(item => {
          const label = item.weight + 'g' + item.materialType
          this.$set(item, 'label', label)
        })
        this.currentPartPapers = list
      }
    },

    // 获取拼版策略
    queryPasteupType() {
      workOption.getPastUp().then(res => {
        if (res.success) {
          this.pasteupType = EnumToArray(res.data)
        }
      })
    },

    // 获取制版方式
    queryPlateType() {
      workOption.getPlateType().then(res => {
        if (res.success) {
          this.plateType = res.data.content
        }
      })
    },

    // 成品类型下拉框出现回调
    queryProductType(e) {
      if (e) {
        this.getProductType()
      }
    },
    // 获取成品类型
    getProductType() {
      workOption.getProductType(this.form.businessType).then(res => {
        this.productType = res.data.content
      })
    },

    // 印刷标准下拉框出现回调
    queryPrintRule(e) {
      if (e) {
        this.getPrintRule()
      }
    },
    // 获取印刷标准
    getPrintRule() {
      workOption.getPrintRule().then(res => {
        this.printRule = res.data.content
      })
    },

    // 来稿方式下拉框出现回调
    queryManuScript(e) {
      if (e) {
        this.getManuScript()
      }
    },
    // 获取来稿方式
    getManuScript() {
      workOption.getManuScript().then(res => {
        this.manuscript = res.data.content
      })
    },

    // 打样方式下拉框出现回调
    queryProofing(e) {
      if (e) {
        this.getProofing()
      }
    },
    // 获取打样方式
    getProofing() {
      workOption.getProofing().then(res => {
        this.proofing = res.data.content
      })
    },

    // 工单类型下拉框出现回调
    queryWorkType(e) {
      if (e) {
        this.getWorkType()
      }
    },
    // 获取工单类型
    getWorkType() {
      workOption.getWorkType().then(res => {
        this.workType = res.data.content
      })
    },

    // 包装方式下拉框出现回调
    queryPackType(e) {
      if (e) {
        this.getPackType()
      }
    },
    // 获取包装方式
    getPackType() {
      workOption.getPackType().then(res => {
        this.packType = res.data.content
      })
    },

    // 质量级别下拉框出现回调
    queryQcLevel(e) {
      if (e) {
        this.getPackType()
      }
    },
    // 获取包装方式
    getQcLevel() {
      workOption.getQcLevel().then(res => {
        this.qcLevel = res.data.content
      })
    },

    // 选择客户弹窗
    openCusSelecter() {
      if (this.editable) {
        this.showCuser = true
      }
    },

    // 选择档案弹窗
    openArchiveDialog() {
      if (!this.editable) return
      this.$refs.archser.openDialog()
    },

    // 获取选择的档案
    getSelectArchive(archive) {
      this.selectedArchive = archive
      this.currentTab.archiveName = archive.name
      this.currentTab.archiveId = archive.id
      this.currentTab.archiveCode = archive.code
    },

    // 获取组件选择的客户
    getSelectCustomer(customer) {
      this.selectedCustomer = customer
      if (customer.defaultSaleManItem !== null) {
        this.form.businessMan = customer.defaultSaleManItem.username
      }
      this.form.follower = customer.defaultFollower
      this.form.customerName = customer.name
      this.form.customerId = customer.id
    },

    // 根据客户id查询业务员
    queryBusManById() {
      crudCustomer.getBusManByCusId(this.form.customerId).then(res => {
        if (res.success) {
          this.businessManList = res.data.content
        }
      })
    },

    // 根据客户id查询跟单员
    queryFowManById() {
      crudCustomer.getFowManByCusId(this.form.customerId).then(res => {
        if (res.success) {
          this.flowManList = res.data.content
        }
      })
    },

    // 接收小料开数
    receiveSize(data) {
      if (data) {
        this.$set(this.currentTab, 'paperOpen', data.open)
        this.$set(
          this.currentTab,
          'materialLength',
          data.size.match(/(\S*)\*/)[1]
        )
        this.$set(
          this.currentTab,
          'materialWidth',
          data.size.match(/\*(\S*)/)[1]
        )
        this.$set(this.currentTab, 'openSizeImg', data.openSizeImg)
        this.partOpenNumCalc()
        this.printNumberCalc()
        this.machFinishNumber()
        this.firstAfterWorkNumCalc()
        this.lostNumberCalc()
        if (this.form.businessType === 'PACKING') {
          this.packPosNumCalc()
        }
      }
      this.isShowKaishu = false
    }
  }
}
