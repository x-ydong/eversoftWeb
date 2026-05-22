import processSelector from '@/components/processSelector'
import openSize from '@/components/OpenSize'
import {
  queryWorkMate
} from '@/api/enum'
import {
  queryAllMachine
} from '@/api/base/machine'
import modelOption from '@/api/base/workModel'
import {
  EnumToArray,
  setCalculation,
  formingNumberCalculation,
  loseCalculation,
  excuteResult,
} from '@/utils/common-function'
import columnEditor from '@/components/ColumnEditor2'
import workOption from '@/api/production/workSheet'
import customerSelecter from '@/components/customerSelecter'
import materialSelect from '@/views/product/work/module/materialSelect'
import {
  form
} from '@crud/crud'
import crudWork from '@/api/production/work'
import crudCustomer from '@/api/base/customer'
import uploadForm from '@/views/product/work/module/upload'
import dieModelSelect from '@/views/product/work/module/dieModelSelect'
import reorder from '@/views/product/work/module/reorder'
import {
  parseTime
} from '@/utils/index'
import subDialog from '@/views/product/work/module/subDialog'
import sopDialog from '@/views/product/work/module/sopDialog'
import {
  mapState
} from 'vuex'
import crudBom from '@/api/production/bom'
import IntervalIssue from '@/components/IntervalIssue'
import valuation from '@/components/IntervalIssue/valuation'
import matDialog from '@/components/material'
import {
  orderCacheAddCache,
} from "@/api/product/wordshopPicking";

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
  materials: [],
  // 部件集合
  parts: [],
  modelId: null,
  state: null,
  workType: null,
  chids: null,
  unsure: false
}
// 用料
const material = {
  id: null,
  materialId: null,
  partId: null,
  partName: null,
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
  name: 'BomSheet',
  props: {
    // 判断是bom还是普通工单
    isBom: {
      type: Boolean,
      default: false
    }
  },
  components: {
    dieModelSelect,
    customerSelecter,
    columnEditor,
    materialSelect,
    processSelector,
    uploadForm,
    reorder,
    openSize,
    subDialog,
    sopDialog,
    IntervalIssue,
    valuation,
    matDialog
  },

  data() {
    return {
      matDialogVisible: false,
      sheetIndex: 0,
      form: {},
      dialogVisible: false,
      saveable: false,
      // 允许编辑
      editable: true,
      codeTypeSelectVisible: false,
      // 编码类型-打印用
      codeType: [],
      reviewDisable: true,
      // 是否允许自动计算
      isCalc: false,
      // 自动计算标识
      autoCalc: true,
      // 新增专色默认提示文字
      colorPointTxt: '输入添加新专色',
      colorRepeat: false,
      // 当前tabs值
      activeTabVal: '2',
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
      colours: [{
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
      silkFlowHv: [{
        label: '纵向',
        value: '纵向'
      },
      {
        label: '横向',
        value: '横向'
      }
      ],
      // 纸张丝流：长边/宽边
      silkFlowLw: [{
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
      // 纸路
      paperRoad: [{
        id: 1,
        name: '单'
      },
      {
        id: 2,
        name: '双'
      },
      {
        id: 3,
        name: '三'
      },
      {
        id: 4,
        name: '四'
      },
      {
        id: 5,
        name: '五'
      },
      {
        id: 6,
        name: '六'
      },
      {
        id: 7,
        name: '七'
      },
      {
        id: 8,
        name: '八'
      },
      {
        id: 9,
        name: '九'
      }
      ],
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
      loading: false,
      // 复卷方向
      rewindingDirection: [],
      // 显示出版周期
      showIntervalIssue: false,
      // 计价配置
      showValuation: false,
      // 客户来源
      orgion: [{
        label: '本地',
        value: '本地'
      },
      {
        label: '外埠',
        value: '外埠'
      },
      ],
      showCuser: false
    }
  },

  computed: {
    reviewCheck() {
      let title = ''
      this.form.state === 'REVIEWED' ? (title = '反审核') : (title = '审核')
      return title
    },
    productNumber() {
      return Number(this.form.prodNumber) + Number(this.form.posterNumber) + Number(this.form.customerReservedSample) + Number(this.form.interiorReservedSample) + Number(this.form.boundVolume) + Number(this.form.addNumber)
    },
    ...mapState({
      tooltipDisabled: state => state.settings.showTip
    })
  },
  watch: {
    dialogVisible: {
      handler(val) {
        !val ? this.productType = [] : ''
      }
    },

    productNumber: {
      handler(val) {
        this.currentTab.productNumber = val
      }

    },

    'form.state': {
      handler(val) {
        val !== 'SAVED' && val !== 'REVIEWED' ?
          (this.reviewDisable = true) :
          (this.reviewDisable = false)
        val === 'SAVED' || val === null ? this.editable = true : this.editable = false
      }
    },

    colorRepeat: {
      handler(val) {
        val
          ?
          (this.colorPointTxt = '重复添加！') :
          (this.colorPointTxt = '输入添加专色')
      }
    },

    'form.businessType': {
      handler(val) {
        console.log(val, 12222222)
      },
      deep: true
    },

    // 贴数->下机小料数、版数
    'currentTab.postNum': {
      handler() {
        if (this.autoCalc && this.isCalc) {
          this.formeNumberCalc()
        }
      },
      deep: true
    }
  },
  created() {
    const { id = "", businessType = "" } = this.$route.query;
    if (id) {
      this.getDetail(id)
    } else {
      this.openDialog()
    }
  },

  methods: {
    async getDetail(id) {
      const res = await crudWork.queryById(id)
      if (res.success) {
        this.openDialog(res.data.content);
        orderCacheAddCache(res.data.content.code);
      }
    },

    handleTiny() {
      let obj = {
        code: this.form.code,
        id: this.form.id,
        formType: 2,
        formData: JSON.parse(JSON.stringify(this.form)),
        type: 2 //1新增 2编辑
      }
      if (!this.form.id) {
        obj.code = '新建报业' + ++this.sheetIndex
        obj.id = obj.code
        obj.formData.code = obj.code
        obj.formData.id = obj.id
        obj.type = 1
      }
      this.$emit('tinyFormId', obj)
      this.dialogVisible = false
    },

    handleClose() {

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
      // this.$emit('closeFormId', {
      //   code: this.form.code,
      //   id: this.form.id
      // })
      // this.dialogVisible = false
    },

    openDialog(obj = JSON.parse(JSON.stringify(defaultForm))) {
      this.form = obj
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
      this.getworkPrepressTableColumn()
      this.getMaterialColumn()
      this.getPrintTableColumn()
      this.queryMachine()
      this.initPrintMachine()
      this.queryWorkMate()
      this.backProdType()
      this.selectedCustomer = {}
      this.form.businessType = 'PRESS'
      this.backPart()
      this.backValShow()
      this.dialogVisible = true
    },

    getNoteColumn() {
      workOption.queryNoteTableColumn().then(res => {
        if (res.success) {
          this.printColumn = res.data.content
        }
      })
    },

    selectMachine(val, row, index) {
      this.$set(row, 'machineId', val.id)
      this.$set(row, 'machColor', val.color)
      this.$set(row, 'rollLength', val.rollLength)
      if (index === 0) {
        if (this.form.materials && this.form.materials.length > 0)
          this.form.materials.forEach(item => {
            this.kgnum(item)
          })
      }
    },

    // 计算损耗
    lossCalc() {
      this.isCalc = true
      const params = {
        partName: this.currentTab.name,
        workDto: {
          ...this.form
        }
      }
      workOption.lossCalc(params).then(res => {
        if (res.success) {
          res.data.content.forEach(item => {
            if (item.partId) {
              switch (item.group) {
                case 'PRINT':
                  this.setLossNum(this.currentTab.printDtos, item.processId, item.loss, 'PRINT')
                  break
                case 'POSTPRINT':
                  this.setLossNum(this.currentTab.afterDtos, item.processId, item.loss)
                  break
              }
            } else {
              this.form.formings.forEach(ele => {
                if (ele.processId === item.processId) {
                  ele.loss = item.loss
                  // 触发公式
                  this.loseCalc()
                }
              })
            }
          })
          this.isCalc = false
        }
      })
    },

    pointCheck() {
      const plateData = this.getPrepressPlateData()
      if (
        !this.form.parts || this.form.parts.length === 0
      ) {
        this.$message.warning('请添加部件')
        return false
      }
      if (
        plateData.setNumber % 2 === 1 &&
        this.currentTab.pasteupType === 'DOUBLE'
      ) {
        this.$alert(
          '正反套印，制版套数最少为2，且套数必须为2的倍数，请修改！',
          '提示', {
          confirmButtonText: '确定'
        }
        )
        return false
      }
      return true
    },

    // 装填损耗数
    setLossNum(tableData, processId, loss, type) {
      tableData.forEach(item => {
        if (item.processId === processId) {
          type === 'PRINT' ? (this.$set(item, 'printLoss', loss), this.printLossChange(item)) :
            this.$set(item, 'loss', loss)
          this.loseCalc()
        }
      })
    },

    // 成品开数
    prodOpen(val) {
      console.log(val)
      if (Number(val) === 2 || Number(val) === 4) { } else {
        this.$message({
          type: 'warning',
          message: '成品开数请输入2或4',
          duration: 1000
        })
      }
    },

    machLock(row) {
      if (!this.editable) return
      if ((row.machineId === null && row.machineId === '') || !row.machineId) {
        this.$confirm('请先选择印机！', '提示', {
          confirmButtonText: '确定',
          type: 'warning'
        })
      } else {
        row.lockMach ?
          this.$set(row, 'lockMach', false) :
          this.$set(row, 'lockMach', true)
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
      const fid = sessionStorage.getItem('factoryId')
      const url = `${item.reportUrl}&factoryId=${fid}&id=${this.form.id}`
      window.open(url, '_blank')
    },

    procSop() {
      if (!this.editable) return
      const params = {
        currentPart: this.currentTab,
        pricingFormingDtoList: this.form.formings,
        formings: this.form.formings,
        prodName: this.form.prodName,
        workCode: this.form.code
      }
      params.currentPart = Object.assign(params.currentPart, {
        'pricingPrepressDtoList': params.currentPart.prepressDtos,
        'pricingPrintDtoList': params.currentPart.printDtos,
        'pricingAfterDtoList': params.currentPart.afterDtos
      })
      this.$refs.sopDialog.openDialog(params)
    },

    // 接受裁切sop
    getCutSop(val) {
      this.currentTab.cutSop = val
    },

    // 分版
    subEdition() {
      const list = this.form.parts.map(item => {
        return {
          partName: item.name,
          partId: item.id
        }
      })
      this.$refs.subDialog.openDialog(list, this.form.id)
    },

    // 强制更新
    forceUpadate() {
      this.$forceUpdate()
    },

    // 拼版策略改变
    pasteupTypeChange(e) {
      if (
        this.currentTab.prepressDtos &&
        this.currentTab.prepressDtos.length > 0
      ) {
        const obj = this.getPrepressPlateData()
        if (this.form.businessType === 'PACKING') {
          e === 'DOUBLE' ?
            (this.$set(this.currentTab, 'setNumber', 2),
              this.$set(obj, 'setNumber', 2)) :
            (this.$set(this.currentTab, 'setNumber', 1),
              this.$set(obj, 'setNumber', 1))
          // 包装贴数为1
          this.$set(this.currentTab, 'postNum', 1)
        } else if (this.form.businessType === 'PRESS') {
          if (e === 'DOUBLE') {
            if (this.currentTab.printDtos)
              this.$set(obj, 'setNumber', this.currentTab.printDtos.length * 2)
          }
        } else {
          e === 'DOUBLE' ?
            this.$set(
              this.currentTab,
              'postNum',
              Math.ceil(this.currentTab.setNumber / 2)
            ) :
            this.$set(
              this.currentTab,
              'postNum',
              Math.ceil(this.currentTab.setNumber)
            )
        }
        this.pointCheck()
        if (e === 'LR_TURN' || e === 'UD_TURN') {
          this.changePrintColor()
        }
        this.formeNumberCalc()
      }
      if (e === 'NONE') {
        this.cancelProd()
      }
    },

    cancelProd() {
      this.currentTab.prepressDtos.forEach(item => {
        this.$refs['processTable'].toggleRowSelection(item, false)
      })
      this.currentTab.printDtos.forEach(item => {
        this.$refs['printTable'].toggleRowSelection(item, false)
      })
    },

    // 拼版为左右翻、天地翻时，正反印色相同
    changePrintColor() {
      this.currentTab.printDtos.forEach(item => {
        item.backC = item.frontC
        item.backSc = item.frontSc
      })
    },

    // 手输套数改变
    setNumberChange(row) {
      if (this.form.businessType === 'PACKING') {
        this.$set(this.currentTab, 'postNum', 1)
      } else {
        this.currentTab.pasteupType === 'DOUBLE' ?
          this.$set(this.currentTab, 'postNum', Math.ceil(row.setNumber / 2)) :
          this.$set(this.currentTab, 'postNum', Math.ceil(row.setNumber))
      }

      if (row.setNumber % 2 === 1 && this.currentTab.pasteupType === 'DOUBLE') {
        this.$alert(
          '正反套印，套数最少为2，且套数必须为2的倍数，请修改！',
          '提示', {
          confirmButtonText: '确定'
        }
        )
      }
    },

    // 接收返回的翻单表单信息
    getReOrderForm(form) {
      this.form = {
        ...form
      }
      this.getProductType()
      this.backProdType()
      this.backValShow()
      this.getPackType()
      this.getQcLevel()
      this.backPart()
      // 回显印机
      this.initPrintMachine()
      this.queryMachine()
      this.reviewDisable = true
    },

    // 翻单
    openReorder() {
      this.$refs.reorder.openDialog(this.selectedCustomer.id)
    },

    // 补单
    async replaceOrder() {
      const calcFlag = this.isCalc
      this.isCalc = false
      const res = await workOption.replaceOrder(this.form.id)
      if (res.success) {
        this.form = {
          ...res.data.content
        }
        this.backProdType()
        this.backPart()
        // 部件名称回显
        this.backValShow()
      }
      this.isCalc = calcFlag
    },

    // 修改
    modifyOrder() {
      const calcFlag = this.isCalc
      this.isCalc = false
      this.$confirm(
        '工单' + this.form.code + '修改之后会产生新的编号，确定进行修改吗',
        '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
      )
        .then(() => {
          workOption.modifyOrder(this.form.id).then(res => {
            if (res.success) {
              this.form = {
                ...res.data.content
              }
              this.form.parts.forEach((item, index) => {
                item.id = index + ''
              })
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

    // 后续任务数处理
    afterWorkNumCalc(list) {
      for (const i in list) {
        if (i > 0) {
          const number =
            parseInt(list[i - 1].number) - parseInt(list[i - 1].loss || 0)
          this.$set(list[i], 'number', number)
        }
      }
    },

    // 下机小料数合计
    mfnCount() {
      let rst = 0
      this.currentTab.printDtos.forEach(item => {
        rst += (parseInt(item.printLoss) + parseInt(item.machFinishNumber))
      })
      return rst
    },

    lengthChange(val) {
      console.log(val)
      // if (val === 0) {
      if (this.form.materials && this.form.materials.length > 0)
        this.form.materials.forEach(item => {
          this.kgnum(item)
        })
      // }
    },

    // 公斤数&米数
    kgnum(row) {
      console.log(11, row)
      // 报业工单 = 用料：meterNumber 米数   公斤数：planNumber
      // 公斤数=（多个印刷工艺的下机小料数）* 甩长（取第一个印刷工艺的甩长值）*门幅（PS：物料的规格）*克重/1000000000 
      // 米数=（多个印刷工艺下机小料数）*甩长（取第一个印刷工艺的甩长值）/1000
      const rollLength = parseInt(this.currentTab.printDtos[0].rollLength) || 0 // 甩长
      const slist = row.materialSize.split('*') // 规格
      const prodLength = slist[0] || 1
      const prodWidth = slist[1] || 1
      let rst
      const units = ['m', '米', '公斤', 'kg', 'KG', '千克']
      if (units.includes(row.materialUnit)) {
        rst = (this.mfnCount() * rollLength * Math.abs(Number(prodLength)) * Math.abs(Number(prodWidth)) * excuteResult(row.weight) * 0.000000001).toFixed(2)
        console.log('公斤数：',
          this.mfnCount(), rollLength, Math.abs(Number(prodLength)), Math.abs(Number(prodWidth)), excuteResult(row.weight),
          this.mfnCount() * rollLength * Math.abs(Number(prodLength)) * Math.abs(Number(prodWidth)) * excuteResult(row.weight))
      }
      this.$set(row, 'planNumber', rst)
      const rst2 = (this.mfnCount() * rollLength * 0.001).toFixed(2)
      this.$set(row, 'meterNumber', rst2)
      console.log('米数', rst2,);
    },

    // 第一道下机小料数计算
    machFinishNumber() {
      console.log('this.currentTab.printDtos[0]', this.currentTab.printDtos[0], this.autoCalc, this.isCalc)
      if (this.autoCalc && this.isCalc) {
        const pressData = this.getPrepressPlateData()
        let rst = (this.currentTab.productNumber || 0) / (pressData.comboNumber || 0)
        if (rst === Infinity) {
          rst = 0
        }
        rst = Math.ceil(rst)
        if (this.currentTab.printDtos && this.currentTab.printDtos.length > 0) {
          if (this.currentTab.printDtos[0].belowCentreKnife) {
            this.$set(this.currentTab.printDtos[0], 'machFinishNumber', rst / 2)
          } else {
            this.$set(this.currentTab.printDtos[0], 'machFinishNumber', rst)
          }

          if (this.currentTab.printDtos.length > 1) {
            this.afterMachFinishNumberCalc(this.currentTab.printDtos)
          }
        }
        if (this.form.materials && this.form.materials.length > 0)
          this.form.materials.forEach(item => {
            this.kgnum(item)
          })
      }
    },


    printLossChange(row) {
      this.machFinishNumber()
    },

    // 后续小料数计算
    afterMachFinishNumberCalc(list) {
      console.log(list[0])
      for (const i in list) {
        if (i > 0) {
          const machFinishNumber = parseInt(list[i - 1].machFinishNumber) - parseInt(list[i - 1].printLoss || 0)
          if (list[i].belowCentreKnife) {
            this.$set(list[i], 'machFinishNumber', machFinishNumber / 2)
          } else {
            this.$set(list[i], 'machFinishNumber', machFinishNumber)
          }
        }
      }
    },
    // 点击中下刀
    checkBoxChange(row) {
      if (row.belowCentreKnife) {
        row.machFinishNumber = row.machFinishNumber / 2
      } else {
        row.machFinishNumber = row.machFinishNumber * 2
      }

      if (this.form.materials && this.form.materials.length > 0) {
        this.form.materials.forEach(item => {
          this.kgnum(item)
        })
      }

      // this.kgnum(row)
      // console.log(row)
    },

    // 联拼数改变
    comboNumberChange() {
      this.partOpenNumCalc()
      this.machFinishNumber()
    },

    // 装损计算
    loseCalc() {
      const rst = loseCalculation(this.currentTab, this.form)
      if (this.currentTab.printDtos.length > 0 && this.currentTab.printDtos) {
        this.currentTab.printDtos.forEach(ele => {
          const postprintLoss = excuteResult(rst)
          this.$set(ele, 'postprintLoss', postprintLoss)
        })
      }
    },

    // 部件开数
    partOpenNumCalc() {
      if (this.autoCalc && this.isCalc) {
        const plate = this.getPrepressPlateData()
        const num = (plate.comboNumber || 0) * (plate.spellNumber || 0) * (this.currentTab.openNumber || 0)
        this.$set(this.currentTab, 'partOpen', num)
      }
    },

    // 改变用料计划数
    getMaterialPlanNum(part) {
      this.form.materials.forEach(item => {
        if (item.partName === part.name) {
          const planNum = part.materialNumber
          this.$set(item, 'planNumber', planNum)
        }
      })
    },

    // 获取当前部件印前制版工艺数据
    getPrepressPlateData() {
      if (
        this.currentTab.prepressDtos &&
        this.currentTab.prepressDtos.length > 0
      ) {
        const data = this.currentTab.prepressDtos.find(item => {
          return item.isDefault === true
        })
        return data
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
      if (this.currentTab.pasteupType === 'LR_TURN' || this.currentTab.pasteupType == 'UD_TURN') {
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
      if (this.currentTab.pasteupType == 'LR_TURN' || this.currentTab.pasteupType == 'UD_TURN') {
        this.changePrintColor()
      }
      this.formeNumberCalc()
    },

    // 印色选择回调->版数计算
    colorSelect(val, row) {
      if (this.currentTab.pasteupType == 'LR_TURN' || this.currentTab.pasteupType == 'UD_TURN') {
        this.changePrintColor()
      }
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

    // 页数变更->1.正数  2.套数
    pageNumChange(row) {
      if (this.autoCalc && this.isCalc) {
        // if (row.pageNumber % 2 === 1) {
        //   this.$message.warning('页数请输入偶数！')
        //   return
        // }
        // 套数计算
        this.setNumberCalculation(row)
      }
    },

    // 拼版数
    spellNumberChange(row) {
      this.partOpenNumCalc()
      this.setNumberCalculation(row)
    },

    //套数计算
    setNumberCalculation(row) {
      if (this.autoCalc && this.isCalc) {
        setCalculation(row)
        // 设置贴数--postNum
        this.currentTab.pasteupType === 'DOUBLE' ?
          this.$set(this.currentTab, 'postNum', Math.ceil(row.setNumber / 2)) :
          this.$set(this.currentTab, 'postNum', Math.ceil(row.setNumber))
        // 正反套印情况下单数提示
        if (
          row.setNumber % 2 === 1 &&
          this.currentTab.pasteupType === 'DOUBLE'
        ) {
          this.$alert(
            '正反套印，套数最少为2，且套数必须为2的倍数，请修改！',
            '提示', {
            confirmButtonText: '确定'
          }
          )
        }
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

    // 编辑获取工单详情
    async querySheet(id) {
      // 记录当前的自动计算标识
      // const calcFlag = this.autoCalc
      this.isCalc = false
      const res = await crudWork.queryById(id)
      if (res.success) {
        this.form = res.data.content
        this.getProductType()
        this.backProdType()
        this.getPackType()
        this.getQcLevel()
        this.backPart()
        this.backValShow()
        // 回显印机
        this.queryMachine()
        this.initPrintMachine()
      }
    },

    initPrintMachine() {
      this.form.parts.forEach(item => {
        item.printDtos.forEach(ele => {
          const machineObj = {
            id: ele.machineId
          }
          this.$set(ele, 'machineObj', machineObj)
        })
      })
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
      if (this.form.parts && this.form.parts.length > 0) {
        this.activeTabVal = this.form.parts[0].id
        const tabObj = this.form.parts.find(item => {
          return item.id === this.activeTabVal
        })
        this.currentTab = tabObj
        this.tableCheckFunction(tabObj)
        // 回显每个部件的纸张类型
        this.form.parts.forEach(part => {
          const obj = {
            label: part.paperWeight + 'g' + part.paper,
            paperId: part.paperId,
            paperWeight: part.paperWeight
          }
          this.$set(part, 'cutPaperType', obj)
        })
        // 这里需要重新设置贴数--postNum
        this.resetPostNum()
      } else {
        this.currentTab = {}
      }
    },

    // 重新设置贴数
    resetPostNum() {
      if (this.currentTab.prepressDtos.length > 0) {
        this.currentTab.pasteupType === 'DOUBLE' ?
          this.$set(
            this.currentTab,
            'postNum',
            Math.ceil(this.currentTab.prepressDtos[0].setNumber / 2)
          ) :
          this.$set(
            this.currentTab,
            'postNum',
            Math.ceil(this.currentTab.prepressDtos[0].setNumber)
          )
      }
    },

    // 用料部件名称下拉回显
    backValShow() {
      if (this.form.materials && this.form.materials.length > 0) {
        this.form.materials.forEach(item => {
          const obj = {
            name: item.partName,
            id: item.partId ? item.partId : null
          }
          this.$set(item, 'partObj', obj)
        })
      }
    },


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


    handleSelectionChange(selection, row) {
      const obj = selection.find(item => {
        return item === row
      })
      obj ? (row.prod = true) : (row.prod = false)
    },
    // 打开成名名称
    openMatDialog() {
      if (!this.editable) return
      this.matDialogVisible = true
    },
    // 成品名称确定
    reception(val) {
      console.log('成品名称确定', val)
      this.form.prodId = val.id
      this.form.prodName = val.name
      this.$set(this.form, 'prodSpec', val.size)
      const slist = val.size.split('*')
      this.form.prodLength = slist[0] || 0
      this.form.prodWidth = slist[1] || 0
      if (slist.length > 2) {
        this.form.prodHeight = slist[2]
      }
      this.matDialogVisible = false
    },

    closeMatDialog() {
      this.matDialogVisible = false
    },

    refreshColumn(tableType) {
      if (tableType === 'prepress') {
        const arr = [...this.currentTab.prepressDtos]
        this.currentTab.prepressDtos = []
        this.currentTab.prepressDtos = [...arr]
      }
      if (tableType === 'print') {
        const arr = [...this.currentTab.printDtos]
        this.currentTab.printDtos = []
        this.currentTab.printDtos = [...arr]
      }
      if (tableType === 'materials') {
        const arr = [...this.form.materials]
        this.form.materials = []
        this.form.materials = [...arr]
      }
    },

    // 执行审核
    reviewSheet() {
      this.form.state === 'SAVED' ? this.review() : this.disReview()
    },

    // 审核
    async review() {
      const res = await workOption.checkWorkSheet(this.form.id)
      if (res.success) {
        /*this.$message({
          message: '审核中...',
          type: 'success',
          duration: 1000
        })*/
        this.$message.success("审核成功！");
        this.form.state = 'REVIEWED'
        this.$parent.crud.refresh()
      }
    },

    // 反审核
    async disReview() {
      const res = await workOption.backCheckWorkSheet(this.form.id)
      if (res.success) {
        /*this.$message({
          message: '操作成功',
          type: 'success',
          duration: 1000
        })*/
        this.$message.success("反审核成功！");
        this.form.state = 'SAVED'
        this.$parent.crud.refresh()
      }
    },

    // 保存--新增/更新
    saveSheet() {
      this.saveable = true
      if (this.form.materials && this.form.materials.length > 0) {
        let count = 0
        this.form.materials.forEach(item => {
          item.partName === '' || item.partName === null ? count++ : ''
        })
        if (count > 0) {
          this.$message.error('请为用料表的数据选择用料对应的部件！')
          return
        }
      }
      const nameCheck = this.checkPartName(this.form.parts)
      if (nameCheck) {
        this.$message.warning('部件名称重复！')
        return
      }
      const numCheck = this.pointCheck()
      if (!numCheck) {
        this.saveable = false
        return
      }
      let rst = false
      this.form.parts.forEach(item => {
        if (item.afterDtos && item.afterDtos.length > 0) {
          delete item.afterDtos
        }
        item.prepressDtos.forEach(ele => {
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
      })
      if (rst === true) {
        this.$message.warning('最大数据不能超过99999！请修改！')
        return
      }
      this.form.id ? this.updateWorkSheet() : this.addWorkSheet()
      form.id === null ?
        (this.reviewDisable = true) :
        (this.reviewDisable = false)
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

    // 新增工单
    async addWorkSheet() {
      const calcFlag = this.isCalc
      this.form.prodId = this.form.modelId
      this.form.state = 'SAVED'
      this.form.planState = 'NO'
      this.form.produceState = 'NO'
      this.isCalc = false
      // 清除部件id
      this.form.parts.forEach(item => {
        item.produceState = 'NO'
        item.planState = 'NO'
        item.id = null
      })
      this.form.materials.forEach(item => {
        item.partId = null
        item.id = null
      })
      if ((!this.form.hasOwnProperty('bomPricingConfigDto') || !this.form.bomPricingConfigDto) && this.$route.path == '/product/bom') {
        this.$message.warning('请填写计价配置')
        this.saveable = false
        return
      }
      if (this.form.bomPricingConfigDto) {
        if (this.form.bomPricingConfigDto.type == 0) {
          delete this.form.bomPricingConfigDto.pricingConfigDetailDtoList
        } else {
          delete this.form.bomPricingConfigDto.price
        }
      }
      let res
      if (this.isBom) {
        res = await crudBom.save(this.form)
      } else {
        res = await crudWork.add(this.form)
      }
      if (res.success) {
        this.$message({
          message: '新增工单成功！',
          type: 'success',
          duration: 1000
        })
        this.form = res.data.content
        this.backPart()
        // 部件名称回显
        this.backValShow()
        this.initPrintMachine()
        this.backProdType()
        this.$parent.crud.refresh()
      } else {
        this.form.parts.forEach((ele, index) => {
          this.$set(ele, 'id', index.toString())
        })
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
      this.form.materials.forEach(item => {
        const part = this.form.parts.find(ele => {
          return ele.id === item.partId
        })
        if (part) {
          if (part.isNew) {
            item.partId = null
          }
        }
      })
      // 清除部件id
      this.form.parts.forEach(item => {
        if (item.isNew) {
          item.id = null
        }
      })
      // 清用料id
      this.form.materials.forEach(item => {
        if (item.isNew) {
          item.id = null
        }
      })
      if ((!this.form.hasOwnProperty('bomPricingConfigDto') || !this.form.bomPricingConfigDto) && this.$route.path == '/product/bom') {
        this.$message.warning('请填写计价配置')
        this.saveable = false
        return
      }
      if (this.form.bomPricingConfigDto) {
        if (this.form.bomPricingConfigDto.type == 0 && this.$route.path == '/product/bom') {
          delete this.form.bomPricingConfigDto.pricingConfigDetailDtoList
        } else {
          delete this.form.bomPricingConfigDto.price
        }
      }

      let res
      if (this.isBom) {
        res = await crudBom.update(this.form)
      } else {
        res = await crudWork.edit(this.form)
      }
      if (res.success) {
        this.$message.success("保存成功！");
        this.form = res.data.content
        this.backProdType()
        this.backPart()
        this.initPrintMachine()
        // 部件名称回显
        this.backValShow()
        this.$parent.crud.refresh()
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
    },


    finishProcessSelect(list) {
      // 复选框要有默认值false,否则无法勾选
      list.forEach(item => {
        if (this.groupType !== 'PREPRESS' || this.groupType !== 'PRINT') {
          // 如果原先传入数据有值，则不改变，新增数据无值，赋予默认值false
          item.hasOwnProperty('prod') ? '' : this.$set(item, 'prod', true)
        }
        item.qc ? '' : this.$set(item, 'qc', false)
        if (this.groupType === 'PRINT') {
          this.$set(item, 'machColor', 0)

          if (this.form.businessType !== 'PRESS') {
            this.$set(item, 'printLoss', 0)
          }
        }
      })
      this.groupType === 'PREPRESS' ?
        this.$set(this.currentTab, 'prepressDtos', [...list]) :
        this.groupType === 'PRINT' ?
          (this.$set(this.currentTab, 'printDtos', [...list]),
            this.machFinishNumber(),
            this.loseCalc(),
            this.pasteupTypeChange(this.currentTab.pasteupType)

          ) : ''
      this.tableCheckFunction(this.currentTab)
      this.$forceUpdate()
      this.isCalc = false
      if (this.currentTab.printDtos && this.currentTab.printDtos.length) {
        if (this.currentTab.printDtos[0].belowCentreKnife) {
          this.currentTab.printDtos.forEach(item => {
            this.$set(item, 'belowCentreKnife', true)
          })
        }
      }
      console.log('this.currentTab.printDtos', this.currentTab.printDtos)
    },

    // 打开工艺选择弹窗
    openProcessDialog(data, groupType) {
      if (!this.editable) {
        return
      }
      this.isCalc = true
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
      if (this.form.modelId) {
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
      } else {
        this.$message({
          message: '请先选择成品类型',
          type: 'warning'
        })
      }
    },

    // 成品类型选择更换时更换成型表格中的数据
    prodModleChange(val) {
      val
        ?
        ((this.form.modelId = val.id), (this.form.modelName = val.name)) :
        ''
      if (this.form.modelId !== null && this.form.modelId !== '') {
        modelOption.queryById(this.form.modelId).then(res => {
          if (res.success) {
            // 这里直接存储查询获得的产品建模数据
            this.prodModel = res.data.content
            // 添加“新的部件”对象--只加一遍
            this.prodModel.parts.unshift(newPart)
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
      this.workSheet.id = this.form.id
      this.workSheet.workId = this.form.code
      this.workSheet.prodName = this.form.prodName
      this.workSheet.customerName = this.form.customerName
      const parts = []
      this.form.parts.forEach(part => {
        const obj = {
          id: part.id,
          name: part.name,
          formState: this.form.state
        }
        parts.push(obj)
      })
      this.$set(this.workSheet, 'parts', parts)
      this.$refs.fileform.openDialog()
    },

    // 复制部件
    partCopy() {
      if (!this.editable) return
      if (this.form.parts.length > 0) {
        workOption.copyPart(this.currentTab).then(res => {
          if (res.success) {
            const index = ++this.tabIndex + ''
            const copyPart = res.data.content
            copyPart.id = index
            // 给新增的部件添加临时字段，用于清空id时做判断该部件是否为当前操作时新增的
            this.$set(copyPart, 'isNew', true)
            this.form.parts = this.form.parts.concat(copyPart)
            this.backPart()
          }
        })
      } else {
        this.$message.error('当前无部件..')
      }
    },

    // 删除部件
    removeTab(targetName) {
      const tabList = this.form.parts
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
      this.form.parts = tabList.filter(tab => tab.id !== targetName)
      this.currentTab = tabList.find(item => {
        return item.id === activeTabVal
      })
      if (this.form.parts.length === 0) {
        this.currentTab = {}
      }
      this.tableCheckFunction(this.currentTab)
    },

    // 点击tab切换印前、裁切、印刷、印后的表格数据
    clickTab(tab) {
      const calcFlag = this.autoCalc
      this.autoCalc ? (this.autoCalc = false) : ''
      const tabObj = this.form.parts.find(item => {
        return item.id === tab.name
      })
      this.currentTab = tabObj
      this.tableCheckFunction(tabObj)
      // this.autoCalc = true
      // 这里需要重新设置贴数--postNum
      this.resetPostNum()
      this.autoCalc = calcFlag
    },

    // 部件三个表格复选框勾选事件
    tableCheckFunction(part) {
      this.toggleSelection('processTable', part.prepressDtos)
      this.toggleSelection('printTable', part.printDtos)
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
      workOption.modelToPart(ids).then(res => {
        if (res.success) {
          const newParts = res.data.content
          newParts.forEach(item => {
            const index = ++this.tabIndex + ''
            item.id = index // 临时id ，tab定位用,保存时要清空
            // 给新增的部件添加临时字段，用于清空id时做判断该部件是否为当前操作时新增的
            this.$set(item, 'isNew', true)
            item.cutProd = false
          })
          if (!this.form.parts) {
            this.$set(this.form, 'parts', newParts)
          } else {
            this.form.parts = this.form.parts.concat(newParts)
          }
          this.activeTabVal = this.form.parts[this.form.parts.length - 1].id
          const tabObj = this.form.parts.find(item => {
            return item.id === this.activeTabVal
          })
          newParts.forEach(ele => {
            if (this.form.prodNumber !== null && this.form.prodNumber !== "") {
              // 生产数量 + 贴报数量 + 客户留样 + 内部留样 + 合订本 + 加印数量
              ele.productNumber =
                excuteResult(Number(this.form.prodNumber)) +
                excuteResult(Number(this.form.posterNumber)) +
                excuteResult(Number(this.form.customerReservedSample)) +
                excuteResult(Number(this.form.interiorReservedSample)) +
                excuteResult(Number(this.form.boundVolume)) +
                excuteResult(Number(this.form.addNumber));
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
      item.selected ?
        (item.selected = !item.selected) :
        this.$set(item, 'selected', true)
    },
    /* tabFunction end */

    // 获取印前列配置
    getworkPrepressTableColumn() {
      crudBom.preColumn().then(res => {
        if (res.success) {
          this.prepressColumn = res.data.content
        }
      })
    },

    // 获取印刷列配置
    getPrintTableColumn() {
      crudBom.printColumn().then(res => {
        if (res.success) {
          this.printColumn = res.data.content.filter(item => item.field !== 'prod')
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
      const obj = this.form.materials[index]
      this.$set(obj, 'materialId', data.id)
      this.$set(obj, 'materialName', data.name)
      this.$set(obj, 'materialSize', data.size)
      this.$set(obj, 'materialUnit', data.unit)
      this.$set(obj, 'weight', data.weight)
      this.kgnum(obj)
    },

    // 打开物料选择弹窗
    openMaterialDialog(row, index) {
      if (!this.editable) return
      this.workMaterial = row.workMaterial
      const part = this.form.parts.find(ele => {
        return ele.name === row.partName
      })
      this.obj.paperId = part.paperId
      this.obj.paperWeight = part.paperWeight
      this.obj.businessType = this.form.businessType
      const tableName = 'matTable'
      this.$nextTick(() => {
        this.$refs.matser.openDialog(index, this.obj, tableName, true)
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
      // row.partId = val.id
      row.partName = val.name
      let planNum = ''
      const rst = this.form.parts.find(item => {
        return item.name === val.name
      })
      if (rst !== undefined) {
        planNum = rst.materialNumber
        this.$set(row, 'planNumber', planNum)
      }
      // 获取选择的部件的纸张类型id，当选择的项目为原料时
      this.obj.paperId = val.paperId
      this.obj.paperWeight = val.paperWeight
      this.materialTypeId = val.paperId
    },

    // 获取用料列配置
    getMaterialColumn() {
      crudBom.matColumn().then(res => {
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
      if (!this.form.materials) {
        const list = []
        this.$set(this.form, 'materials', list)
      }
      this.form.materials.push(obj)
    },

    // 删除用料项
    delMatrialItem() {
      this.$refs.matTable.setCurrentRow()
      this.form.materials = this.form.materials.filter(item => {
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
      workOption.getProductType('PRESS').then(res => {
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
      this.$set(this.form, "follower", customer.defaultFollower);
      this.$set(this.form, "customerName", customer.name);
      this.$set(this.form, "customerId", customer.id);
      this.$set(this.form, "linkman", customer.linkman);
      this.$set(this.form, "tel", customer.tel);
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

    // 接收出版周期
    receive(data) {
      this.form.publicationCycles = data
      this.showIntervalIssue = false
    },
    // 计价配置
    valuation(data) {
      this.form.bomPricingConfigDto = data
      this.showValuation = false
    }
  }
}
