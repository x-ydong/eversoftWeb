import processSelector from "@/components/processSelector";
import openSize from "@/components/OpenSize";
import { Notification } from "element-ui";
import { queryWorkMate } from "@/api/enum";
import { getProduct } from "@/api/system/sys";
import { queryAfterMachine, queryGravureByProcessId, queryByMachineId, queryByProcessTypeId } from "@/api/base/machine";
import { materialTypeGet } from "@/api/base/materialType";
import matrialOption from "@/api/base/material";
import archiveSelect from "../archiveSelect";
import modelOption from "@/api/base/workModel";
import { orderCacheAddCache, orderCacheDeleteCache } from "@/api/product/wordshopPicking";
import {
  EnumToArray,
  excuteResult,
} from "@/utils/common-function";
import columnEditor from "@/components/ColumnEditor2";
import workOption from "@/api/production/workSheet";
import customerSelecter from "@/components/customerSelecter";
import materialSelect from "../materialSelect";
import crudWork from "@/api/production/work";
import crudCustomer from "@/api/base/customer";
import { prepressAutoPlan } from "@/api/production/mes-after";
import uploadForm from "../upload";
import dieModelSelect from "../dieModelSelect";
import rollerModelSeelct from "../rollerModelSeelct";
import reorder from "../reorder";
import subDialog from "../subDialog";
import WorkExplain from "../WorkExplain";
import sopDialog from "../sopDialog";
import { mapState, mapGetters } from "vuex";
import crudBom from "@/api/production/bom";
import matDialog from "@/components/material";
import { queryUnionPrsc } from "@/api/base/dict";
import previewModel from "../picPreview";
import stepInfo from "./stepInfo";
import { previewForm, getHvType } from "@/api/common";
import ProductQueryDiag from "../productQuery.vue";
import { transfer } from "@/api/production/plan";
import VerifyWork from "@/components/VerifyWork";
import eForm from "../eform";
import { initData } from "@/api/data";

import {
  findConfig,
} from "@/utils/configuration.js";
import ColumnConfig from "@/components/ColumnConfig";
import PartAdvancedTable from "@/components/AdvancedTable";
import { iframeLocation, defaultWindowSize, throttle, deepClone } from "@/utils/index.js";
import bus from "@/utils/bus";

// 用料
const material = {
  id: null,
  materialId: null,
  partId: null,
  partName: null,
  planNumber: null,
  purNumber: null,
  requiredTime: null,
  roll: null,
  silkFlowHv: null,
  silkFlowLw: null,
  workId: null,
  isOutStorage: true,
};
// 瓦楞
const corrugationDetails = {
  pid: null,
  sort: null,
  recipe: null,
  type: null,
  materialName: null,
  size: null,
  shrinkageThan: null,
  usedKg: null,
  weight: null,
  kg: null,
};
// 新部件
const newPart = {
  id: "0",
  name: "新的部件",
};

export default {
  name: "WorkOrderDetails",
  props: {
    isBom: {
      type: Boolean,
      default: false,
    },
    showChangeWorkMaterial: {
      type: Boolean,
      default: false,
    },
    showChangeProcess: {
      type: Boolean,
      default: false,
    },
    showChangeRemark: {
      type: Boolean,
      default: false,
    },
  },
  components: {
    VerifyWork,
    eForm,
    dieModelSelect,
    rollerModelSeelct,
    customerSelecter,
    columnEditor,
    archiveSelect,
    materialSelect,
    processSelector,
    uploadForm,
    reorder,
    openSize,
    subDialog,
    WorkExplain,
    sopDialog,
    matDialog,
    previewModel,
    ProductQueryDiag,

    PartAdvancedTable
  },
  data() {
    return {
      // 是否修改，补单
      modifyOrReplace: false,
      // 删除部件id集合
      removeParts: [],

      isShowNotValidate: {
        prodNumber: false,
        customerName: false,
      },

      whichMaterialSelet: 1, //1.左侧成品名称 2.用料物料选择 
      formMaterialSelectRow: null,
      // 编辑列
      configurationArr: [],
      add: {
        partConfig: [],
        prepressConfig: [],
        materialsConfig: [],
        printConfig: [],
        afterConfig: [],
        formaingConfig: []
      },

      receiptLoading: false,
      form: {},
      // 通过编辑按钮控制 保存/审核 按钮是否可以点击
      isOpenBtn: {
        save: true,
        review: true
      },
      chaaeckouTableData: [],
      verifyWorkShow: false,
      showWorkExplain: false, // 工单说明
      atMaterialTypes: "",
      dieCustomers: [],
      cutMach: [],
      // 添加档案
      addArchiveDiag: false,
      archiveIsSelect: false,
      eFormType: 0,
      // 档案编号 1资料袋号 2正版号 3背版号
      recordLocation: "",
      ORDER_OCCUPY: false, // 订单占用
      productQueryData: {}, // 查询库存
      productQueryVisible: false, // 查询库存弹窗
      corrugateHeights: [
        {
          value: "横向",
          label: "横向",
        },
        {
          value: "竖向",
          label: "竖向",
        },
      ],
      recipes: [
        {
          label: "楞纸",
          value: "楞纸",
        },
        {
          label: "底纸",
          value: "底纸",
        },
        {
          label: "面纸",
          value: "面纸",
        },
      ],
      types: [
        {
          label: "B瓦",
          value: "B瓦",
        },
        {
          label: "F瓦",
          value: "F瓦",
        },
      ],
      corrugate: localStorage.getItem("corrugate") == "true",
      HYBRID_API: sessionStorage.getItem("HYBRID_API"),
      material_sys_long: localStorage.getItem("原料尺寸生成规则长"),
      material_sys_width: localStorage.getItem("原料尺寸生成规则宽"),
      modelPicList: [],
      unsame: false,
      saveable: false,
      // 允许编辑
      editable: false,
      // 变更物料
      changeMaterial: true,
      codeTypeSelectVisible: false,
      // 编码类型-打印用
      codeType: [],
      // 新增专色默认提示文字
      colorPointTxt: "输入添加新专色",
      colorRepeat: false,
      // 当前tabs值
      activeTabVal: 0,
      // 当前tab页所代表的部件对象
      currentTab: {
        zhang: 1,
      },
      // 当前部件裁切纸张类型集合
      currentPartPapers: [],
      // 当前部件印机类型集合
      currentMachines: [],
      // 当前部件印后设备
      workAfterMachines: [],
      // 当前部件成型设备
      workFormMachines: [],
      tabIndex: null,
      paperIndex: null,
      value: null,
      // 新增专色
      newSpcColor: "",
      // 印色
      colours: [
        {
          label: "C",
          value: "C",
        },
        {
          label: "M",
          value: "M",
        },
        {
          label: "Y",
          value: "Y",
        },
        {
          label: "K",
          value: "K",
        },
      ],
      // 纸张丝流：横向/竖向
      silkFlowHv: [
        {
          label: "纵向",
          value: "纵向",
        },
        {
          label: "横向",
          value: "横向",
        },
      ],
      // 纸张丝流：长边/宽边
      silkFlowLw: [
        {
          label: "长边",
          value: "长边",
        },
        {
          label: "宽边",
          value: "宽边",
        },
      ],
      // 关联工艺
      relevances: [],
      // 专色
      spcColors: [],
      spcColorsCopy: [],
      // 工单说明——>横竖式
      silkFlowHv: [],
      // 交货时间
      deliveryTime: null,
      // 选择的客户对象
      selectedCustomer: {},
      // 成品类型
      productType: [],
      // 纸芯类型
      paperType: [],
      // 印刷标准
      printRule: [],
      // 来搞方式
      manuscript: [],
      // 打样方式
      proofing: [],
      // 工单类型
      workType: [],
      // 档案类型
      archiveType: [
        {
          id: 0,
          name: "新单",
        },
        {
          id: 1,
          name: "老单",
        },
      ],
      // 包装方式
      packType: [],
      // 质量级别
      qcLevel: [],

      /* 右侧 */

      // 跟单员
      flowManList: [],
      // 业务员数据
      businessManList: [],
      // 新增部件弹窗可见
      popoverVisible: false,
      // 产品建模信息
      prodModel: {},
      // 拼版策略
      pasteupType: [],
      // 制版方式
      plateType: [],
      // 联机工艺
      unionPrs: [],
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
      // 瓦楞表格的自增Id
      idy: null,
      // 用料表格当前单击选择的行id--前端id&后端id
      currentMatId: null,
      // 瓦楞表格当前单击选择的行sort--前端sort
      currentCorrugationId: null,
      workSheet: {},
      // 显隐开数
      isShowKaishu: false,
      selectMaterials: {},
      // 日期选择
      pickerOptions: {
        // selectableRange: `${parseTime(new Date()).slice(10)}-23:59:59`,
        disabledDate(val) {
          return val.getTime() < Date.now() - 8.64e7;
        },
      },
      // 判断是否是重新获得的数据
      isNewData: false,
      matDialogVisible: false,
      isShowOnlyProduct: false,
      materialTtype: [],
      // 拼版信息图片
      pinbaninfo: require("@/assets/images/work/filefolder.png"),
      // 拼版文件图片
      pinbanfile: require("@/assets/images/work/import.png"),
      // 预飞
      yufei: require("@/assets/images/work/search.png"),
      loading: false,
      // 复卷方向
      rewindingDirection: [],
      // 拉规
      pull: [
        {
          label: "正拉规",
          value: "0",
        },
        {
          label: "反拉规",
          value: "1",
        },
      ],
      // testing...
      steps: stepInfo.steps,
      myOptions: stepInfo.myOptions,
      // 下机小料数/任务数转换储存
      postNum: null,
      // 设备列表
      equipment: [],
      // 查询全部印前自动化方案
      prepressAutoPlanArray: [],
      // 存储删除的用料
      workMaterials: [],
      cellClickMaterialsId: "",
      baseURL:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_PRINT_REPORT_API
          : window.PRINT_REPORT_API,
      changeWorkMaterialLoading: false,
      cutMachines: [],
      showCuser: false,
      // 变更工艺前的数据集
      oldProcess: null,
      sendEsokLoading: false,
      finishRemarkVisible: false,  // 备注弹窗
      //右侧部件部分宽度
      rightWitdh: '',
      groupType: '',
      prepressRow: {},

      sheetFormRef: null,
      fixedHeaderRef: null,
      afterRow: {},
      showUpPopover: false,
      showDownPopover: false,
      // 上查数据列表
      upOrderList: [
        {
          value: '订单',
          label: '订单管理',
          children: []
        }
      ],
      // 下查数据列表
      downOrderList: [
        {
          value: '生产领料',
          label: '生产领料',
          children: []
        },
        {
          value: '成品入库',
          label: '成品入库',
          children: []
        },
        {
          value: '请购单',
          label: '请购订单',
          children: []
        },
        {
          value: '外协单',
          label: '外协单',
          children: []
        },
      ],
    };
  },

  created() {
    bus.$on("refresh", this.getAllTableConfig);
    const { state = "SAVED" } = this.$route.query;
    setTimeout(() => {
      this.$store.dispatch(
        "tagsView/updateVisitedView",
        Object.assign({}, this.$route, { title: state == 'SAVED' ? '工单编辑' : ' 工单查看' })
      );
      this.hoolBeforeToEdit()
    }, 0)

    this.hookBeforeToCu()

    this.getCutMachine();
    this.getCustomer();
    this.getCutMach()
    prepressAutoPlan().then((res) => {
      if (res.success) {
        this.prepressAutoPlanArray = res.data.content;
      }
    });
  },
  destroyed() {
    bus.$off("refresh");
  },
  mounted() {
    this.sheetFormRef = document.querySelector(".sheet_form")
    this.fixedHeaderRef = document.querySelector(".fixed_header")
    this.sheetFormRef.addEventListener('scroll', this.handleScroll);
  },
  beforeDestroy() {
    this.sheetFormRef.removeEventListener('scroll', this.handleScroll);
    this.sheetFormRef = null
    this.fixedHeaderRef = null
    if (this.form.code) {
      orderCacheDeleteCache(this.form.code)
    }
  },
  watch: {
    showChangeWorkMaterial: {
      handler(val) {
        console.log(val, "改变");
      },
      immediate: true,
    },
    "form.flap": {
      handler(val) {
        this.calcUnfoldSize();
      },
    },
    "form.prodWidth": {
      handler(val) {
        this.calcUnfoldSize();
      },
    },
    "form.bookSpine": {
      handler(val) {
        this.calcUnfoldSize();
      },
    },

    colorRepeat: {
      handler(val) {
        val
          ? (this.colorPointTxt = "重复添加！")
          : (this.colorPointTxt = "输入添加专色");
      },
    },
    "currentTab.materialWidth": {
      handler(val) {
        if (this.form.businessType == "WATERMARK") {
          this.currentTab.corrugationSize =
            this.currentTab.materialLength + "*" + val;
        }
      },
    }
  },
  computed: {
    reviewCheck() {
      let title = "";
      if (this.form.state === "REVIEWED") {
        title = "反审核"
      } else {
        title = "审核"
      }
      return title;
    },
    atPresenRoute() {
      return this.$route.path !== "/product/bom";
    },
    ...mapState({
      tooltipDisabled: (state) => state.settings.showTip,
    }),
    ...mapGetters([
      'sidebar'
    ]),
  },
  methods: {
    // 获取上查数据
    showUpList() {
      this.$refs.showUpSearch.width = 'auto';
      this.$refs.showUpSearch.$refs.popper.style.width = 'auto';
    },
    // 获取下查数据
    showDownList() {
      this.$refs.showDownSearch.width = 'auto';
      this.$refs.showDownSearch.$refs.popper.style.width = 'auto';
    },
    async handleUpExpandChange(arr) {
      let query = {
        checkType: 'up',
        id: this.form.id,
        orderType: arr[0]
      }
      const res = await crudWork.getDownUpData(query);
      if (res.success) {
        if (res.data.content.length > 0) {
          res.data.content.forEach(item => {
            item.label = item.code;
            item.value = item.id;
          })
          this.$set(this.upOrderList[0], 'children', res.data.content);
        }
      }
    },
    // 点击单据跳转
    async clickUpOrder(items) {
      if (items.length == 2) {
        const route = this.$store.state.tagsView.visitedViews.find(
          (item) => item.name == "OrderReceipt"
        );
        if (route) {
          if (route.title.indexOf("编辑") !== -1) {
            this.$confirm("已打开的单据正在编辑中，是否放弃保存？", "提示", {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning",
            })
              .then(() => {
                this.$store
                  .dispatch("tagsView/delView", route)
                  .then(({ visitedViews }) => {
                    this.$router.push({ name: "OrderReceipt", query: { id: items[1] } });
                  });
              })
              .catch(() => {
                //取消就跳转到已经打开的单据
                this.$router.push(route);
              });
          } else {
            this.$store
              .dispatch("tagsView/delView", route)
              .then(({ visitedViews }) => {
                this.$router.push({ name: "OrderReceipt", query: { id: items[1] } });
              });
          }
        } else {
          this.$router.push({ name: "OrderReceipt", query: { id: items[1] } });
        }
      }
      // 取消选中
      this.$refs.upCascaderRef.clearCheckedNodes();
    },
    async handleDownExpandChange(arr) {
      let query = {
        checkType: 'down',
        id: this.form.id,
        orderType: arr[0]
      }
      const res = await crudWork.getDownUpData(query);
      if (res.success) {
        if (res.data.content.length > 0) {
          res.data.content.forEach(item => {
            item.label = item.code;
            item.value = item.id;
          })
          this.downOrderList.forEach(item => {
            if (item.value == arr[0]) {
              this.$set(item, 'children', res.data.content);
            }
          })
        }
      }
    },
    // 点击单据跳转
    async clickDownOrder(items) {
      console.log(items);
      // 根据模块跳转
      let routeName = '';
      let query = {};
      switch (items[0]) {
        case "生产领料":
          routeName = 'OutStorageReceipt';
          query = {
            titleName: items[0],
            id: items[1]
          }
          break;
        case "成品入库":
          routeName = 'InStorageReceipt';
          query = {
            titleName: "成品",
            id: items[1]
          }
          break;
        case "请购单":
          routeName = 'RequisitionReceipt';
          query = {
            id: items[1]
          }
          break;
        case "外协单":
          routeName = 'OutReceipt';
          query = {
            id: items[1]
          }
          break;
        default:
          break;
      }
      if (items.length == 2) {
        const route = this.$store.state.tagsView.visitedViews.find(
          (item) => item.name == routeName
        );
        if (route) {
          if (route.title.indexOf('编辑') !== -1) {
            this.$confirm("已打开的单据正在编辑中，是否放弃保存？", "提示", {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning",
            })
              .then(() => {
                this.$store
                  .dispatch("tagsView/delView", route)
                  .then(({ visitedViews }) => {
                    this.$router.push({ name: routeName, query });
                  });
              }).catch(() => {
                //取消就跳转到已经打开的单据
                this.$router.push(route);
              });
          } else {
            this.$store
              .dispatch("tagsView/delView", route)
              .then(({ visitedViews }) => {
                this.$router.push({ name: routeName, query });
              });
          }
        } else {
          this.$router.push({ name: routeName, query });
        }
      }
      // 取消选中
      this.$refs.downCascaderRef.clearCheckedNodes();
    },
    guestMaterialCheck(row) {
      if (row.guestMaterial) {
        row.purNumber = 0
        row.isOutStorage = false
      }
    },
    /**
     * 计算/保存时,校验必填项
     * @returns boolean
     */
    validateRequiredFields() {
      try {
        const productNumberCheck = this.checkPartProductNumber()
        if (productNumberCheck && productNumberCheck.length) {
          this.$message.warning(productNumberCheck)
          return true
        }

        if (!this.form.prodNumber || this.form.prodNumber <= 0) {
          this.$message.warning('请输入生产数量')
          this.isShowNotValidate.prodNumber = true
          return true
        }

        if (!this.form.customerName) {
          this.$message.warning('请选择客户名称')
          this.isShowNotValidate.customerName = true
          return true
        }

        const nameCheck = this.checkPartName(this.form.parts);
        if (nameCheck) {
          this.$message.warning("部件名称重复！");
          return true
        }

        const partName = this.checkPartPaper(this.form.materials);
        if (partName) {
          this.$message.warning("相应部件工单用料未选择！");
          return true
        }

        this.resetStatus()
        return false
      } catch (error) {
        this.resetStatus()
        return false
      }

    },
    resetStatus() {
      this.isShowNotValidate = {
        prodNumber: false,
        customerName: false,
      }
      this.form.parts.forEach(item => {
        this.$set(item, 'isShowNotValidate', false)
        this.$set(item, 'isShowNotValidatePartName', false)
      })
      this.form.materials.forEach(item => {
        this.$set(item, 'isShowNotValidatePartId', false)
        this.$set(item, 'isShowNotValidateMaterialName', false)
      })
    },
    returnFormState(type) {
      let state = '编辑'
      switch (type) {
        case "SAVED":
          state = "编辑";
          break;
        case "SUBMITTED":
          state = "提交";
          break;
        case "REVIEWED":
          state = "审核";
          break;
        case "FINISHED":
          state = "完成";
          break;
        case "DELETED":
          state = "作废";
          break;
        case "OVER":
          state = "结束";
          break;
        case "APPROVED":
          state = "审批";
          break;
      }
      return state
    },
    handleScroll() {
      const scrollTop = this.sheetFormRef.scrollTop || this.sheetFormRef.scrollTop;
      if (scrollTop > 10) {
        this.fixedHeaderRef.style.top = "84px"
      }
      if (scrollTop > 0 && scrollTop < 10) {
        this.fixedHeaderRef.style.top = "104px"
      }
    },
    // 编辑列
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

    getAllTableConfig() {
      try {

        console.log(this.form, "this.form, 'businessType'")
        // 原始数据
        let partConfig = null; // 部件
        let prepressConfig = findConfig("1302"); // 印前
        let printConfig = null; // 印刷
        let afterConfig = findConfig("1304"); // 印后
        let formaingConfig = findConfig("1305"); // 成型
        let materialsConfig = findConfig("1306"); // 用料

        switch (this.form.businessType) {
          case "PACKING": // 包装
            partConfig = findConfig("1301");
            printConfig = findConfig("1303");
            break;
          case "BUSINESS": // 商务
            partConfig = findConfig("1307");
            printConfig = findConfig("1308");
            break;
        }



        this.configurationArr = [
          partConfig,
          prepressConfig,
          materialsConfig,
          printConfig,
          afterConfig,
          formaingConfig
        ]

        // 部件
        const partConfigCopy = JSON.parse(
          JSON.stringify(partConfig)
        );
        this.add.partConfig = partConfigCopy.layoutDetailsDtos;

        // 印前
        const prepressConfigCopy = JSON.parse(
          JSON.stringify(prepressConfig)
        );
        this.add.prepressConfig = prepressConfigCopy.layoutDetailsDtos;

        // 用料 ×
        const materialsConfigCopy = JSON.parse(
          JSON.stringify(materialsConfig)
        );
        this.add.materialsConfig = materialsConfigCopy.layoutDetailsDtos;

        // 印刷
        const printConfigCopy = JSON.parse(
          JSON.stringify(printConfig)
        );
        this.add.printConfig = printConfigCopy.layoutDetailsDtos;

        // 印后
        const afterConfigCopy = JSON.parse(
          JSON.stringify(afterConfig)
        );
        this.add.afterConfig = afterConfigCopy.layoutDetailsDtos;

        // 成型
        const formaingConfigCopy = JSON.parse(
          JSON.stringify(formaingConfig)
        );
        this.add.formaingConfig = formaingConfigCopy.layoutDetailsDtos;

        const widths = this.configurationArr.map(item => {
          let width = 0
          item.layoutDetailsDtos.forEach(el => {
            width += el.width
          })
          return width
        })
        this.rightWitdh = Math.max(...widths) + 45 + 'px'

      } catch (error) {
        console.log(error, 'sss')
      }

    },

    // 工单部件计算
    async calcForm() {
      this.receiptLoading = true
      try {
        // 清除部件id
        const formCopy = JSON.parse(JSON.stringify(this.form))
        formCopy.parts.forEach((item) => {
          if (item.isNew) {
            item.id = null;
          }
        });
        // 清用料id
        formCopy.materials.forEach((item) => {
          if (item.isNew) {
            item.id = null;
          }
        });

        let res = null

        switch (this.form.businessType) {
          case "PACKING": // 包装
            res = await crudWork.packingCalculation(formCopy)
            break;
          case "BUSINESS":
            res = await crudWork.calculationBusiness(formCopy)
            break;
        }


        if (res.success) {
          this.receiptLoading = false
          this.form = res.data.content
          this.getProductType();
          this.backProdType();
          this.backPart();
          this.backValShow();
          this.backRelevanceProcessName();
          this.queryMachine();
          this.queryAfterMachine();
          this.queryFormMach();
          this.initPrintMachine();
          this.$message.success('计算成功!')
        } else {
          this.receiptLoading = false
        }
      } catch (error) {
        this.$message.error(error)
        this.receiptLoading = false
      }

    },

    // 添加部件全部工艺
    addPartsProcess(groupType) {
      if (!this.editable && !this.showChangeProcess) {
        return;
      }
      this.groupType = groupType;
      if (this.currentTab === null || this.currentTab === undefined) {
        this.currentTableData = [];
      } else {
        let currentTableData = []
        this.currentTab.prepressDtos.forEach(item => {
          item.workGroup = 'PREPRESS'
        })
        this.currentTab.printDtos.forEach(item => {
          item.workGroup = 'PRINT'
        })
        this.currentTab.afterDtos.forEach(item => {
          item.workGroup = 'POSTPRINT'
        })
        this.form.formings.forEach(item => {
          item.workGroup = 'FORMING'
        })
        if (groupType == 'ALL') {
          // 全选所有类型的工艺
          currentTableData = [
            ...this.currentTab.prepressDtos,
            ...this.currentTab.printDtos,
            ...this.currentTab.afterDtos,
            ...this.form.formings
          ]
        } else {
          // 单选指定类型的工艺
          switch (groupType) {
            case 'PREPRESS':
              currentTableData = [
                ...this.currentTab.prepressDtos
              ]
              break;
            case 'PRINT':
              currentTableData = [
                ...this.currentTab.printDtos
              ]
              break;
            case 'POSTPRINT':
              currentTableData = [
                ...this.currentTab.afterDtos
              ]
              break;
            case 'FORMING':
              currentTableData = [
                ...this.form.formings
              ]
              break;
          }
        }
        this.currentTableData = [...currentTableData];
      }
      this.$nextTick(() => {
        this.$refs.prcstr.openProcessDialog();
        this.$refs.prcstr.getTypeByGroup(groupType);
      });
    },
    async hookBeforeToCu() {
      this.getSpecialColor();
      this.getHvTypes();
      this.getPackType();
      this.getQcLevel();
      this.getWorkType();
      this.getProofing();
      this.getManuScript();
      this.getPrintRule();
      this.queryPasteupType();
      this.queryPlateType();
      this.queryWorkMate();
      this.getRewindingDirection();
    },

    async hoolBeforeToEdit() {
      const { id = "", businessType = "" } = this.$route.query;

      if (id) {
        await this.querySheet(id)
      } else {
        this.isOpenBtn = {
          review: true,
          save: false,
        };
        this.editable = true
        const res = await crudWork.autoCreateWork()
        this.form = res.data.content;
        this.$set(this.form, 'businessType', businessType)

        this.getProductType();
        this.backProdType();
        this.backPart();
      }

      this.getUnionPrs();
      this.initGoldList();
      this.initDieList();

      const productQc = await workOption.productQcSet();
      if (this.form.productQc === undefined || this.form.productQc === null) {
        this.$set(this.form, "productQc", productQc.data.content == 1);
      }
      this.getAllTableConfig()
    },

    nodeClick(data, node, formData) {
      this.clickTab(data.id)
    },

    // 印机选择下拉，空闲后面设备状态转字符串
    errorStateDesc(val) {
      if (Object.prototype.toString.call(val) == "[object Array]") {
        return val.toString();
      }
    },

    // 关闭页面
    closeDiag() {
      this.$parent.showChangeWorkMaterial = false;
    },

    // 确认更改
    async ChangeWorkMaterial() {
      // 工艺变更
      if (this.showChangeProcess) {
        let workAfterDtoList = [];
        let workFormingDtoList = [];
        // 成型
        this.oldProcess.formings.forEach((oldItem) => {
          this.form.formings.forEach((newItem) => {
            if (
              newItem.id &&
              oldItem.id == newItem.id &&
              oldItem.processId === newItem.processId
            ) {
              workFormingDtoList.push({
                ...newItem,
                changeContent: 2,
                workCode: this.form.code,
                workId: this.form.id,
              });
            }
          });
        });
        // 获取新增
        this.form.formings.forEach((newItem, index) => {
          newItem.sort = index * 1 + 1;
          if (!newItem.id) {
            workFormingDtoList.push({
              ...newItem,
              changeContent: 1,
              workCode: this.form.code,
              workId: this.form.id,
            });
          }
        });
        // 删除
        let deleteForming = this.oldProcess.formings.filter(
          (item) =>
            this.form.formings.filter(
              (nItem) => nItem.id && nItem.id === item.id
            ).length < 1
        );
        if (deleteForming.length) {
          deleteForming.forEach((item) => {
            item.changeContent = 3;
            workFormingDtoList.push(item);
          });
        }

        // 印后
        const mapOldAfter = [];
        const mapNewAfter = [];
        this.oldProcess.parts.forEach((item) => {
          mapOldAfter.push(...item.afterDtos);
        });
        this.form.parts.forEach((item) => {
          item.afterDtos.forEach((aItem, index) => {
            if (!aItem.partId) {
              aItem.partId = item.id;
            }
            aItem.sort = index * 1 + 1;
          });
          mapNewAfter.push(...item.afterDtos);
        });
        // 更新
        mapOldAfter.forEach((oldItem) => {
          mapNewAfter.forEach((newItem) => {
            if (
              newItem.id &&
              oldItem.id == newItem.id &&
              oldItem.processId === newItem.processId
            ) {
              newItem.number = newItem.number * 1;
              workAfterDtoList.push({
                ...newItem,
                changeContent: 2,
                workCode: this.form.code,
                workId: this.form.id,
              });
            }
          });
        });
        // 获取新增
        mapNewAfter.forEach((newItem) => {
          if (!newItem.id) {
            workAfterDtoList.push({
              ...newItem,
              changeContent: 1,
              workCode: this.form.code,
              workId: this.form.id,
            });
          }
        });
        // 删除
        let deleteAfter = mapOldAfter.filter(
          (item) =>
            mapNewAfter.filter((nItem) => nItem.id && nItem.id === item.id)
              .length < 1
        );
        if (deleteAfter.length) {
          deleteAfter.forEach((item) => {
            item.changeContent = 3;
            workAfterDtoList.push(item);
          });
        }
        this.changeWorkMaterialLoading = true;
        const res = await matrialOption.changeWorkProcess({
          customerId: this.form.customerId,
          workAfterDtoList: workAfterDtoList.filter(
            (item) => item.changeContent !== 2
          ),
          workFormingDtoList: workFormingDtoList.filter(
            (item) => item.changeContent !== 2
          ),
        });
        if (!res.success) {
          this.$message.error("更改工艺失败");
          this.changeWorkMaterialLoading = false;
          return;
        }

        this.$message.success("更改工艺成功");
        this.changeWorkMaterialLoading = false;
      }
      // 物料变更
      if (this.showChangeWorkMaterial) {
        const materials = JSON.parse(JSON.stringify(this.form.materials));
        materials.forEach((item) => {
          if (item.isNew) item.id = null;
        });
        const params = Object.assign(
          {
            materialList: materials,
          },
          {
            workId: this.form.id,
          }
        );
        this.changeWorkMaterialLoading = true;
        matrialOption
          .changeWorkMaterial(params)
          .then((res) => {
            if (res.success) {
              this.$message.success("更改用料成功");
              this.form.materials.forEach((item) => {
                if (item.hasOwnProperty("showChangeWorkMaterial")) {
                  item.showChangeWorkMaterial = false;
                }
              });
              this.changeWorkMaterialLoading = false;
            } else {
              this.changeWorkMaterialLoading = false;
            }
          })
          .catch(() => {
            this.changeWorkMaterialLoading = false;
          });
      }
      // 备注变更
      if (this.showChangeRemark) {
        this.changeWorkMaterialLoading = true;
        let res = await crudWork.changeRemark(this.form);
        if (res.success) {
          this.changeWorkMaterialLoading = false;
          this.$message.success("变更备注成功!");
        } else {
          this.$message.error("变更备注失败!");
          this.changeWorkMaterialLoading = false;
        }
      }
    },

    // 库存查询
    queryProduct() {
      if (!this.form.prodId) {
        return;
      }
      this.$layer.iframe({
        content: {
          content: ProductQueryDiag,
          parent: this,
          data: {
            dataId: this.form.prodId,
            visible: true
          },
        },
        area: ["900px", "650px"],
        title: "成品查询",
        shade: true,
        shadeClose: false,
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
      });
      // this.productQueryData = this.form.prodId;
      // this.productQueryVisible = true;
    },

    // 瓦楞--配方下拉选择
    selectedType(row) {
      if (row.recipe == "楞纸" && row.type == "B瓦") {
        this.$set(row, "shrinkageThan", 1.38);
      } else if (row.recipe == "楞纸" && row.type == "F瓦") {
        this.$set(row, "shrinkageThan", 1.28);
      }
    },

    // 瓦楞--类型下拉选择
    selectedRecipe(row) {
      if (row.recipe == "底纸" || row.recipe == "面纸") {
        this.$set(row, "type", null);
        this.$set(row, "shrinkageThan", 1);
      } else {
        this.$set(row, "shrinkageThan", null);
      }
    },

    // 瓦楞制作的显隐
    localCorrugate(val) {
      this.currentTab.cutOrCorr = val;
    },

    // 展开尺寸计算
    calcUnfoldSize() {
      const width = Math.ceil(
        excuteResult(Number(this.form.prodLength * 2)) +
        Number(isNaN(this.form.bookSpine) ? 0 : this.form.bookSpine) +
        (Number(isNaN(this.form.flap) ? 0 : this.form.flap) * 2 + 6)
      );
      const height = Math.ceil(excuteResult(Number(this.form.prodWidth)) + 6);
      this.$set(this.form, "unfoldSize", `${width}×${height}`);
    },

    // testing....
    testBtn() {
      this.$tours["myTour"].start();
    },

    // 清除资料袋
    clearworkBagCoades() {
      this.$set(this.form, "workBagCodes", null);
      this.$set(this.form, "workBag", null);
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
    },

    upVisChange(e) {
      if (e) {
        this.getUnionPrs();
      }
    },
    unionProcessChange(row) {
      row.unionProcess = row.upObjs.map(item => item.id)
    },
    backUnionPrs() {
      if (this.currentTab.printDtos && this.currentTab.printDtos.length > 0) {
        this.currentTab.printDtos.forEach((item) => {
          const upObjs = [];
          if (item.unionProcess) {
            item.unionProcess.forEach((ele) => {
              const obj = this.unionPrs.find((ins) => ins.id === ele);
              upObjs.push(obj);
            });
          }
          this.$set(item, "upObjs", upObjs);
        });
      }
    },


    getRewindingDirection() {
      crudWork.rewindingDirection().then((res) => {
        if (res.success) {
          this.rewindingDirection = res.data.content;
        }
      });
    },

    openMatDialog() {
      if (!this.editable) return;
      this.matDialogVisible = true;
      this.isShowOnlyProduct = true
      this.materialTtype = ['PRODUCT']
      this.whichMaterialSelet = 1
    },

    reception(val) {
      console.log("val111111111ue", val);

      // 左侧成品名称
      if (this.whichMaterialSelet === 1) {
        this.form.prodId = val.id;
        this.form.prodName = val.name;
        this.$set(this.form, "prodSpec", val.size);
        const slist = val.size.split("*");
        this.form.prodLength = slist[0] || 0;
        this.form.prodWidth = slist[1] || 0;
        this.form.prodHeight = 0;
        if (slist.length > 2) {
          this.form.prodHeight = slist[2];
        }
        this.calcUnfoldSize();
        crudWork.queryMatStock(val.id).then((res) => {
          if (res.success) {
            this.$set(this.form, "stockNumber", res.data.content.actualInventory);
          }
        });
      }

      // 用料物料选择 
      if (this.whichMaterialSelet === 2) {
        this.getSelectMaterial(
          val,
          this.formMaterialSelectRow.selectIndex,
          '',
          this.formMaterialSelectRow,
          '')
      }

      this.matDialogVisible = false;
    },

    closeMatDialog() {
      this.matDialogVisible = false;
    },

    selectBackMachine(val, row) {
      const backMachineName = row.currentMachines.filter(
        (item) => item.id == val
      );
      this.$set(row, "machineId2", val);
      this.$set(row, "machineName2", backMachineName[0].name);
      console.log(val, row, row.currentMachines);
    },

    clearBackMachine() {
      this.selectBackMachine(null, null);
    },

    // 计算损耗
    lossCalc() {
      const params = {
        partName: this.currentTab.name,
        workDto: {
          ...this.form,
        },
      };
      this.loading = true;
      params.workDto.materials.forEach((item) => {
        if (!item.planNumber || item.planNumber == "NaN") {
          item.planNumber = null;
        }
      });
      console.log(params, this.form);
      // return
      workOption.lossCalc(params).then((res) => {
        if (res.success) {
          this.$message.success("计算成功");
          this.loading = false;
          res.data.content.forEach((item) => {
            if (item.partId) {
              switch (item.group) {
                case "PRINT":
                  this.setLossNum(
                    this.currentTab.printDtos,
                    item.processId,
                    item.loss,
                    "PRINT"
                  );
                  break;
                case "POSTPRINT":
                  this.setLossNum(
                    this.currentTab.afterDtos,
                    item.processId,
                    item.loss
                  );
                  break;
              }
            } else {
              this.form.formings.forEach((ele) => {
                if (ele.processId === item.processId) {
                  ele.loss = Math.ceil(Number(item.loss) * 100) / 100;
                }
              });
            }
          });
        } else {
          this.loading = false;
        }
      });
    },

    pointCheck() {
      const plateData = this.getPrepressPlateData();
      if (!plateData) {
        this.$message.warning("请添加制版工艺");
        return false;
      }
      if (!this.form.parts || this.form.parts.length === 0) {
        this.$message.warning("请添加部件");
        return false;
      }
      if (
        plateData.setNumber % 2 === 1 &&
        this.currentTab.pasteupType === "DOUBLE"
      ) {
        this.$alert(
          "正反套印，制版套数最少为2，且套数必须为2的倍数，请修改！",
          "提示",
          {
            confirmButtonText: "确定",
          }
        );
        return false;
      }
      return true;
    },

    // 装填损耗数
    setLossNum(tableData, processId, _loss, type) {
      console.log("装填损耗数", type);
      tableData.forEach((item) => {
        if (item.processId === processId) {
          const loss = excuteResult(Math.ceil(Number(_loss) * 100) / 100);
          if (type == "PRINT") {
          } else {
            this.$set(item, "loss", loss);
          }
        }
      });
    },

    machLock(row) {
      if (!this.editable) return;
      if ((row.machineId === null && row.machineId === "") || !row.machineId) {
        this.$confirm("请先选择印机！", "提示", {
          confirmButtonText: "确定",
          type: "warning",
        });
      } else {
        row.lockMach
          ? this.$set(row, "lockMach", false)
          : this.$set(row, "lockMach", true);
      }
    },

    // 获取编码
    getCodeType() {
      crudWork.queryPeintModel("PRODUCTION").then((res) => {
        if (res.success) {
          this.codeType = res.data.content;
        }
      });
    },

    // 点击打印；saveOnly=true 时仅保存PDF到MinIO，不弹打印窗口
    async printClick(printValue, saveOnly = false) {
      const printTemplate = {
        main: [],
        prepress: [],
        cut: [],
        print: [],
        after: [],
        corrugationDetails: [],
        formings: [],
        processFlow: [],
        materials: [],
        // 分版
        fenBan: [],
        // 筛选不印-印前
        prepressNoPrint: [],
        // 筛选不印-印刷
        printNoPrint: [],
        // 筛选用料-主料
        mainMaterials: [],
        // 筛选用料-辅料
        ingredMaterials: [],
        // 天域公司-裁切数据源
        materialsCut: [],
      };
      let transferRes = {};
      if (printValue.name.indexOf("流转单") >= 0) {
        console.log(transfer, "transfer");
        transferRes = await transfer({
          partId: this.currentTab.id,
          workCode: this.currentTab.workCode,
          workId: this.currentTab.workId,
        });
      }

      let fenBanRes = null;
      fenBanRes = await workOption
        .querySubEdition(this.form.id)
        .catch((err) => console.log(err));
      if (fenBanRes.success && fenBanRes.data.content.length) {
        printTemplate.fenBan = fenBanRes.data.content;
      } else {
        printTemplate.fenBan.push({
          partName: "",
          tieSerial: "",
          beginPage: "",
          endPage: "",
          requirement: "",
          reservedField1: "",
          reservedField2: "",
          reservedField3: "",
        });
      }

      this.form.parts.forEach((partsItem) => {
        // 解决打印多个部件，联机工艺不显示
        partsItem.printDtos.forEach((printItem) => {
          const upObjs = [];
          printItem.unionProcess.forEach((ele) => {
            const obj = this.unionPrs.find((ins) => ins.id === ele);
            upObjs.push(obj);
          });
          this.$set(printItem, "upObjs", upObjs);
        });
        // 解决打印多个部件，烫金工艺不显示
        if (partsItem.goldCodes) {
          const list = partsItem.goldCodes
            .map((item) => item.code)
            .join("  ,  ");
          this.$set(partsItem, "goldCodesList", list);
        }
        // 解决 保存 审核后 下机小料贴数 与打印出来的下机小料贴数 不一致
        if (partsItem.prepressDtos.length > 0) {
          // 单面印刷、自翻：贴数=套数
          // 正反套印：贴数=套数/2
          partsItem.pasteupType === "DOUBLE"
            ? this.$set(
              partsItem,
              "postNum",
              Math.ceil(partsItem.prepressDtos[0].setNumber / 2)
            )
            : this.$set(
              partsItem,
              "postNum",
              partsItem.prepressDtos[0].setNumber
            );
          // debugger
        }
      });
      const printDataObj = JSON.parse(JSON.stringify(this.form));
      delete printDataObj.workMaterialDtoMap;
      this.form.formings.number ? this.form.formings.number : 0;
      printTemplate.formings = JSON.parse(JSON.stringify(this.form.formings)); // 成型
      if (printTemplate.formings.length == 0) {
        printTemplate.formings[0] = {};
        printTemplate.formings[0].index = "";
        printTemplate.formings[0].processName = "";
        printTemplate.formings[0].number = "";
        printTemplate.formings[0].loss = "";
        printTemplate.formings[0].remark = "";
        printTemplate.formings[0].groove = "";
        printTemplate.formings[0].machineName = "";
      } else {
        printTemplate.formings.forEach((res, index) => {
          res.machineName = res.machineName ? res.machineName : "";
          res.groove = res.out ? "√" : "";
          res.index = index + 1;
          res.prodName = this.form.prodName;
        });
      }
      // 工序
      this.form.processFlow.map((item) => {
        printTemplate.processFlow.push({
          processFlow: item,
        });
      });
      printTemplate.processFlow.push({
        processFlow: this.form.formProcessFlow,
      });
      // 用料项目，英文替换成中文
      this.form.materials.forEach((item) => {
        this.matType.forEach((mat) => {
          if (item.workMaterial == mat.value) {
            item.workMaterialName = mat.label;
          }
        });
      });
      printTemplate.materials = JSON.parse(JSON.stringify(this.form.materials)); // 物料
      let prepressDtosRemark = ""; // 印前备注
      let printDtosRemark = ""; // 印刷备注
      let afterDtosRemark = ""; // 印后备注
      let printRuleId = "";
      this.printRule.forEach((res) => {
        if (this.form.printRuleId === res.id) {
          printRuleId = res.name || "";
        }
      });
      const includeComponent = printValue.name.indexOf("部件"); //
      let _parts = [];
      // 用料框 取 印前 联拼数
      if (includeComponent >= 0) {
        const activeIndex = this.form.parts.findIndex(
          (item) => item.id === this.currentTab.id
        );
        _parts = printDataObj.parts.splice(activeIndex, 1);
      } else {
        _parts = printDataObj.parts;
      }
      for (const i in _parts) {
        const item = _parts[i] || "";
        // 印前
        let preBackCount = 0;
        let preFrontCount = 0;
        let onlineProcess = 0;
        if (item.printDtos.length > 0) {
          item.printDtos.forEach((s) => {
            let upObjsName;
            if (s.upObjs) {
              upObjsName = s.upObjs.map((item) => {
                return item ? item.name : "";
              });
            }
            onlineProcess = upObjsName ? upObjsName.toString() : "";

            preBackCount = [...s.backC].length || 0 + [...s.backSc].length || 0;
            preFrontCount =
              [...s.frontC].length || 0 + [...s.frontSc].length || 0;
          });
        }

        item.prepressDtos.map((it) => {
          it.printPlateSpec =
            item.printDtos.length > 0 ? item.printDtos[0].printPlateSpec : "";
          it.partName = item.name || "";
          it.plateDesc = item.plateDesc || "";
          it.archiveCode = item.archiveCode || "";
          // let remark = '';
          // if (it.remark && item.name) {
          //   console.log(item.name + ":" + it.remark + "  ");
          //   remark += it.remark;
          // }
          // it.remark = remark || "";
          this.pasteupType.forEach((res) => {
            if (item.pasteupType === res.value) {
              it.pasteupType = res.label || "";
            }
          });
          it.spellNumber = item.spellNumber;
          it.prebackCount = preBackCount;
          it.frontCount = preFrontCount;
          it.onlineProcess = onlineProcess;
          it.frontArchiveCodes = _parts[i].frontArchiveCodes || ""; // 正版号
          it.backArchiveCodes = _parts[i].backArchiveCodes || ""; // 背版号
          it.printRuleId = printRuleId;
          it.pNumber = item.pnumber;

          printTemplate.prepress.push(it);
        });
        let cuttingRemarkRemark = ""; // 裁切备注
        // 裁切设备
        let cuttingMach = "";
        // 开数
        let openNumbers = 0;
        // 裁切
        // if (item.cuttingRemark && item.name) {
        //   cuttingRemarkRemark += item.name + ":" + item.cuttingRemark + " ";
        // }
        this.form.materials.forEach((s) => {
          if (s.partId === item.id) {
            if (s.remark && s.remark != '') {
              cuttingRemarkRemark = item.name + ":" + s.remark + " ";
            }
            if (s.machineId && s.machineId != '') {
              this.cutMach.forEach(l => {
                if (s.machineId == l.value) {
                  cuttingMach = l.label
                }
              })
            }
            openNumbers = s.openNumber || 0;
          }
        });
        let cutMaterialName = [];
        let materialSize = [];
        printTemplate.materials.forEach((s) => {
          // 客来料转换
          s.guestMaterial = s.guestMaterial ? '客来料' : '';
          // 出库转换
          s.isOutStorage = s.isOutStorage ? "√" : '';
          // 切纸转换
          s.paperCut = s.paperCut ? "√" : '';
          s.cut = s.cut ? "√" : '';
          if (s.partId === item.id) {
            // s.openNumber = item.openNumber;
            s.printNumber = item.printNumber;
            // s.cuttingRemark = item.cuttingRemark;
          }
        });

        this.form.materials.forEach((s) => {
          if (s.partId === item.id) {
            cutMaterialName.push(s.materialName);
            materialSize.push(s.materialSize);
            // s.openNumber = item.openNumber;
          }
        });
        printTemplate.cut.push({
          cuttingMach: cuttingMach || "",
          name: item.name || "",
          paper: item.paper || "",
          materialSpec: item.materialSpec || "",
          materialNumber: item.materialNumber || 0,
          openNumber: openNumbers,
          materialLength: item.materialLength || 0,
          materialWidth: item.materialWidth || 0,
          print_number: item.print_number || 0,
          remark: cuttingRemarkRemark || "",
          printNumber: item.printNumber || 0,
          paperWeight: item.paperWeight || 0,
          lostNumber: item.lostNumber || 0,
          materialName: cutMaterialName.toString(),
          materialSize: materialSize.toString(),
          frontArchiveCodes: _parts[i].frontArchiveCodes || "",
          backArchiveCodes: _parts[i].backArchiveCodes || "",
          //印机设备名
          printMachineNames: _parts[i].printDtos
            .map((i) => i.machineName)
            .join(","),
          printMachineBackNames: _parts[i].printDtos
            .map((i) => i.machineName2)
            .join(","),
        });
        // 印刷
        console.log(this.pasteupType, "this.pasteupType");
        if (item.printDtos.length > 0) {
          item.printDtos.map((it) => {
            it.pasteupType = item.pasteupType
              ? this.pasteupType.filter((dd) => dd.value == item.pasteupType)[0]
                .label
              : "";
            delete it.machineObj;
            delete it.unionProcess;
            delete it.currentMachines;
            // if (it.remark && item.name) {
            //   printDtosRemark += it.remark;
            // }
            it.partName = item.name || "";
            // it.remark = printDtosRemark || "";
            it.printMark = item.printRemark || "";
            // 档案编号
            it.archiveCode = _parts[i].archiveCode;
            it.frontArchiveCodes = _parts[i].frontArchiveCodes || "";
            it.backArchiveCodes = _parts[i].backArchiveCodes || "";
            let upObjsName;
            if (it.upObjs) {
              upObjsName = it.upObjs.map((item) => {
                return item ? item.name : "";
              });
            }
            let list = [];
            if (it.pullGauge && it.pullGauge.length > 0) {
              it.pullGauge.forEach((pull) => {
                list = [
                  ...list,
                  ...this.pull.filter((val) => val.value == pull),
                ];
              });
              it.pullGauge = list
                ? list.map((item) => item.label).join(",")
                : "";
            } else {
              it.pullGauge = "";
            }
            it.onlineProcess = upObjsName ? upObjsName.toString() : "";

            it.backScNum = [...it.backC].length || 0;
            it.backCNum = [...it.backSc].length || 0;
            it.frontScNum = [...it.frontC].length || 0;
            it.frontCNum = [...it.frontSc].length || 0;

            it.backCount = it.backScNum + it.backCNum;
            it.frontCount = it.frontScNum + it.frontCNum;

            it.backC = it.backC.join("") || "";
            it.backSc = it.backSc.join(",") || "";
            it.frontC = it.frontC.join("") || "";
            it.frontSc = it.frontSc.join(",") || "";

            it.postNum = _parts[i].postNum || 1;

            it.materialLength = _parts[i].materialLength;
            it.materialWidth = _parts[i].materialWidth;
            it.printNumber = _parts[i].printNumber;
            const materias = this.form.materials.filter(
              (materials) => materials.partName == _parts[i].name
            );
            it.materialName = materias.length ? materias[0].materialName : "";
            it.materialSize = materias.length ? materias[0].materialSize : "";
            printTemplate.print.push(it);
          });
        } else {
          const it = {};
          it.pasteupType = item.pasteupType
            ? this.pasteupType.filter((dd) => dd.value == item.pasteupType)[0]
              .label
            : "";
          it.pullGauge = "";
          it.partName = "";
          it.onlineProcess = "";
          it.backScNum = 0;
          it.backCNum = 0;
          it.frontScNum = 0;
          it.frontCNum = 0;
          it.backCount = 0;
          it.frontCount = 0;
          it.postNum = 1;
          it.backC = "0";
          it.backSc = "0";
          it.frontC = "0";
          it.frontSc = "0";
          it.machineName = "";
          it.machineName2 = "";
          it.postprintLoss = 0;
          it.printLoss = 0;
          it.machFinishNumber = 0;
          it.remark = "";
          it.printNumber = 0;
          it.materialLW = "";
          it.archiveCode = "";
          it.materialName = "";
          it.materialSize = "";
          it.materialLength = "";
          it.materialWidth = "";
          printTemplate.print.push(it);
        }
        // // 拉规
        // let pullGaugeList12 = [];
        // if (printTemplate.print.length > 0) {
        //   for (let i = 0; i < printTemplate.print.length; i++) {
        //     this.pull.forEach(it =>{
        //       if (it.value == printTemplate.print[i]) {
        //         pullGaugeList12.push(it)
        //       }
        //     })
        //   }
        //   item.pullGauge = pullGaugeList12 ? pullGaugeList12.map((res) => res.label).join(',') : '';
        // } else {
        //   item.pullGauge = '';
        // }
        // // 工单管理-拉规转换为中文
        // printTemplate.print.forEach(pri =>{
        //   if (pri.pullGauge) {
        //     let list = this.pull.filter(val => val.value == pri.pullGauge);
        //     pri.pullGauge = list ? list.map((item) => item.label).join(',') : '';
        //   }
        // })
        if (printTemplate.print.length >= 2) {
          printTemplate.print = printTemplate.print.filter(
            (item) => item.pasteupType !== "NONE"
          );
          if (printTemplate.print.length <= 0) {
            const it = {};
            it.pasteupType = item.pasteupType;
            it.pullGauge = "";
            it.partName = "";
            it.onlineProcess = "";
            it.backScNum = 0;
            it.backCNum = 0;
            it.frontScNum = 0;
            it.frontCNum = 0;
            it.backCount = 0;
            it.frontCount = 0;
            it.postNum = 1;
            it.backC = "0";
            it.backSc = "0";
            it.frontC = "0";
            it.frontSc = "0";
            it.machineName = "";
            it.machineName2 = "";
            it.postprintLoss = 0;
            it.printLoss = 0;
            it.machFinishNumber = 0;
            it.remark = "";
            it.printNumber = 0;
            it.materialLW = "";
            it.archiveCode = "";
            it.materialName = "";
            it.materialSize = "";
            it.materialLength = "";
            it.materialWidth = "";
            printTemplate.print.push(it);
          }
        }

        if (item.afterRemark && item.name) {
          console.log(item.name + ":" + item.afterRemark + "  ");
          afterDtosRemark += item.afterRemark;
        }
        // 印后
        if (item.afterDtos.length == 0) {
          const it = {};
          it.goldCodesList = _parts[i].goldCodesList || "";
          it.dieCode = _parts[i].dieCodeList || "";
          it.processName = item.processName || "";
          it.partName = item.name || "";
          it.loss = item.loss || 0;
          it.size = item.size || "";
          it.number = item.number || 0;
          it.remark = afterDtosRemark || "";
          it.afterRemark = afterDtosRemark || "";
          it.postNum = item.postNum || 0;
          it.times = item.times || 0;
          it.dieIsOld = "";
          it.goldIsOld = "";
          it.groove = "";
          it.archiveCode = "";
          it.machineName = "";
          printTemplate.after.push(it);
        } else {
          item.afterDtos.map((it) => {
            it.archiveCode = _parts[i].prepressDtos
              .map((p) => p.archiveCode)
              .toString();
            it.frontArchiveCodes = _parts[i].frontArchiveCodes || "";
            it.backArchiveCodes = _parts[i].backArchiveCodes || "";
            it.dieIsOld = item.dieIsOld ? "旧刀模" : "新刀模";
            it.goldIsOld = item.goldIsOld ? "旧烫金版" : "新烫金版";
            it.times = item.times || 0;
            it.partName = item.name || "";
            it.goldCodesList = _parts[i].goldCodesList || "";
            it.dieCode = _parts[i].dieCodeList || "";
            it.afterRemark = afterDtosRemark || "";
            it.postNum = item.postNum || 0;
            it.groove = it.out ? "√" : "";
            it.machineName = it.machineName ? it.machineName : '';
            printTemplate.after.push(it);
          });
        }
        // 瓦楞
        if (item.corrugationDetails.length == 0) {
          const it = {};
          it.sort = item.sort || "";
          it.usedKg = item.usedKg || 0;
          it.type = item.type || "";
          it.corrugationNumber = item.corrugationNumber || 0;
          it.materialName = item.materialName || "";
          it.recipe = item.recipe || "";
          it.shrinkageThan = item.shrinkageThan || "";
          it.size = item.size || "";
          it.kg = item.kg || 0;
          printTemplate.corrugationDetails.push(it);
        } else {
          const wlcorrugationNumber = item.corrugationNumber;
          item.corrugationDetails.map((it) => {
            const itt = JSON.parse(JSON.stringify(it));
            itt.kg = it.usedKg || 0;
            itt.corrugationNumber = wlcorrugationNumber || 0;
            printTemplate.corrugationDetails.push(itt);
          });
        }
        printDataObj.corrugationNumber = item.corrugationNumber || 0;
        printDataObj.corrugationSize = item.corrugationSize || "";
        printDataObj.heightDirection = item.heightDirection || "";
      }

      delete printDataObj.formings;
      delete printDataObj.processFlow;
      delete printDataObj.materials;
      delete printDataObj.parts;
      delete printDataObj.model;
      this.printRule.forEach((res) => {
        if (printDataObj.printRuleId === res.id) {
          printDataObj.printRuleId = res.name || "";
        }
      });
      printTemplate.main.push(printDataObj); // 工单
      // 打印
      const date = new Date();
      const templateId = printValue.reportId; // 'b126f428713c41d2819ccb767ddd22ce'
      printTemplate.main[0].workRemark = this.form.workRemark;
      printTemplate.main[0].factory = localStorage.getItem("factory");
      printTemplate.main[0].loginUsername = localStorage.getItem("username");
      printTemplate.main[0].newTime = `${date.getFullYear()}-${date.getMonth() + 1
        }-${date.getDate()} ${date.getHours()}:${date.getMinutes()}:${date.getSeconds()}`; // 打印时间
      printTemplate.main[0].reviewPeople = this.form.reviewManName;

      let editionNumber = this.form.editionNumber
        ? this.form.editionNumber.split(",")
        : [];
      let sampleGift = this.form.sampleGift
        ? this.form.sampleGift.split(",")
        : [];
      let seal = this.form.seal ? this.form.seal.split(",") : [];

      printTemplate.main[0].banCiYear = editionNumber[0] || ""; // 工单说明------>版次 年
      printTemplate.main[0].banCiMonth = editionNumber[1] || ""; // 工单说明------>版次 月
      printTemplate.main[0].banCiBan = editionNumber[2] || ""; // 工单说明------>版次 第几版
      printTemplate.main[0].banCiPrint = editionNumber[3] || ""; // 工单说明------>版次 第几次印刷

      printTemplate.main[0].yangBenYouYinShu = sampleGift[0] || ""; // 工单说明 年
      printTemplate.main[0].yangBenJingYingBu = sampleGift[1] || ""; // 工单说明 月
      printTemplate.main[0].yangBenZhiJian = sampleGift[2] || ""; // 工单说明 第几版
      printTemplate.main[0].yangBenYinZhi = sampleGift[3] || ""; // 工单说明 第几次印刷

      printTemplate.main[0].fengQianBen = seal[0] || ""; // 工单说明 封签 本/捆
      printTemplate.main[0].fengQianPrint = seal[1] || ""; // 工单说明 封签印 个

      if (this.form.silkFlowHv) {
        printTemplate.main[0].silkFlowHv = this.silkFlowHv.filter(
          (item) => item.value == this.form.silkFlowHv
        )[0].label;
      }

      if (transferRes.success) {
        printTemplate.main[0].customerName =
          transferRes.data.content.customerName;
        printTemplate.main[0].deliveryTime =
          transferRes.data.content.deliveryTime;
        printTemplate.main[0].partId = transferRes.data.content.partId;
        printTemplate.main[0].partName = transferRes.data.content.partName;
        printTemplate.main[0].prodName = transferRes.data.content.prodName;
        printTemplate.main[0].prodNumber = transferRes.data.content.prodNumber;
        printTemplate.main[0].workCode = transferRes.data.content.workCode;
        printTemplate.main[0].workId = transferRes.data.content.workId;
      }

      let _url =
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL;
      // a = ch ; b = kz ; c =cz ; d  = kh 静态资源
      const ch = _url + "/fast/report/image/a.jpeg";
      const kz = _url + "/fast/report/image/b.jpeg";
      const cz = _url + "/fast/report/image/c.jpeg";
      const kh = _url + "/fast/report/image/d.jpeg";
      const defalutImage = _url + "/fast/report/image/e.jpeg";
      if (includeComponent >= 0) {
        printTemplate.materials[0]
          ? (printTemplate.materials[0].partName = this.currentTab.name)
          : null;
      }

      // 工艺
      let currentTabName = [];
      if (printTemplate.processFlow.length) {
        currentTabName = printTemplate.processFlow.filter((item) => {
          if (item.processFlow) {
            return item;
          }
        });
      }
      printTemplate.processFlow = [...currentTabName];
      // 用料
      printTemplate.materials.map((item) => {
        console.log("item12345", item);
        if (item.silkFlowHv === "横向" && item.silkFlowLw === "长边") {
          this.$set(item, "image", ch);
        }
        if (item.silkFlowHv === "横向" && item.silkFlowLw === "宽边") {
          this.$set(item, "image", kh);
        }
        if (item.silkFlowHv === "纵向" && item.silkFlowLw === "长边") {
          this.$set(item, "image", cz);
        }
        if (item.silkFlowHv === "纵向" && item.silkFlowLw === "宽边") {
          this.$set(item, "image", kz);
        }
        const part = this.form.parts.filter((p) => p.name === item.partName);
        // 联拼数
        item.comboNumber =
          part.length && item.workMaterial !== "CORRUGATED" && part[0].prepressDtos.length > 0
            ? part[0].prepressDtos[0].comboNumber
            : 0;
        item.materialLength =
          part.length && item.workMaterial !== "CORRUGATED"
            ? part[0].materialLength
            : 0;
        item.materialWidth =
          part.length && item.workMaterial !== "CORRUGATED"
            ? part[0].materialWidth
            : 0;
        item.printNumber =
          part.length && item.workMaterial !== "CORRUGATED"
            ? part[0].printNumber
            : 0;
        if (item.partName) {
          console.log(item.workMaterialName, "workMaterialName");
          // 印张数
          item.printzNumber = this.form.parts.filter(
            (fp) => fp.name === item.partName
          )[0].printzNumber;
          // 正数
          item.znumber = this.form.parts.filter(
            (fp) => fp.name === item.partName
          )[0].znumber;
          // 总申放
          item.lostNumber = this.form.parts.filter(
            (fp) => fp.name === item.partName
          )[0].lostNumber;
          // 正数公斤数
          item.positiveNumberKg = this.form.parts.filter(
            (fp) => fp.name === item.partName
          )[0].positiveNumberKg;
          // 增加申放公斤数
          item.lostNumberKg = this.form.parts.filter(
            (fp) => fp.name === item.partName
          )[0].lostNumberKg;
          //增加印损
          if (
            this.form.parts.filter(
              (fp) => fp.name === item.partName
            ).length > 0 && this.form.parts.filter(
              (fp) => fp.name === item.partName
            )[0].printDtos.length > 0
          ) {
            item.printLoss = this.form.parts.filter(
              (fp) => fp.name === item.partName
            )[0].printDtos[0].printLoss;
            //增加装损
            item.postprintLoss = this.form.parts.filter(
              (fp) => fp.name === item.partName
            )[0].printDtos[0].postprintLoss;
          }
          //贴数
          item.tieNum = this.form.parts.filter(
            (fp) => fp.name === item.partName
          )[0].tieNum;
          //全张开数
          item.fullOpenNumber = this.form.parts.filter(
            (fp) => fp.name === item.partName
          )[0].fullOpenNumber;
          //贴数
          item.fullSheetNumber = this.form.parts.filter(
            (fp) => fp.name === item.partName
          )[0].fullSheetNumber;
          // 规格
          if (item.workMaterialName === "原料") {
            item.materialSize2 =
              this.form.parts.filter((fp) => fp.name === item.partName)[0]
                .materialLength +
              "*" +
              this.form.parts.filter((fp) => fp.name === item.partName)[0]
                .materialWidth;
          }
          if (item.workMaterialName === "瓦楞") {
            item.materialSize2 = item.materialSize
          }

        } else {
          item.materialSize2 = "";
          item.printzNumber = "";
          item.znumber = "";
          item.lostNumber = "";
          item.positiveNumberKg = "";
          item.lostNumberKg = "";
          item.printLoss = "";
          item.postprintLoss = "";
          item.tieNum = "";
        }
      });
      const obj = [];
      this.arrayToNull(printTemplate.main);
      if (transferRes.success) {
        obj.push(printTemplate.main);
        this.arrayToNull(transferRes.data.content.afters);
        this.arrayToNull(transferRes.data.content.cuts);
        this.arrayToNull(transferRes.data.content.forms);
        this.arrayToNull(transferRes.data.content.prints);

        obj.push(transferRes.data.content.afters);
        obj.push(transferRes.data.content.cuts);
        obj.push(transferRes.data.content.forms);
        obj.push(transferRes.data.content.prints);
      } else {
        const _after = printTemplate.after.filter((item) => item.processName);
        if (_after.length === 0) {
          _after.push({
            partName: "",
            goldCodesList: "",
            dieCode: "",
            processName: "",
            loss: 0,
            size: "",
            number: 0,
            remark: "",
            afterRemark: printTemplate.length
              ? printTemplate.after[0].afterRemark
              : "",
            postNum: 0,
            times: 0,
            dieIsOld: "",
            goldIsOld: "",
            groove: "",
            archiveCode: "",
            machineName: "",
          });
        }
        if (printTemplate.materials.length === 0) {
          printTemplate.materials.push({
            silkFlowLw: "",
            silkFlowHv: "",
            materialName: "",
            partName: "",
            materialSize: "",
            workMaterialName: "",
            planNumber: "",
            purNumber: "",
            materialUnit: "",
            printzNumber: "",
            znumber: "",
            lostNumber: "",
            positiveNumberKg: "",
            lostNumberKg: "",
            printLoss: "",
            postprintLoss: "",
            tieNum: "",
            image: defalutImage,
            guestMaterial: "",
            isOutStorage: "",
            paperCut: "",
            cut: "",
          });
        }
        // 筛选不印-印前
        printTemplate.prepress.forEach((item) => {
          if (item.pasteupType != "不印") {
            printTemplate.prepressNoPrint.push(item);
          }
        });
        if (printTemplate.prepressNoPrint.length === 0) {
          let it = {};
          it.printPlateSpec = "";
          it.partName = "";
          it.plateDesc = "";
          it.archiveCode = "";
          it.remark = "";
          it.pasteupType = "";
          it.prebackCount = "";
          it.frontCount = "";
          it.onlineProcess = "";
          it.frontArchiveCodes = ""; // 正版号
          it.backArchiveCodes = ""; // 背版号
          it.printRuleId = "";
          printTemplate.prepressNoPrint.push(it);
        }
        // 筛选不印-印刷
        printTemplate.print.forEach((item) => {
          if (item.pasteupType != "不印") {
            printTemplate.printNoPrint.push(item);
          }
        });
        if (printTemplate.printNoPrint.length == 0) {
          printTemplate.printNoPrint.push({
            id: "",
            gmtCreate: "",
            gmtModified: "",
            workId: "",
            partId: "",
            planningId: "",
            processId: "",
            processName: "",
            machineId: "",
            machineName: "",
            machineId2: "",
            machineName2: "",
            machPrintType: "",
            frontC: "",
            frontSc: "",
            backC: "",
            backSc: "",
            printLoss: "",
            postprintLoss: "",
            machFinishNumber: "",
            stdTime: "",
            prod: "",
            qc: "",
            out: "",
            sop: "",
            lockMach: "",
            times: "",
            rollLength: "",
            planState: "",
            produceState: "",
            sort: "",
            readyMin: "",
            workMin: "",
            limit: "",
            machColor: "",
            specialColor: "",
            planSplitDto: "",
            produceColor: "",
            tieNum: "",
            workState: "",
            workCode: "",
            prodName: "",
            partName: "",
            directConnection: "",
            acrossConnection: "",
            interval: "",
            leaveMargin: "",
            onlineProcess: "",
            belowCentreKnife: "",
            coefficient: "",
            flexographyToothNumber: "",
            printMode: "",
            workTime: "",
            pullGauge: "",
            plateNumber: "",
            rollerPerimeter: "",
            plateWidth: "",
            requestedRecycleVolume: "",
            standardWindingMeter: "",
            moldingSize: "",
            receipt: "",
            remark: "",
            number: "",
            backScDesc: "",
            backCDesc: "",
            frontCDesc: "",
            frontScDesc: "",
            isDefault: "",
            numberTie: "",
            printPlateSpec: "",
            upObjs: "",
            pasteupType: "",
            printMark: "",
            frontArchiveCodes: "",
            backArchiveCodes: "",
            backScNum: "",
            backCNum: "",
            frontScNum: "",
            frontCNum: "",
            backCount: "",
            frontCount: "",
            postNum: "",
            materialLength: "",
            materialWidth: "",
            printNumber: "",
            materialName: "",
            materialSize: ""
          })
        }
        printTemplate.materials.forEach((item) => {
          // 筛选用料-主料  原料/自来料/托管料/瓦楞为主料
          if (
            item.workMaterial == "PAPER" ||
            item.workMaterial == "SELF_PAPER" ||
            item.workMaterial == "HELD_PAPER" ||
            item.workMaterial == "CORRUGATED"
          ) {
            printTemplate.mainMaterials.push(item);
          }
          // 筛选用料-辅料  辅料/版材/油墨/其他/配件为辅料
          if (
            item.workMaterial == "ACCESSORIES" ||
            item.workMaterial == "PANEL" ||
            item.workMaterial == "PRINTINK" ||
            item.workMaterial == "OTHERS" ||
            item.workMaterial == "配件"
          ) {
            printTemplate.ingredMaterials.push(item);
          }
        });
        if (printTemplate.ingredMaterials.length === 0) {
          printTemplate.ingredMaterials.push({
            silkFlowLw: "",
            silkFlowHv: "",
            materialName: "",
            partName: "",
            materialSize: "",
            workMaterialName: "",
            planNumber: "",
            purNumber: "",
            materialUnit: "",
            printzNumber: "",
            znumber: "",
            lostNumber: "",
            positiveNumberKg: "",
            lostNumberKg: "",
            printLoss: "",
            postprintLoss: "",
            tieNum: "",
            image: defalutImage,
            guestMaterial: "",
            isOutStorage: "",
            paperCut: "",
            cut: "",
          });
        }
        if (printTemplate.mainMaterials.length === 0) {
          printTemplate.mainMaterials.push({
            silkFlowLw: "",
            silkFlowHv: "",
            materialName: "",
            partName: "",
            materialSize: "",
            workMaterialName: "",
            planNumber: "",
            purNumber: "",
            materialUnit: "",
            printzNumber: "",
            znumber: "",
            lostNumber: "",
            positiveNumberKg: "",
            lostNumberKg: "",
            printLoss: "",
            postprintLoss: "",
            tieNum: "",
            image: defalutImage,
            guestMaterial: "",
            isOutStorage: "",
            paperCut: "",
            cut: "",
          });
        }
        // 筛选天域公司所需裁切数据源
        // console.log('printTemplate.prepress', printTemplate.prepress);
        // console.log('printTemplate.cut', printTemplate.cut);
        // console.log('printTemplate.mainMaterials', printTemplate.mainMaterials);
        let material = JSON.parse(JSON.stringify(printTemplate.materials));
        let main = [];
        let corrug = [];
        let other = [];
        material.forEach((item) => {
          item.comboNumber =
            printTemplate.prepress.length > 0
              ? printTemplate.prepress[0].comboNumber
              : 0;
          item.materialSpec =
            printTemplate.cut.length > 0
              ? printTemplate.cut[0].materialSpec
              : 0;
          if (item.workMaterial == "PAPER") {
            item.dieCode = "";
            main.push(item);
          } else if (item.workMaterial == "CORRUGATED") {
            item.cuttingRemark = "";
            item.materialSpec = "";
            corrug.push(item);
          } else {
            item.dieCode = "";
            item.cuttingRemark = "";
            item.remark = "";
            item.materialSpec = "";
            other.push(item);
          }
        });
        if (corrug.length > 0) {
          corrug.forEach((item) => {
            if (printTemplate.after.length > 0) {
              for (let i = 0; i < printTemplate.after.length; i++) {
                if (item.partName == printTemplate.after[i].partName) {
                  item.dieCode = printTemplate.after[i].dieCode;
                }
              }
            } else {
              item.dieCode = "";
            }
          });
        }
        printTemplate.materialsCut = [...main, ...corrug, ...other];
        // debugger
        if (printTemplate.materialsCut.length == 0) {
          printTemplate.materialsCut.push({
            silkFlowLw: "",
            silkFlowHv: "",
            materialName: "",
            partName: "",
            materialSize: "",
            workMaterialName: "",
            planNumber: "",
            purNumber: "",
            materialUnit: "",
            printzNumber: "",
            znumber: "",
            lostNumber: "",
            remark: "",
            positiveNumberKg: "",
            lostNumberKg: "",
            printLoss: "",
            postprintLoss: "",
            tieNum: "",
            image: defalutImage,
            cuttingRemark: "",
            materialSpec: "",
            guestMaterial: "",
            isOutStorage: "",
            paperCut: "",
            cut: "",
          });
        }
        this.arrayToNull(printTemplate.main);
        this.arrayToNull(printTemplate.prepress);
        this.arrayToNull(printTemplate.cut);
        this.arrayToNull(printTemplate.print);
        this.arrayToNull(printTemplate.formings);
        this.arrayToNull(printTemplate.processFlow);
        this.arrayToNull(printTemplate.materials);
        this.arrayToNull(printTemplate.corrugationDetails);
        this.arrayToNull(_after);
        this.arrayToNull(printTemplate.fenBan);
        this.arrayToNull(printTemplate.prepressNoPrint);
        this.arrayToNull(printTemplate.printNoPrint);
        this.arrayToNull(printTemplate.mainMaterials);
        this.arrayToNull(printTemplate.ingredMaterials);
        this.arrayToNull(printTemplate.materialsCut);

        obj.push(printTemplate.main);
        obj.push(printTemplate.prepress);
        obj.push(printTemplate.cut);
        obj.push(printTemplate.print);
        obj.push(_after);
        obj.push(printTemplate.formings);
        obj.push(printTemplate.processFlow); // 工艺
        obj.push(printTemplate.materials); // 用料
        obj.push(printTemplate.corrugationDetails);
        obj.push(printTemplate.fenBan);
        obj.push(printTemplate.prepressNoPrint);
        obj.push(printTemplate.printNoPrint);
        obj.push(printTemplate.mainMaterials);
        obj.push(printTemplate.ingredMaterials);
        obj.push(printTemplate.materialsCut);
      }

      const params = {
        templateId: templateId,
        json: JSON.stringify(obj),
        format: "pdf",
        inline: true,
      };
      previewForm(params)
        .then((res) => {
          if (res.code == 0 && res.data) {
            if (!saveOnly) {
              window.open(`${this.baseURL}/pdf/${res.data}`);
            }
            // saveOnly（审核自动保存）时无条件保存；普通打印时仅"新安"模板保存
            if (saveOnly || (printValue.name && printValue.name.indexOf("新安") >= 0)) {
              crudWork.savePrintPdf(this.form.id, `${this.baseURL}/pdf/${res.data}`).catch(() => {});
            }
          } else {
            if (!saveOnly) {
              Notification.error({
                title: res.msg,
              });
            }
          }
          if (!saveOnly) {
            iframe.contentWindow.print();
          }
        })
        .catch(() => { });
    },

    procSop() {
      const params = {
        currentPart: this.currentTab,
        pricingFormingDtoList: this.form.formings,
        prodName: this.form.prodName,
        workCode: this.form.code,
        state: this.form.state,
      };

      if (this.form.businessType === "WATERMARK") {
        params.businessType = "WATERMARK";
      }
      params.currentPart = Object.assign(params.currentPart, {
        pricingPrepressDtoList: params.currentPart.prepressDtos,
        pricingPrintDtoList: params.currentPart.printDtos,
        pricingAfterDtoList: params.currentPart.afterDtos,
      });
      this.$refs.sopDialog.openDialog(params);
    },

    arrayToNull(arr) {
      arr.forEach((item) => {
        for (let key in item) {
          if (Object.prototype.toString.call(item[key]) === "[object Array]") {
            item[key] = "";
          }
          if (Object.prototype.toString.call(item[key]) === "[object Number]") {
            item[key] = item[key] + "";
          }
        }
      });
    },

    // 接受裁切sop
    getCutSop(val) {
      this.currentTab.cutSop = val;
    },

    // 分版
    subEdition() {
      const list = this.form.parts.map((item) => {
        return {
          partName: item.name,
          partId: item.id,
        };
      });
      this.$refs.subDialog.openDialog(list, this.form.id, this.form.pid);
    },

    // 工单说明
    workExplain() {
      this.showWorkExplain = true;
    },

    // 拼版为左右翻、天地翻时，正反印色相同
    changePrintColor() {
      this.currentTab.printDtos.forEach((item) => {
        item.backC = item.frontC;
        item.backSc = item.frontSc;
      });
    },

    pullGaugeChange(e, row) {
      if (
        this.currentTab.pasteupType !== "DOUBLE" &&
        row.pullGauge.length >= 2
      ) {
        row.pullGauge.splice(0, 1);
      }
      console.log(e, row);
    },

    // 接收返回的翻单表单信息
    getReOrderForm(form, oldWorkId) {
      const reg = /^[0-9]+.?[0-9]*$/;
      form.prodLength = reg.test(form.prodLength) ? form.prodLength : 0;
      form.prodWidth = reg.test(form.prodWidth) ? form.prodWidth : 0;
      form.prodId = this.form.prodId;
      form.prodName = this.form.prodName;
      form.modelId = this.form.modelId;
      form.parts.forEach(item => {
        item.isNew = true
      })
      form.materials.forEach(item => {
        item.isNew = true
      })
      this.form.parts.forEach(item => {
        if (!("isNew" in item)) {
          this.removeParts.push(item.id)
        }
      })
      this.form = {
        ...form,
        duplicateWorkId: oldWorkId,
        removeParts: this.removeParts
      };
      this.getProductType();
      // this.getPaperType()
      this.backProdType();
      this.backValShow();
      this.getPackType();
      this.getQcLevel();
      this.backPart();
      this.queryCutPaperType();
      // 回显印机
      this.initPrintMachine();
      this.queryAfterMachine();
      this.queryFormMach();
      this.toggleSelection("formingTable", this.form.formings);
      this.form.parts.forEach((item) => {
        this.$set(item, "isNew", true);
        if (item.printDtos) {
          item.printDtos.forEach((it) => {
            this.queryMachine(it);
          });
          item.prepressDtos.forEach((it) => {
            this.preMachineSelectVisible(true, it);
          });
        }
      });
      // 重新赋值用料id
      this.form.materials.forEach((item, index) => {
        item.id = index;
        item.isNew = true;
      });
      this.idx = this.form.materials.length - 1;
    },

    // 翻单
    openReorder() {
      if (!this.form.prodName || !this.form.customerName) {
        return this.$message.warning("成品名称或客户名称不能为空！");
      }
      this.$refs.reorder.openDialog(this.form.customerId, this.form.prodName);
    },

    // 补单
    async replaceOrder() {
      const res = await workOption.replaceOrder(this.form.id);
      if (res.success) {
        res.data.content.parts.forEach(item => {
          item.isNew = true
        })
        res.data.content.materials.forEach(item => {
          item.isNew = true
        })
        this.form = {
          ...res.data.content,
        };
        this.form.parts.forEach((item, index) => {
          item.id = index + "";
        });
        this.toggleSelection("formingTable", this.form.formings);
        this.backProdType();
        this.backPart();
        // 部件名称回显
        this.backValShow();
        this.modifyOrReplace = true
      }
    },

    // 修改
    async modifyOrder() {
      console.log(this.form, "ssss");
      let confirm = null;
      if (this.form.workSplitDesc === "已拆") {
        try {
          confirm = await this.$confirm(
            "已拆分子工单，请确认是否修改",
            "提示",
            {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "danger",
            }
          );
        } catch (error) {
          confirm = error;
        }
      }
      if (confirm === "cancel") return;

      this.$confirm(
        "工单" + this.form.code + "修改之后会产生新的编号，确定进行修改吗",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
        .then(() => {
          workOption.modifyOrder(this.form.id).then((res) => {
            if (res.success) {
              res.data.content.parts.forEach(item => {
                item.isNew = true
              })
              res.data.content.materials.forEach(item => {
                item.isNew = true
              })
              this.form = {
                ...res.data.content,
              };
              this.form.parts.forEach((item, index) => {
                item.id = index + "";
                this.$set(item, "isNew", true);
              });
              this.toggleSelection("formingTable", this.form.formings);
              this.backProdType();
              this.backPart();
              // 用料部件名称回显
              this.backValShow();
              this.modifyOrReplace = true
            }
          });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消",
            duration: 1000,
          });
        });
    },

    initGoldList() {
      console.log(this.form, 'initGoldList')
      if (this.form.parts && this.form.parts.length) {
        this.form.parts.forEach((item) => {
          if (item.goldCodes && item.goldCodes.length) {
            const list = item.goldCodes.map((item) => item.code).join("  ,  ");
            this.$set(item, "goldCodesList", list);
          }
        });
      }
    },

    initDieList() {
      if (this.form.parts && this.form.parts.length) {
        this.form.parts.forEach((item) => {
          if (item.dieCodes && item.dieCodes.length) {
            const list = item.dieCodes.map((item) => item.code).join("  ,  ");
            this.$set(item, "dieCodeList", list);
          }
        });
      }
    },

    // 获取当前部件印前制版工艺数据
    getPrepressPlateData() {
      if (
        this.currentTab.prepressDtos &&
        this.currentTab.prepressDtos.length > 0
      ) {
        const data = this.currentTab.prepressDtos.find((item) => {
          return item.isDefault === true;
        });
        return data;
      } else {
        //不印不限制
        if (this.currentTab.pasteupType == 'NONE') {
          return true
        } else {
          return false
        }
      }
    },
    frontChange(row) {
      if (
        this.currentTab.pasteupType == "LR_TURN" ||
        this.currentTab.pasteupType == "UD_TURN"
      ) {
        this.changePrintColor();
      }
    },
    // 正面印色全选
    frontCselectAll(row) {
      if (row.frontC && row.frontC.length < this.colours.length) {
        // row.frontC = []
        this.$set(row, "frontC", []);
        this.colours.map((item) => {
          row.frontC.push(item.value);
        });
        this.$forceUpdate();
      } else {
        // row.frontC = []
        this.$set(row, "frontC", []);
      }
      if (
        this.currentTab.pasteupType == "LR_TURN" ||
        this.currentTab.pasteupType == "UD_TURN"
      ) {
        this.changePrintColor();
      }
    },

    // 反面印色全选
    backCselectAll(row) {
      if (row.backC && row.backC.length < this.colours.length) {
        row.backC = [];
        this.colours.map((item) => {
          row.backC.push(item.value);
        });
        this.$forceUpdate();
      } else {
        row.backC = [];
      }
      if (
        this.currentTab.pasteupType == "LR_TURN" ||
        this.currentTab.pasteupType == "UD_TURN"
      ) {
        this.changePrintColor();
      }
    },

    // 获取专色
    getSpecialColor() {
      crudWork.querySpecialColor().then((res) => {
        if (res.success) {
          this.spcColors = res.data.content;
          this.spcColorsCopy = res.data.content;
        }
      });
    },

    async getHvTypes() {
      const res = await getHvType().catch((err) => console.log(err));
      if (res.success) {
        this.silkFlowHv = res.data.content;
      }
    },

    // 编辑获取工单详情
    async querySheet(id) {
      const res1 = await getProduct();
      const ORDER_OCCUPY = res1.data.content.filter((item) => {
        return item.key === "ORDER_OCCUPY";
      });
      const res = await crudWork.queryById(id);
      if (res.success) {
        if (res.data.content.finishRemark && res.data.content.state) {
          this.finishRemarkVisible = true
        }
        this.getPaperType();
        const occupyRes = await orderCacheAddCache(res.data.content.code);
        if (occupyRes.success) {
          //单据被占用 并且 占用人不是当前登录人
          if (occupyRes.data.content.isOccupancy && !occupyRes.data.content.isMyself) {
            if (ORDER_OCCUPY[0].state === 1) {
              //禁止操作
              this.$message.warning(occupyRes.data.content.message + ', 禁止操作!')
              this.ORDER_OCCUPY = true;
            } else {
              //提示但不禁用
              this.$message.warning(occupyRes.data.content.message)
              this.ORDER_OCCUPY = false;
            }
          }
        }
        if (
          res.data.content.bookEdition &&
          res.data.content.bookEdition.indexOf("-") !== -1
        ) {
          const bookEdition = res.data.content.bookEdition.split("-");
          if (bookEdition.length == 3) {
            res.data.content.bookEdition_1 = bookEdition[0];
            res.data.content.bookEdition_2 = bookEdition[1];
            res.data.content.bookEdition_3 = bookEdition[2];
          }
        }
        if (
          res.data.content.bookPrint &&
          res.data.content.bookPrint.indexOf("-") !== -1
        ) {
          const bookPrint = res.data.content.bookPrint.split("-");
          if (bookPrint.length == 3) {
            res.data.content.bookPrint_1 = bookPrint[0];
            res.data.content.bookPrint_2 = bookPrint[1];
            res.data.content.bookPrint_3 = bookPrint[2];
          }
        }
        res.data.content.prodWidth
          ? res.data.content.prodWidth
          : (res.data.content.prodWidth = 0);
        this.form = res.data.content;
        this.oldProcess = deepClone(res.data.content);

        this.editable = true
        if (this.form.state == 'SAVED' && !this.ORDER_OCCUPY) {
          this.isOpenBtn = {
            review: false,
            save: false,
          };
        } else if (['FINISHED', 'SUBMITTED', 'DELETED', 'OVER'].includes(this.form.state)) {
          this.editable = false
          this.isOpenBtn = {
            review: true,
            save: true,
          };
        } else {
          this.editable = false
          this.isOpenBtn = {
            review: false,
            save: true,
          };
        }

        this.form.parts.forEach((item) => {
          if (item.printDtos) {
            item.printDtos.forEach((it) => {
              this.queryMachine(it);
            });
            item.prepressDtos.forEach((it) => {
              this.preMachineSelectVisible(true, it);
            });
          }
        });
        this.getProductType();
        this.backProdType();
        this.backPart();
        this.backValShow();
        this.backRelevanceProcessName();
        this.queryAfterMachine();
        this.queryFormMach();
        this.initPrintMachine();
      }
    },

    initPrintMachine() {
      this.form.parts.forEach((item) => {
        item.printDtos.forEach((ele) => {
          const machineObj = {
            id: ele.machineId,
          };
          this.$set(ele, "machineObj", machineObj);
        });
      });
    },

    // 回显成品类型
    backProdType() {
      const obj = {
        id: this.form.modelId,
      };
      this.$set(this.form, "model", obj);
    },

    // 部件回显
    backPart() {
      if (this.form.parts && this.form.parts.length > 0) {
        this.activeTabVal = this.form.parts[0].id;
        const tabObj = this.form.parts.find((item, index) => {
          // 补单的时候如果id为null赋值index，防止tab可以点击
          if (item.id) {
            return item.id === this.activeTabVal;
          } else {
            this.activeTabVal = 0;
            item.id = index;
            return item;
          }
        });
        this.currentTab = tabObj;
        this.queryCutPaperType();

        this.currentTab.prepressDtos.forEach((item) => {
          this.$refs["processTable"].toggleRowSelection(item, item.prod);
        });

        this.tableCheckFunction(tabObj);
        this.initGoldList();
        this.initDieList();
        this.backUnionPrs();
      } else {
        this.currentTab = {
          zhang: 1,
        };
      }
    },
    materialPartName(partId, row) {
      const res = this.form.parts.filter(item => item.id === partId)
      row.partName = res && res.length ? res[0].name : ''
    },
    // 用料部件名称下拉回显
    backValShow() {
      if (this.form.materials && this.form.materials.length > 0) {
        this.form.materials.forEach((item, index) => {
          if (!item.id) {
            const partId = this.form.parts.filter(p => p.name === item.partName)
            item.partId = partId.length ? partId[0].id : ''
            item.id = index;
            item.isNew = true;
          }
        });
      }
    },

    // 关联工艺下拉回显
    backRelevanceProcessName() {
      let map = new Map();
      let relevances = [];
      if (this.form.parts && this.form.parts.length) {
        this.form.parts.forEach((item) => {
          // 印前
          if (this.form.businessType !== "GRAVURE") {
            item.prepressDtos.forEach((item) => {
              relevances.push({
                relevanceProcessId: item.processId,
                relevanceProcessName: item.processName,
              });
            });
          }

          // 印刷
          item.printDtos.forEach((item) => {
            relevances.push({
              relevanceProcessId: item.processId,
              relevanceProcessName: item.processName,
            });
          });
          // 印后
          item.afterDtos.forEach((item) => {
            relevances.push({
              relevanceProcessId: item.processId,
              relevanceProcessName: item.processName,
            });
          });
        });
      }
      if (this.form.formings && this.form.formings.length) {
        this.form.formings.forEach((item) => {
          relevances.push({
            relevanceProcessId: item.processId,
            relevanceProcessName: item.processName,
          });
        });
      }
      for (let item of relevances) {
        map.set(item.relevanceProcessId, item);
      }
      relevances = [...map.values()];
      this.relevances = relevances;

      let relevanceProcessId = relevances.map(
        (item) => item.relevanceProcessId
      );
      if (this.form.materials && this.form.materials.length) {
        this.form.materials.forEach((item) => {
          if (!relevanceProcessId.includes(item.relevanceProcessId)) {
            item.relevanceProcessId = null;
          }
        });
      }
    },

    visibleRelevanceChange(e, row) {
      this.backRelevanceProcessName();
    },

    // 关联工艺清除
    relevanceClear(row) {
      this.$set(row, "relevanceProcessId", "");
    },

    handleSelectAll(rows, tableData) {
      console.log(rows, tableData, "rows,tableData");
      if (rows.length > 0) {
        rows.forEach((row) => {
          row.prod = true;
        });
      } else {
        if (tableData) {
          tableData.forEach((row) => {
            row.prod = false;
          });
        }
      }
    },

    // 根据表格数据prod为true勾选复选框
    toggleSelection(tableName, tableData) {
      this.$nextTick(() => {
        if (tableData !== null && tableData !== undefined) {
          tableData.forEach((row) => {
            if (row.prod) {
              this.$refs[tableName].toggleRowSelection(row, true);
            }
          });
        }
      });
    },

    //  列表选择项事件--改变对应行的prod生产：true/false
    handleSelectionChange(selection, row) {
      const obj = selection.find((item) => {
        return item === row;
      });
      console.log(selection, row, obj, ";$$$$4");
      obj ? (row.prod = true) : (row.prod = false);
    },

    // 执行审核
    reviewSheet() {
      const arr = [];
      if (this.form.state === "SAVED") {
        for (const i in this.form.materials) {
          const item = this.form.materials[i];
          if (!item.planNumber) {
            this.$message.warning(item.materialName + "计划数不能为空");
            return false;
          }
          if (Number(item.planNumber) > item.validInventory) {
            arr.push(item.materialName);
          }
        }
      }
      this.form.state === "SAVED" ? this.review() : this.disReview();
    },

    someCompare(property) {
      return function (a, b) {
        var value1 = a[property];
        var value2 = b[property];
        /*
         * value2 - value1; ——> 降序
         * value1 - value2; ——> 升序
         */
        return value1 - value2;
      };
    },

    async confirmReview() {
      const res = await workOption.checkWorkSheet(this.form.id);
      if (res.success) {
        this.$message({
          message: "审核成功！",
          type: "success",
          duration: 1000,
        });
        this.form.state = "REVIEWED";
        this.form.processReview = true;
        this.verifyWorkShow = false;
      }
    },

    // 审核
    async review() {
      const res = await workOption.reviewNew(this.form.id);
      if (res.success) {
        this.$message.success("审核成功！");
        this.form.state = "REVIEWED";

        this.isOpenBtn = {
          review: false,
          save: true
        }
        this.editable = false

        // 审核成功后自动保存PDF（与打印时逻辑相同）
        try {
          if (!this.codeType || this.codeType.length === 0) {
            const r = await crudWork.queryPeintModel("PRODUCTION");
            if (r.success) this.codeType = r.data.content;
          }
          const xinAnTemplate = this.codeType.find(t => t.name && t.name.indexOf("新安") >= 0);
          if (xinAnTemplate) {
            this.printClick(xinAnTemplate, true);
          }
        } catch (e) {
          console.error("审核后保存PDF失败", e);
        }
      }
    },

    // 反审核
    async disReview() {
      const res = await workOption.antiAuditNew(this.form.id);
      if (res.success) {
        this.$message.success("反审核成功！");
        this.form.state = "SAVED";
      }
    },

    // 工单说明
    workExplainFn(data, ess) {
      data.editionNumber = ess.editionNumber.join(",");
      data.sampleGift = ess.sampleGift.join(",");
      data.seal = ess.seal.join(",");
      this.form = Object.assign(this.form, data);
      this.saveSheet();
    },
    async editSheet() {
      const res1 = await getProduct();
      const ORDER_OCCUPY = res1.data.content.filter((item) => {
        return item.key === "ORDER_OCCUPY";
      });
      const occupyRes = await orderCacheAddCache(this.form.code);
      if (occupyRes.success) {
        //单据被占用 并且 占用人不是当前登录人
        if (occupyRes.data.content.isOccupancy && !occupyRes.data.content.isMyself) {
          if (ORDER_OCCUPY[0].state === 1) {
            //禁止操作
            this.$message.warning(occupyRes.data.content.message + ', 禁止操作!')
            this.ORDER_OCCUPY = true;
            return
          } else {
            //提示但不禁用
            this.$message.warning(occupyRes.data.content.message)
            this.ORDER_OCCUPY = false;
          }
        }
      }
      this.isOpenBtn = {
        review: true,
        save: false,
      };
      this.editable = this.isOpenBtn.save ? false : true;
      this.$store.dispatch(
        "tagsView/updateVisitedView",
        Object.assign({}, this.$route, { title: '工单编辑' })
      );
    },
    // 保存--新增/更新
    async saveSheet() {

      if (this.validateRequiredFields()) {
        return
      }

      this.saveable = true;
      if (this.form.formings) {
        this.form.formings.forEach((i) => {
          if (i.sop) {
            i.sop = i.sop.toString();
          }
        });
      }

      if (this.form.businessType === "BOOK") {
        if (
          this.form.bookEdition_1 ||
          this.form.bookPrint_1 ||
          this.bookEdition_2 ||
          this.bookPrint_2
        ) {
          if (
            /^\d+$/.test(this.form.bookEdition_1) == false ||
            this.form.bookEdition_1.length != 4 ||
            /^\d+$/.test(this.form.bookPrint_1) == false ||
            this.form.bookPrint_1.length != 4
          ) {
            this.$message({
              type: "warning",
              message: "请输入正确年份",
              duration: 1000,
            });
            this.saveable = false;
            return;
          }

          if (
            /^\d+$/.test(this.form.bookEdition_2) == false ||
            !(
              Number(this.form.bookEdition_2) >= 1 &&
              Number(this.form.bookEdition_2) <= 12
            ) ||
            /^\d+$/.test(this.form.bookPrint_2) == false ||
            !(
              Number(this.form.bookEdition_2) >= 1 &&
              Number(this.form.bookEdition_2) <= 12
            )
          ) {
            this.$message({
              type: "warning",
              message: "请输入正确月份",
              duration: 1000,
            });
            this.saveable = false;
            return;
          }
        }
      }

      const numCheck = this.pointCheck();
      if (!numCheck) {
        this.saveable = false;
        return;
      }



      // 凹印工单 验证必填项
      if (this.form.businessType == "GRAVURE") {
        const print = this.checkPrint();
        const afterPrint = this.checkAfterPrint();
        console.log(print, afterPrint);
        if (print) {
          this.$message.warning({
            dangerouslyUseHTMLString: true,
            message: "请填写印刷：<br />要求回收卷数与标准收卷米数",
          });
          this.saveable = false;
          return;
        }
        if (afterPrint) {
          this.$message.warning({
            dangerouslyUseHTMLString: true,
            message: "请填写印后：<br />要求回收卷数与标准收卷米数",
          });
          this.saveable = false;
          return;
        }
      }

      let rst = false;
      let receiptStr = "";
      let dieCodesObj = []
      this.form.parts.forEach((item) => {
        item.prepressDtos.forEach((ele) => {
          if (
            ele.pageNumber > 99999 ||
            ele.spellNumber > 99999 ||
            ele.comboNumber > 99999 ||
            ele.setNumber > 99999 ||
            ele.formeNumber > 99999
          ) {
            rst = true;
          }
        });
        if (item.pricingPrepressDtoList) {
          item.pricingPrepressDtoList.forEach((i) => {
            // 印前
            if (i.sop) {
              i.sop = i.sop.toString();
            }
          });
        }
        if (item.pricingPrintDtoList) {
          item.pricingPrintDtoList.forEach((i) => {
            // 印刷
            if (i.sop) {
              i.sop = i.sop.toString();
            }
          });
        }
        if (item.pricingAfterDtoList) {
          item.pricingAfterDtoList.forEach((i) => {
            // 印后
            if (i.sop) {
              i.sop = i.sop.toString();
            }
          });
        }
        if (item.cutSop) {
          if (item.cutSop) {
            item.cutSop = item.cutSop.toString();
          }
        }
        if (this.form.businessType == "GRAVURE") {
          item.cutProd = false;
        }
        if (item.printDtos.find((el) => el.receipt)) {
          receiptStr += "部件:" + item.name + " 印刷已勾选入库<br/>";
        }
        if (item.afterDtos.find((el) => el.receipt)) {
          receiptStr += "部件:" + item.name + " 印后已勾选入库<br/>";
        }
        if (item.dieCodes && item.dieCodes.length) {
          dieCodesObj.push(...item.dieCodes)
        }
      });

      this.form.dieCodes = dieCodesObj.map(item => item.code).toString()

      if (this.form.formings.find((el) => el.receipt)) {
        receiptStr += " 成型已勾选入库<br/>";
      }


      if (rst === true) {
        this.$message.warning("最大数据不能超过99999！请修改！");
        this.saveable = false;
        return;
      }
      if (this.form.bookPrint_2 && this.form.bookPrint_2.length == 1) {
        this.form.bookPrint_2 = "0" + this.form.bookPrint_2;
      }

      if (this.form.bookPrint_3 && this.form.bookPrint_3.length == 1) {
        this.form.bookPrint_3 = "0" + this.form.bookPrint_3;
      }


      if (receiptStr) {
        this.$confirm(receiptStr + " 是否继续?", "", {
          distinguishCancelAndClose: true,
          confirmButtonText: "是",
          cancelButtonText: "否",
          dangerouslyUseHTMLString: true,
          iconClass: "el-icon-warning colorYellow",
        })
          .then(() => {
            this.updateWorkSheet();
          })
          .catch(() => {
            this.saveable = false;
          });
        return;
      }

      this.updateWorkSheet();


      this.compare();
    },

    // 校验部件名称重复
    checkPartName(list) {
      let flag = 0;
      list.forEach((part) => {
        const list2 = list.filter((item) => part.id !== item.id);
        list2.forEach((ele) => {
          if (ele.name === part.name) {
            this.$set(ele, 'isShowNotValidatePartName', true)
            flag = 1;
          }
        });
      });
      if (flag === 1) {
        return true;
      } else return false;
    },

    // 校验部件数量是否已填
    checkPartProductNumber() {
      const res = this.form.parts.filter(item => !item.productNumber || item.productNumber <= 0)
      if (res && res.length) {
        this.$set(res[0], 'isShowNotValidate', true)
        return `请输入${res[0].name}的部件数量`
      } else {
        return ''
      }
    },

    checkPartPaper(list) {
      if (!list.length) return false
      let flag = null
      for (let value of list) {
        if (!value.partId && !value.isNew) {
          this.$set(value, 'isShowNotValidatePartId', true)
          flag = '请选择用料栏部件名称'
          break;
        }

        if (!value.materialId) {
          this.$set(value, 'isShowNotValidateMaterialName', true)
          flag = '请选择用料栏物料名称'
          break;
        }
      }
      return flag
    },

    // 印刷框校验
    checkPrint() {
      console.log(this.form);
      let falg = true;
      let isLength = false;
      try {
        this.form.parts.forEach((item) => {
          // 印刷没有不做判断
          if (item.printDtos.length <= 0) {
            falg = false;
            isLength = true;
            throw Error();
          }
          item.printDtos.forEach((print) => {
            if (print.requestedRecycleVolume && print.standardWindingMeter) {
              falg = false;
            } else {
              falg = true;
              throw Error();
            }
          });
        });
      } catch (error) {
        if (isLength) {
          falg = false;
        } else {
          falg = true;
        }
      }
      return falg;
    },

    checkAfterPrint() {
      let falg = true;
      let isLength = false;
      try {
        this.form.parts.forEach((item) => {
          // 印后没有时不做判断
          if (item.afterDtos.length <= 0) {
            isLength = true;
            falg = false;
            throw Error();
          }
          item.afterDtos.forEach((after) => {
            if (after.standardWindingMeter && after.requestedRecycleVolume) {
              falg = false;
            } else {
              falg = true;
              throw Error();
            }
          });
        });
      } catch (error) {
        if (isLength) {
          falg = false;
        } else {
          falg = true;
        }
      }
      return falg;
    },

    // 后端校对
    compare() {
      crudWork.compare(this.form);
    },

    // 新增工单
    async addWorkSheet() {
      let allPasteupType = false; // 拼版是否有空
      this.form.parts.forEach((item) => {
        if (!item.pasteupType) {
          allPasteupType = true;
        }
      });

      if (allPasteupType) {
        this.$message.warning("请填写拼版策略");
        this.saveable = false;
        return;
      }

      this.form.materials.forEach((item) => {
        if (!item.planNumber || item.planNumber == "NaN") {
          item.planNumber = null;
        }
      });
      this.form.state = "SAVED";
      this.form.planState = "NO";
      this.form.produceState = "NO";
      this.form.id = null;



      // 清除部件id
      this.form.parts.forEach((item) => {
        item.produceState = "NO";
        item.planState = "NO";
        item.id = null;
      });

      this.form.materials.forEach((item) => {
        item.partId = null;
        item.id = null;
      });


      if (this.form.prodSpec) {
        const prodSpec = this.form.prodSpec;
        const slist = prodSpec.split("*");
        this.form.prodLength = slist[0] || 0;
        this.form.prodWidth = slist[1] || 0;
        this.form.prodHeight = 0;
        if (slist.length > 2) {
          this.form.prodHeight = slist[2];
        }
      }

      let res;
      if (this.isBom) {
        res = await crudBom.save(this.form);
      } else {
        res = await crudWork.add(this.form);
      }
      if (res.success) {
        this.$message({
          message: "新增工单成功！",
          type: "success",
          duration: 600,
        });
        this.saveable = false;
        this.form = res.data.content;
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: '工单查看' })
        );
        orderCacheAddCache(res.data.content.code);
        this.backPart();
        this.toggleSelection("formingTable", this.form.formings);
        // 部件名称回显
        this.backValShow();
        this.initPrintMachine();
        this.backProdType();


        this.isOpenBtn = {
          review: false,
          save: true
        }
      } else {
        this.saveable = false;
        this.form.parts.forEach((ele, index) => {
          this.$set(ele, "id", index.toString());
        });
        this.backPart();
        // this.form.businessType = type
      }
      this.form.parts.forEach((item) => {
        if (item.printDtos) {
          item.printDtos.forEach((it) => {
            this.queryMachine(it);
          });
        }
        if (item.prepressDtos) {
          item.prepressDtos.forEach((it) => {
            this.preMachineSelectVisible(true, it);
          });
        }
      });
      this.saveable = false;
    },

    partNameClear(row) {
      row.partId = null;
    },

    // 更新工单
    async updateWorkSheet() {
      let allPasteupType = false; // 拼版是否有空
      this.form.parts.forEach((item) => {
        if (!item.pasteupType) {
          allPasteupType = true;
        }
      });
      if (allPasteupType) {
        this.$message.warning("请填写拼版策略");
        this.saveable = false;
        return;
      }
      this.form.materials.forEach((item) => {
        if (!item.planNumber || item.planNumber == "NaN") {
          item.planNumber = null;
        }
      });
      // 更新清用料部件名称id还需要判断这个id对应的部件是否为新增
      this.form.materials.forEach((item) => {
        const part = this.form.parts.find((ele) => {
          return ele.id === item.partId;
        });
        if (part) {
          if (part.isNew) {
            item.partId = null;
          }
        }
      });
      // 清除部件id
      this.form.parts.forEach((item) => {
        if (item.isNew) {
          item.id = null;
        }
      });
      // 清用料id
      this.form.materials.forEach((item) => {
        if (item.isNew) {
          item.id = null;
        }
      });
      if (this.form.prodSpec) {
        const prodSpec = this.form.prodSpec;
        const slist = prodSpec.split("*");
        this.form.prodLength = slist[0] || 0;
        this.form.prodWidth = slist[1] || 0;
        this.form.prodHeight = 0;
        if (slist.length > 2) {
          this.form.prodHeight = slist[2];
        }
      }

      let res;

      if (this.isBom) {
        res = await crudBom.update(this.form);
      } else {
        res = await crudWork.updateWork(this.form);
      }

      // 停留在当前tab页
      let activeTabIndex = "";
      if (res.success) {
        this.$message({
          message: "保存成功！",
          type: "success",
          duration: 600,
        });
        // this.$message.success("保存成功！");
        console.log(this.form, "form");
        activeTabIndex = this.form.parts.findIndex(
          (item) => item.id == this.activeTabVal
        );
        this.saveable = false;
        this.form = res.data.content;
        orderCacheDeleteCache(this.form.code)
        setTimeout(() => {
          this.$store.dispatch(
            "tagsView/updateVisitedView",
            Object.assign({}, this.$route, { title: '工单查看' })
          );
        }, 0)
        this.toggleSelection("formingTable", this.form.formings);
        this.backProdType();
        this.backPart();
        this.initPrintMachine();
        // 部件名称回显
        this.backValShow();
      }
      this.form.parts.forEach((item) => {
        if (item.printDtos) {
          item.printDtos.forEach((it) => {
            this.queryMachine(it);
          });
        }
        if (item.prepressDtos) {
          item.prepressDtos.forEach((it) => {
            this.preMachineSelectVisible(true, it);
          });
        }
      });
      this.saveable = false;


      this.isOpenBtn = {
        review: false,
        save: true
      }
      this.editable = false


      if (activeTabIndex < 0) {
        this.activeTabVal = this.form.parts[this.form.parts.length - 1].id;
      } else {
        this.activeTabVal = this.form.parts[activeTabIndex].id;
      }
      this.clickTab(this.activeTabVal);
    },

    // 启动新增时清空表单
    clearSheet() {
      this.currentTab = {
        zhang: 1,
      };
      Object.keys(this.form).forEach((key) => {
        if (Array.isArray(this.form[key])) {
          this.form[key] = [];
        } else {
          this.form[key] = null;
        }
      });
      if (this.crud.props) {
        this.form.businessType = this.crud.props.businessType;
      }
    },

    // 接收工艺
    finishProcessSelect(list) {

      // 复选框要有默认值false,否则无法勾选
      let groupType = {}
      if (this.groupType == 'ALL') {
        //全选
        groupType = {
          'PREPRESS': [],
          'CUTTING': [],
          'PRINT': [],
          'POSTPRINT': [],
          'FORMING': []
        }
      } else {
        //单选
        groupType = {
          [this.groupType]: []
        }
      }

      list.forEach((item) => {
        if (item.groupType !== "PREPRESS" || item.groupType !== "PRINT") {
          // 如果原先传入数据有值，则不改变，新增数据无值，赋予默认值false
          item.hasOwnProperty("prod") ? "" : this.$set(item, "prod", true);
        }
        if (item.groupType !== "FORMING") {
          item.qc ? "" : this.$set(item, "qc", false);
        }

        if (item.groupType === "PRINT") {
          this.$set(item, "machColor", 0);
        }
        item.times = excuteResult(item.times);
        this.loadProcessMachineOptions(item);
        Object.keys(groupType).forEach(key => {
          if (item.workGroup === key) {
            groupType[key].push(item)
          }
        })
      });

      Object.keys(groupType).forEach(key => {
        switch (key) {
          case "PREPRESS":
            this.$set(this.currentTab, "prepressDtos", [...groupType[key]]);
            break;
          case "PRINT":
            this.$set(this.currentTab, "printDtos", [...groupType[key]])
            break;
          case "POSTPRINT":
            this.$set(this.currentTab, "afterDtos", [...groupType[key]])
            break;
          case "FORMING":
            this.$set(this.form, "formings", [...groupType[key]]);
            break;
        }
      })


      this.groupType = ''
      this.tableCheckFunction(this.currentTab);
      this.toggleSelection("formingTable", this.form.formings);
      this.$forceUpdate();
      if (this.currentTab.pasteupType == "NONE") {
        this.$nextTick(() => {
          this.currentTab.prepressDtos.forEach((item) => {
            this.$refs["processTable"].toggleRowSelection(item, false);
          });
        });
      }
      this.backRelevanceProcessName();
    },

    initAfterFilterSpcColors() {
      this.newSpcColor = "";
      this.spcColorQuery("");
    },

    // 正面印色专色搜索
    spcColorQuery(val) {
      const map = new Map();
      for (const item of this.spcColorsCopy) {
        map.set(item.id, item);
      }
      this.spcColorsCopy = [...map.values()];
      this.spcColors = this.spcColorsCopy;
      if (val) {
        this.spcColors = this.spcColors.filter((item) =>
          item.name.includes(val)
        );
      }
    },

    // 自定义添加专色
    addOption(row, type) {
      if (this.newSpcColor === "") {
        return;
      } else {
        const obj = this.spcColors.find((item) => {
          return item.name === this.newSpcColor;
        });
        if (obj) {
          this.colorRepeat = true;
          setTimeout(() => {
            this.colorRepeat = false;
          }, 1500);
        } else {
          this.spcColors.unshift({
            id: this.newSpcColor,
            name: this.newSpcColor,
          });
          this.spcColorsCopy.unshift({
            id: this.newSpcColor,
            name: this.newSpcColor,
          });
          if (type === "frontSc") {
            row.frontSc.push(this.newSpcColor);
          }
          if (type === "backSc") {
            row.backSc.push(this.newSpcColor);
          }
        }
      }
      this.newSpcColor = "";
      const map = new Map();
      for (const item of this.spcColors) {
        map.set(item.id, item);
      }
      this.spcColors = [...map.values()];
      this.spcColorQuery("");
      console.log(row, "添加专色123");
    },

    // 添加部件
    showAddPart() {
      if (this.form.modelId !== null && this.form.modelId !== "") {
        modelOption.queryById(this.form.modelId).then((res) => {
          if (res.success) {
            // 这里直接存储查询获得的产品建模数据
            this.prodModel = res.data.content;
            // 添加“新的部件”对象--只加一遍
            this.prodModel.parts.unshift(newPart);
            this.prodModel.processes.forEach((item) => {
              this.$set(item, "qc", false);
              this.$set(item, "out", false);
              this.$set(item, "prod", true);
            });
          }
        });
      }
    },

    // 纸芯类型
    paperModleChange() {
      this.getPaperType();
    },

    // 成品类型选择更换时更换成型表格中的数据
    prodModleChange(val) {
      val
        ? ((this.form.modelId = val.id), (this.form.modelName = val.name))
        : "";
      if (this.form.modelId !== null && this.form.modelId !== "") {
        modelOption.queryById(this.form.modelId).then((res) => {
          if (res.success) {
            // 这里直接存储查询获得的产品建模数据
            this.prodModel = res.data.content;
            // 添加“新的部件”对象--只加一遍
            this.prodModel.parts.unshift(newPart);
            this.prodModel.processes.forEach((item) => {
              this.$set(item, "qc", false);
              this.$set(item, "out", false);
              this.$set(item, "prod", true);
              item.id = null
            });
            this.form.formings = [...this.prodModel.processes];
            this.toggleSelection("formingTable", this.form.formings);
          }
        });
      }
    },

    /*  tabs标签页--tabFunction */
    // 上传
    uploadFile() {
      if (!this.form.id) {
        return this.$message({
          message: "工单未保存不能上传",
          type: "warning",
        });
      }
      this.workSheet.workId = this.form.id;
      this.workSheet.code = this.form.code;
      this.workSheet.prodName = this.form.prodName;
      this.workSheet.customerName = this.form.customerName;
      this.workSheet.partName = this.currentTab.name;
      const parts = [];
      this.form.parts.forEach((part) => {
        const obj = {
          id: part.id,
          name: part.name,
          formState: this.form.state,
        };
        parts.push(obj);
      });
      // console.log(this.workSheet,7777);
      if (parts.length < 1) {
        this.$message.warning("请先添加部件!");
        return;
      }
      this.$set(this.workSheet, "parts", parts);
      this.$set(this.workSheet, "module", "worksheet");
      this.$refs.fileform.openDialog();
    },

    // 复制部件
    partCopy() {
      if (!this.editable) return;
      if (this.form.parts.length > 0) {
        console.log("this.currentTab", this.currentTab);
        if (
          this.currentTab.pricingPrepressDtoList &&
          this.currentTab.pricingPrepressDtoList.length
        ) {
          // 印前
          this.currentTab.pricingPrepressDtoList.forEach((i) => {
            if (i.sop) {
              i.sop = i.sop.toString();
            }
          });
        }

        if (
          this.currentTab.pricingPrintDtoList &&
          this.currentTab.pricingPrintDtoList.length
        ) {
          // 印刷
          this.currentTab.pricingPrintDtoList.forEach((i) => {
            if (i.sop) {
              i.sop = i.sop.toString();
            }
          });
        }

        if (
          this.currentTab.pricingAfterDtoList &&
          this.currentTab.pricingAfterDtoList.length
        ) {
          // 印后
          this.currentTab.pricingAfterDtoList.forEach((i) => {
            if (i.sop) {
              i.sop = i.sop.toString();
            }
          });
        }

        if (this.currentTab.cutSop && this.currentTab.cutSop.length) {
          this.currentTab.cutSop.forEach((i) => {
            if (i.sop) {
              i.sop = i.sop.toString();
            }
          });
        }

        workOption.copyPart(this.currentTab).then((res) => {
          if (res.success) {
            const copyPart = res.data.content;
            copyPart.id = this.form.parts.length + 1 + "";
            // 给新增的部件添加临时字段，用于清空id时做判断该部件是否为当前操作时新增的
            this.$set(copyPart, "isNew", true);
            this.form.parts = this.form.parts.concat(copyPart);
            this.backPart();
            this.initPrintMachine();

            this.clickTab(this.form.parts[this.form.parts.length - 1].id);
          }
        });
      } else {
        this.$message.error("当前无部件..");
      }
    },

    // 删除部件
    async removeTab(targetName) {
      const tabList = this.form.parts;
      let activeTabVal = this.activeTabVal;
      const delobj = tabList.find((item) => item.id === targetName);

      const res = await this.$confirm(
        `是否确认删除当前部件：${delobj.name}`,
        "提示",
        {
          distinguishCancelAndClose: true,
          confirmButtonText: "确定",
          cancelButtonText: "取消",
        }
      );
      if (res !== "confirm") {
        return;
      }
      // 只有老部件
      if (!("isNew" in delobj)) {
        this.$set(this.form, 'removeParts', [...this.form.removeParts, delobj.id])
      }

      if (activeTabVal === targetName) {
        tabList.forEach((tab, index) => {
          if (tab.id === targetName) {
            const nextTab = tabList[index + 1] || tabList[index - 1];
            if (nextTab) {
              activeTabVal = nextTab.id;
            }
          }
        });
      }
      this.activeTabVal = activeTabVal;
      this.form.parts = tabList.filter((tab) => tab.id !== targetName);
      this.currentTab = tabList.find((item) => {
        return item.id === activeTabVal;
      });
      if (this.form.parts.length === 0) {
        this.currentTab = {
          zhang: 1,
        };
      }
      this.queryCutPaperType();
      this.form.materials = this.form.materials.filter(
        (item) => item.partId !== delobj.id
      );
      this.tableCheckFunction(this.currentTab);
    },

    // 点击tab切换印前、裁切、印刷、印后的表格数据
    clickTab(tab, item) {
      const tabObj = this.form.parts.find((item) => {
        // return item.id === tab.name
        return item.id === tab;
      });
      console.log(tabObj, "tabObjtabObj");
      this.activeTabVal = tabObj.id;
      if (tabObj.pasteupType == "NONE") {
        tabObj.prepressDtos.forEach((item) => {
          item.prod = false;
        });
      }
      this.currentTab = tabObj;
      this.queryCutPaperType();
      this.tableCheckFunction(tabObj);
      this.initGoldList();
      this.initDieList();
      this.backUnionPrs();


      this.currentTab.printDtos.forEach((it) => {
        this.queryMachine(it);
      });

    },
    // 点击行切换工艺
    onPartRowClick(row) {
      if (row && row.id) {
        this.clickTab(row.id);
      }
    },

    // 部件三个表格复选框勾选事件
    tableCheckFunction(part) {
      console.log(part, "$$$4");
      if (this.currentTab.pasteupType !== "NONE") {
        this.toggleSelection("processTable", part.prepressDtos);
        this.toggleSelection("printTable", part.printDtos);
      }
      this.toggleSelection("afterTable", part.afterDtos);
      this.toggleSelection("formingTable", this.form.formings);
    },

    // 确定增加哪些部件通过selected标识筛选
    sureAddPart() {
      const list = this.prodModel.parts.filter((item) => {
        return item.selected;
      });
      const ids = list.map(item => item.id)
      // 获取接口转换部件数据
      workOption.modelToPart(ids).then((res) => {
        if (res.success) {
          const newParts = res.data.content;
          newParts.forEach((item) => {
            const index = this.form.parts && this.form.parts.length ? ++this.form.parts.length + "" : ++this.tabIndex + "";
            item.id = index; // 临时id ，tab定位用,保存时要清空
            if (!item.zhang || item.zhang == "" || item.zhang == null) {
              item.zhang = 1;
            }
            // 给新增的部件添加临时字段，用于清空id时做判断该部件是否为当前操作时新增的
            this.$set(item, "isNew", true);
            // 新增部件时  制版方式默认为制版列表的第一位
            if (this.plateType.length < 1) {
              workOption.getPlateType().then((res) => {
                if (res.success) {
                  this.plateType = res.data.content;
                  this.$set(item, "plateId", this.plateType[0].id);
                }
              });
            } else {
              this.$set(item, "plateId", this.plateType[0].id);
            }
          });
          if (!this.form.parts) {
            this.$set(this.form, "parts", newParts);
          } else {
            this.form.parts.push(...newParts)
            // 过滤null
            this.form.parts = this.form.parts.filter(item => item)
          }
          this.activeTabVal = this.form.parts[this.form.parts.length - 1].id;
          const tabObj = this.form.parts.find((item) => {
            return item.id === this.activeTabVal;
          });
          newParts.forEach((ele) => {
            if (this.form.prodNumber !== null && this.form.prodNumber !== "") {
              ele.productNumber = this.form.prodNumber;
            } else {
              tabObj.productNumber = 0;
            }
          });
          // 凹印工单印前赋值 联拼数和套数都设默认值1
          if (this.form.businessType == "GRAVURE") {
            tabObj.prepressDtos[0].comboNumber = 1;
            this.$nextTick(() => {
              tabObj.prepressDtos.forEach((item) => {
                item.prod = false;
                this.$refs["processTable"].toggleRowSelection(item, false);
              });
            });
          }
          if (this.form.businessType === "WATERMARK") {
            tabObj.cutOrCorr = 1;
          } else {
            tabObj.cutOrCorr = 0;
          }
          this.currentTab = tabObj;
          this.tableCheckFunction(tabObj);


          // 修改，补单点击后不调用
          if (!this.modifyOrReplace) {
            const copyForm = JSON.parse(JSON.stringify(this.form))
            copyForm.parts.forEach((item) => {
              if (item.isNew) {
                item.id = null;
              }
            });
            copyForm.materials.forEach((item) => {
              if (item.isNew) {
                item.id = null;
              }
            });
            workOption.partConfirmUpdate(copyForm).then(res => {
              if (res.success) {
                this.form = res.data.content;
                this.form.parts.forEach((item) => {
                  if (item.prepressDtos) {
                    item.prepressDtos.forEach((it) => {
                      this.loadProcessMachineOptions(it);
                    });
                  }
                  if (item.printDtos) {
                    item.printDtos.forEach((it) => {
                      this.loadProcessMachineOptions(it);
                    });
                  }
                  if (item.afterDtos) {
                    item.afterDtos.forEach((it) => {
                      this.loadProcessMachineOptions(it);
                    });
                  }
                });
                if (this.form.formings) {
                  this.form.formings.forEach((it) => {
                    this.loadProcessMachineOptions(it);
                  });
                }
                // 用料切纸设备默认取第一个切纸设备
                this.applyDefaultCutMachine();
                this.getProductType();
                this.backProdType();
                this.backPart();
                this.backValShow();
                this.backRelevanceProcessName();
                this.initPrintMachine();
              }
            })
          }

        }
      });
      this.popoverVisible = false;
    },

    // 选中的显示‘√’符号
    partCheck(item) {
      item.selected
        ? (item.selected = !item.selected)
        : this.$set(item, "selected", true);
    },

    /* 用料--function */
    // 单选表格--用于单行删除
    handleCurrentChange(row, index) {
      if (row) {
        this.currentMatId = row.id;
      }
    },

    cellClickMaterials(row, index) {
      this.cellClickMaterialsId = row.id;
    },

    partRowStyleMaterials({ row }) {
      if (row.id == this.currentTab.id) {
        return {
          "background-color": "#c7e0f7",
        };
      }
    },

    rowStyleMaterials({ row }) {
      if (row.partName == this.currentTab.name) {
        return {
          "background-color": "#c7e0f7",
        };
      }
    },

    // 单选表格--用于瓦楞单行删除
    handleCurrentCorrugation(row) {
      if (row) {
        this.currentCorrugationId = row.sort;
      }
    },

    /**
     * 用于子组件调用，接收返回的物料信息
     * data 弹框内物料选中信息
     * index 当前用料索引
     * tableName 标识符 只有上帝知道做什么
     * row 当前用料选中行
     * type 只有上帝知道做什么
     * partId 部件id
     * materialType 弹窗内选中的树状数据
     */
    async getSelectMaterial(
      data,
      index,
      tableName,
      row,
      type,
      partId,
      materialType
    ) {
      let [filterCurrentTab] = this.form.parts.filter((item) => {
        if (type === "瓦楞") {
          // type是根据 外部传入
          return item.name === this.currentTab.name;
        } else {
          return item.name === row.partName;
        }
      });

      if (!filterCurrentTab) {
        filterCurrentTab = this.currentTab;
      }

      if (type) {
        const corrugation = filterCurrentTab.corrugationDetails[index];
        this.$set(corrugation, "size", data.size);
        this.$set(corrugation, "materialName", data.name);
        this.$set(corrugation, "kg", data.weight);
        this.$set(corrugation, "materialId", data.id);
        this.$set(
          corrugation,
          "usedKg",
          (
            Number(filterCurrentTab.corrugationNumber) *
            Number(corrugation.kg) *
            Number(filterCurrentTab.corrugationSize.split("*")[0]) *
            Number(filterCurrentTab.corrugationSize.split("*")[1]) *
            Number(corrugation.shrinkageThan) *
            0.000000001
          ).toFixed(2)
        );
        return;
      }
      const obj = this.form.materials[index];
      if (row.workMaterial === "PAPER") {
        if (this.material_sys_long != "" && this.material_sys_width != "") {
          let long =
            Number(filterCurrentTab.materialLength) +
            Number(this.material_sys_long);
          let width =
            Number(filterCurrentTab.materialWidth) +
            Number(this.material_sys_width);
          let materialSize = long + "*" + width;
          this.$set(obj, "materialSize", materialSize);
        } else {
          this.$set(obj, "materialSize", data.size);
        }
      } else if (row.workMaterial === "CORRUGATED") {
        const getProductRes = await getProduct();
        const getProductList = getProductRes.data.content;
        const dir = getProductList.find(
          (item) => item.key === "CORRUGATED_FIXED_DIRECTION"
        ).value;
        let rst = "";
        if (data.cutLength > 0 && data.cutWidth > 0) {
          const rl = excuteResult(
            filterCurrentTab.materialLength - Number(data.cutLength)
          );
          const rw = excuteResult(
            filterCurrentTab.materialWidth - Number(data.cutWidth)
          );
          if (Number(dir) === 1) {
            rst = rl + "*" + rw;
          } else {
            rst = rw + "*" + rl;
          }
        } else {
          const length = getProductList.find(
            (item) => item.key === "CORRUGATED_LENGTH"
          ).value;
          const width = getProductList.find(
            (item) => item.key === "CORRUGATED_WIDTH"
          ).value;
          const rl = excuteResult(
            filterCurrentTab.materialLength - Number(length)
          );
          const rw = excuteResult(
            filterCurrentTab.materialWidth - Number(width)
          );
          if (dir === 1) {
            rst = rl + "*" + rw;
          } else {
            rst = rw + "*" + rl;
          }
        }
        this.$set(obj, "materialSize", rst);
      } else {
        this.$set(obj, "materialSize", data.size);
      }

      if (
        row.workMaterial === "PAPER" &&
        data.unit &&
        (data.unit.indexOf("公斤") != -1 ||
          data.unit.indexOf("KG") != -1 ||
          data.unit.indexOf("kg") != -1 ||
          data.unit.indexOf("千克") != -1)
      ) {
        this.$set(obj, "weight", data.weight);
        let size = data.size;
        if (data.size.indexOf("*") !== -1) {
          size =
            Math.abs(Number(data.size.split("*")[0])) *
            Math.abs(Number(data.size.split("*")[1]));
        }
      }

      // 辅料
      if (row.workMaterial === "ACCESSORIES") {
        materialTypeGet(data.typeId).then((res) => {
          if (res.success) {
            this.$nextTick(() => {
              this.$set(obj, "changesLoss", res.data.content.changesLoss);
              this.$set(obj, "fixedPutLoss", res.data.content.fixedPutLoss);
              this.$set(obj, "eachUnitNum", 1);
              this.$set(obj, "eachUse", 1);
            });
          }
        });
      }
      this.$set(obj, "materialId", data.id);
      this.$set(obj, "materialName", data.name);
      this.$set(obj, "materialUnit", data.unit);
      this.$set(obj, "inPurchase", data.inPurchase);
      this.$set(obj, "thickness", data.thickness);

      this.$set(obj, "conversionUnit", data.conversionUnit);
      this.$set(obj, "conversionFactor", data.conversionFactor);

    },

    // 打开物料选择弹窗
    openMaterialDialog(row, index) {
      if (
        (!this.editable && !this.showChangeWorkMaterial) || (!row.workMaterial ||
          row.workMaterial === "" ||
          !row.partName ||
          row.partName === "") &&
        row.workMaterial !== "ACCESSORIES" &&
        row.workMaterial !== "配件"
      ) {
        return;
      }

      this.matDialogVisible = true;
      this.isShowOnlyProduct = false
      this.materialTtype = []
      this.whichMaterialSelet = 2
      this.formMaterialSelectRow = { ...row, selectIndex: index }
    },

    // 获取物料项目类型
    queryWorkMate() {
      queryWorkMate().then((res) => {
        if (res.success) {
          this.matType = EnumToArray(res.data);
        }
      });
    },

    // 用料新增项
    addMatrialItem() {
      if (this.form.state == "REVIEWED") {
        return;
      }
      const obj = {
        ...material,
        partId: this.currentTab.id,
        partName: this.currentTab.name,
        workMaterial: 'PAPER',
        paperCut: true
      };
      // 切纸设备默认取第一个切纸设备
      if (this.cutMach && this.cutMach.length > 0 && !obj.machineId) {
        obj.machineId = this.cutMach[0].value;
      }
      this.$set(obj, "showChangeWorkMaterial", !!this.showChangeWorkMaterial);
      obj.id = ++this.idx;
      this.$set(obj, "isNew", true);
      if (!this.form.materials) {
        const list = [];
        this.$set(this.form, "materials", list);
      }
      this.form.materials.push(obj);
    },

    // 删除用料项
    delMatrialItem() {
      // 当变更用料点击时，用料删除禁用。
      // if(this.showChangeWorkMaterial  ){
      //   return
      // }
      console.log("this.form.state", this.form.state);
      if (this.form.state == "REVIEWED") {
        return;
      }
      this.$refs.matTable.setCurrentRow();
      console.log("this.form.materials", this.form.materials);
      this.form.materials = this.form.materials.filter((item) => {
        if (this.showChangeWorkMaterial && item.id === this.currentMatId) {
          this.workMaterials.push(item);
        }
        return item.id !== this.currentMatId;
      });
      this.currentMatId = null;
    },

    /* 用料--end */

    // 印机选择框下拉触发回调
    machineSelectVisible(row) {
      if (row) {
        if (this.form.businessType === "GRAVURE") {
          // 凹印印刷机
          this.queryGravureByProcessId(row);
        } else {
          this.queryMachine(row);
        }
      }
    },
    machineObjChange(row, value) {
      if (row.machineObj) {
        row.machineId = value.id
      }
    },
    // 印后设备
    changeAfterMachine(row, e) {
      this.$set(row, "machineId", e);
    },

    // 印后印机选择框下拉触发回调
    afterMachineSelectVisible(visible, row) {
      if (visible && row) {
        this.queryAfterMachine(row);
      }
    },

    //印前设备 根据工艺id查询设备
    preMachineSelectVisible(type, row) {
      if (type) {
        if (row && row.processId) {
          crudWork.getProcessMachine(row.processId).then((res) => {
            if (res.success) {
              this.$set(row, "machines", res.data.content);
            }
          });
        }
      }
    },
    loadProcessMachineOptions(item) {
      const workGroup = item.workGroup || item.groupType;
      if (item.defaultMachineId && !item.machineId) {
        this.$set(item, "machineId", item.defaultMachineId);
      }
      if ((workGroup === "POSTPRINT" || workGroup === "FORMING") && item.machineId && !item.machineName) {
        this.$set(item, "machineName", item.machineId);
      }
      if (workGroup === "PREPRESS") {
        this.preMachineSelectVisible(true, item);
        return;
      }
      if (workGroup === "PRINT") {
        const machineRequest = item.processTypeId
          ? queryByProcessTypeId(item.processTypeId)
          : item.processId
            ? queryAfterMachine(item.processId)
            : null;
        if (!machineRequest) {
          return;
        }
        machineRequest.then((res) => {
          if (res.success) {
            const machines = (res.data && res.data.content) ? res.data.content : res.data || [];
            this.$set(item, "currentMachines", machines);
            this.equipment = machines;
            if (item.machineId) {
              const mach = machines.find(m => m.id === item.machineId);
              if (mach) {
                this.$set(item, "machineObj", mach);
                this.$set(item, "machineId", mach.id);
                this.onPrintMachineChange(item);
              }
            }
            if (item.machineId && machines.length === 0) {
              queryByMachineId(item.machineId).then((machRes) => {
                if (machRes && machRes.success) {
                  const machine = (machRes.data && machRes.data.content) ? machRes.data.content : machRes.data;
                  if (machine && machine.id) {
                    this.$set(item, "currentMachines", [machine]);
                    this.$set(item, "machineObj", machine);
                    this.$set(item, "machineId", machine.id);
                    this.onPrintMachineChange(item);
                  }
                }
              });
            }
          }
        });
        return;
      }
      if (workGroup === "POSTPRINT") {
        this.queryAfterMachine(item);
        return;
      }
      if (workGroup === "FORMING") {
        this.queryFormMach(item);
      }
    },

    // 印刷部分机器选择变化(用于machineObj)  咬口赋值
    onPrintMachineChange(row) {
      // 当使用了value-key="id",需要从currentMachines中查找完整对象
      if (row && row.machineObj) {
        // 同步 machineId
        this.$set(row, "machineId", row.machineObj.id);

        if (row.currentMachines && row.currentMachines.length > 0) {
          // row.machineObj此时被Vue更新为完整对象(因为v-model绑定)
          const selectedMachine = row.currentMachines.find(m => m.id === row.machineObj.id);
          if (selectedMachine && selectedMachine.plateBite) {
            this.$set(row, "plateBite", selectedMachine.plateBite);
          }

          // 将设备的板材尺寸(plateSpec)带入到印前的印版尺寸(printPlateSpec)
          if (selectedMachine && selectedMachine.plateSpec) {
            // 查找当前部件的第一条印前数据
            if (this.currentTab && this.currentTab.prepressDtos && this.currentTab.prepressDtos.length > 0) {
              const firstPrepressData = this.currentTab.prepressDtos[0];
              this.$set(firstPrepressData, "printPlateSpec", selectedMachine.plateSpec);
            }
          }
        }
      } else if (!row.machineObj) {
        // 清空选择时,也清空 machineId
        this.$set(row, "machineId", "");
      }
    },

    //获取切纸设备
    getCutMachine() {
      crudWork.workCutMachine().then((res) => {
        if (res.success) {
          this.cutMachines = res.data.content;
        }
      });
    },

    // 成型设备
    changeformMachine(row, e) {
      this.$set(row, "machineId", e);
    },

    // 成型印机选择框下拉触发回调
    formMachineSelectVisible(visible, row) {
      if (visible && row) {
        this.queryFormMach(row);
      }
    },

    // 查询印机
    queryMachine(row) {
      if (row && row.processId) {
        queryAfterMachine(row.processId).then((res) => {
          if (res.success) {
            this.$set(row, "currentMachines", res.data.content);
            this.equipment = res.data.content;
          }
        });
      }
    },

    // 查询凹印印刷机
    queryGravureByProcessId(row) {
      if (row && row.processId) {
        queryGravureByProcessId(row.processId).then((res) => {
          if (res.success) {
            this.$set(row, "currentMachines", res.data.content);
            this.equipment = res.data.content;
          }
        });
      }
    },

    // 查询印后设备
    queryAfterMachine(row) {
      if (row && row.processTypeId) {
        queryByProcessTypeId(row.processTypeId).then((res) => {
          if (res.success) {
            const machines = (res.data && res.data.content) ? res.data.content : res.data || [];
            this.$set(row, "workAfterMachines", machines);
          }
        });
      } else if (row && row.processId) {
        queryAfterMachine(row.processId).then((res) => {
          if (res.success) {
            const machines = (res.data && res.data.content) ? res.data.content : res.data || [];
            this.$set(row, "workAfterMachines", machines);
          }
        });
      }
    },

    // 查询成型设备
    queryFormMach(row) {
      if (row && row.processTypeId) {
        queryByProcessTypeId(row.processTypeId).then((res) => {
          if (res.success) {
            const machines = (res.data && res.data.content) ? res.data.content : res.data || [];
            this.$set(row, "workFormMachines", machines);
          }
        });
      } else if (row && row.processId) {
        queryAfterMachine(row.processId).then((res) => {
          if (res.success) {
            const machines = (res.data && res.data.content) ? res.data.content : res.data || [];
            this.$set(row, "workFormMachines", machines);
          }
        });
      }
    },

    // 裁切纸张类型选值变化
    cutPaperChange(obj) {
      this.currentTab.paperWeight = obj.weight;
      this.currentTab.paper = obj.materialType;
      this.currentTab.paperId = obj.materialTypeId;
    },

    weightQuery(val) {
      this.currentTab.cutPaperType = val;
      const arr = this.currentPartPapers.filter((item) =>
        item.label.includes(val)
      );
      this.currentPartPapers = arr;
    },

    // 裁切纸张类型下拉框触发回调
    paperSelectVisible(e) {
      if (e) {
        this.queryCutPaperType();
      }
    },

    // 查询裁切纸张类型
    async queryCutPaperType() {
      let modelPartId = "";
      if (!this.currentTab.modelPartId) {
        modelPartId = 0;
      } else {
        modelPartId = this.currentTab.modelPartId;
      }
      // !this.currentTab.modelPartId ?
      //      (modelPartId = 0) :
      //      (modelPartId = this.currentTab.modelPartId)
      const res = await matrialOption.getPartPaper(modelPartId);
      if (res.success) {
        const list = res.data.content;
        list.forEach((item) => {
          const label = item.weight + "g" + item.materialType;
          this.$set(item, "label", label);
        });
        this.currentPartPapers = list;
      }
    },

    // 获取拼版策略
    queryPasteupType() {
      workOption.getPastUp().then((res) => {
        if (res.success) {
          console.log("获取拼版策略", res.data);
          this.pasteupType = EnumToArray(res.data);
        }
      });
    },

    // 获取联机工艺
    async getUnionPrs() {
      const res = await queryUnionPrsc();
      if (res.success) {
        this.unionPrs = res.data.content;
      }
    },

    // 获取制版方式
    queryPlateType() {
      workOption.getPlateType().then((res) => {
        if (res.success) {
          console.log("获取制版方式", res.data.content);
          this.plateType = res.data.content;
        }
      });
    },

    // 制版方式变更处理
    onPlateTypeChange(row, plateId) {
      const selectedPlate = this.plateType.find(item => item.id === plateId);
      if (selectedPlate) {
        this.$set(row, 'plateType', selectedPlate.name);
      }
    },

    // 拼版策略变更处理：正反印默认套数2，其余策略（单面、左右翻、天地翻、不印）默认套数1
    onPasteupTypeChange(row, val) {
      // DOUBLE = 正反印 → 默认套数 2；其余策略 → 默认套数 1
      const defaultSetNumber = val === 'DOUBLE' ? 2 : 1;
      if (row.prepressDtos && row.prepressDtos.length > 0) {
        row.prepressDtos.forEach(item => {
          this.$set(item, 'setNumber', defaultSetNumber);
        });
      }
    },

    // 成品类型下拉框出现回调
    queryProductType(e) {
      if (e) {
        console.log("成品类型下拉框出现回调", e);
        this.getProductType();
      }
    },

    // 纸芯类型下拉框出现回调
    queryPaperType(e) {
      if (e) {
        console.log("纸芯类型下拉框出现回调", e);
        this.getPaperType();
      }
    },

    // 获取成品类型
    getProductType() {
      console.log(this.form, 'this.form')
      workOption.getProductType(this.form.businessType).then((res) => {
        this.productType = res.data.content;
      });
    },

    getPaperType() {
      workOption.getPaperType().then((res) => {
        this.paperType = res.data.content;
      });
    },

    // 印刷标准下拉框出现回调
    queryPrintRule(e) {
      if (e) {
        this.getPrintRule();
      }
    },
    // 获取印刷标准
    getPrintRule() {
      workOption.getPrintRule().then((res) => {
        this.printRule = res.data.content;
      });
    },

    // 来稿方式下拉框出现回调
    queryManuScript(e) {
      if (e) {
        this.getManuScript();
      }
    },
    // 获取来稿方式
    getManuScript() {
      workOption.getManuScript().then((res) => {
        this.manuscript = res.data.content;
      });
    },

    // 打样方式下拉框出现回调
    queryProofing(e) {
      if (e) {
        this.getProofing();
      }
    },
    // 获取打样方式
    getProofing() {
      workOption.getProofing().then((res) => {
        this.proofing = res.data.content;
      });
    },

    // 工单类型下拉框出现回调
    queryWorkType(e) {
      if (e) {
        this.getWorkType();
      }
    },
    // 获取工单类型
    getWorkType() {
      workOption.getWorkType().then((res) => {
        this.workType = res.data.content;
      });
    },

    // 包装方式下拉框出现回调
    queryPackType(e) {
      if (e) {
        this.getPackType();
      }
    },

    // 获取包装方式
    getPackType() {
      workOption.getPackType().then((res) => {
        this.packType = res.data.content;
      });
    },

    // 质量级别下拉框出现回调
    queryQcLevel(e) {
      if (e) {
        this.getPackType();
      }
    },

    // 获取包装方式
    getQcLevel() {
      workOption.getQcLevel().then((res) => {
        this.qcLevel = res.data.content;
      });
    },

    // 选择客户弹窗
    openCusSelecter() {
      if (this.editable) {
        this.showCuser = true;
        this.$refs.cuser.openDialog();
      }
    },

    // 选择档案弹窗
    openArchiveDialog(val, recordLocation, row) {
      if (!this.editable) return;
      this.recordLocation = recordLocation;

      if (recordLocation !== 1) {
        this.archiveIsSelect = true;
      }

      this.prepressRow = row

      // 资料袋号
      if (recordLocation == 1) {
        if (this.form.workBagCodes) {
          this.$refs.archser.openDialog({
            blurry: this.form.workBagCodes,
            type: val.type
          });
        } else {
          this.$refs.archser.openDialog({
            blurry: "",
            type: val.type
          });
        }
      }

      if (recordLocation == 2) {
        // 正版号选择
        if (row.frontArchiveCodes) {
          this.$refs.archser.openDialog({
            blurry: row.frontArchiveCodes,
            type: val.type
          });
        } else {
          this.$refs.archser.openDialog({
            blurry: "",
            type: val.type
          });
        }
      }
      if (recordLocation == 3) {
        // 背版号选择
        if (row.backArchiveCodes) {
          this.$refs.archser.openDialog({
            blurry: row.backArchiveCodes,
            type: val.type
          });
        } else {
          this.$refs.archser.openDialog({
            blurry: "",
            type: val.type
          });
        }
      }
    },
    clearArchive(row, type) {
      if (!this.editable) return;
      if (type == 1) {
        row.frontArchiveCodes = ''
        row.frontArchiveIds = []
      } else {
        row.backArchiveCodes = ''
        row.backArchiveIds = []
      }
    },
    // 添加档案
    addArchiveDialog(recordLocation, eFormType) {
      this.recordLocation = Number(recordLocation);
      this.addArchiveDiag = true;
      this.customerIdProp = this.form.customerId;
      this.eFormType = eFormType;
    },

    // 工单打开档案弹窗
    openArchive() {
      this.$refs.archser.openDialog({
        flag: this.form.archiveType == 0 ? "新单" : "老单",
        archiveName: this.form.prodName,
        archiveCode: this.form.code,
        type: 0
      });
    },

    // 获取选择的档案
    getSelectArchive(ids, code, selectedRow) {
      switch (this.recordLocation) {
        case 1:
          this.$set(this.form, "workBag", ids);
          this.$set(this.form, "workBagCodes", code.toString());
          // this.form.workBag = ids;
          // this.form.workBagCodes = code.toString();
          break;
        case 2:
          //正版号
          if (this.prepressRow.frontArchiveIds) {
            this.$set(this.prepressRow, "frontArchiveIds", [
              ...this.prepressRow.frontArchiveIds,
              ...ids,
            ]);
          } else {
            this.$set(this.prepressRow, "frontArchiveIds", [...ids]);
          }
          if (this.prepressRow.frontArchiveCodes) {
            this.$set(
              this.prepressRow,
              "frontArchiveCodes",
              [this.prepressRow.frontArchiveCodes, ...code].toString()
            );
          } else {
            this.$set(
              this.prepressRow,
              "frontArchiveCodes",
              [...code].toString()
            );
          }
          break;
        case 3:
          //背版号
          if (this.prepressRow.backArchiveIds) {
            this.$set(this.prepressRow, "backArchiveIds", [
              ...this.prepressRow.backArchiveIds,
              ...ids,
            ]);
          } else {
            this.$set(this.prepressRow, "backArchiveIds", [...ids]);
          }

          if (this.prepressRow.backArchiveCodes) {
            this.$set(
              this.prepressRow,
              "backArchiveCodes",
              [this.prepressRow.backArchiveCodes, ...code].toString()
            );

          } else {
            this.$set(
              this.prepressRow,
              "backArchiveCodes",
              [...code].toString()
            );
          }
          break;
      }
    },

    // 接收手动添加的档案信息
    getAddArchiveDialog({ id, code }) {
      let front = false;
      let back = false;
      console.log(id, code);
      switch (this.recordLocation) {
        case 1:
          this.$set(this.form, "workBag", [id]);
          this.$set(this.form, "workBagCodes", [code].toString());
          // this.form.workBag = [id];
          // this.form.workBagCodes = [code].toString();
          console.log(this.form.workBag, "this.form.workBag");
          break;
        case 2:
          if (
            this.isObjectNull(this.currentTab.frontArchiveCodes || null) ===
            "[object Null]"
          ) {
            this.$set(this.currentTab, "frontArchiveCodes", code);
            // this.currentTab.frontArchiveCodes = code;
          } else {
            this.$set(
              this.currentTab,
              "frontArchiveCodes",
              [this.currentTab.frontArchiveCodes, code].toString()
            );
            // this.currentTab.frontArchiveCodes = [this.currentTab.frontArchiveCodes, code].toString();
          }
          if (
            this.isObjectNull(this.currentTab.frontArchiveIds || null) ===
            "[object Null]"
          ) {
            this.$set(this.currentTab, "frontArchiveIds", [id]);
            // this.currentTab.frontArchiveIds = [id];
          } else {
            this.$set(this.currentTab, "frontArchiveIds", [
              ...this.currentTab.frontArchiveIds,
              id,
            ]);
            // this.currentTab.frontArchiveIds = [...this.currentTab.frontArchiveIds, id];
          }
          break;
        case 3:
          if (
            this.isObjectNull(this.currentTab.backArchiveCodes || null) ===
            "[object Null]"
          ) {
            this.$set(this.currentTab, "backArchiveCodes", code);
            // this.currentTab.backArchiveCodes = code;
          } else {
            this.$set(
              this.currentTab,
              "backArchiveCodes",
              [this.currentTab.backArchiveCodes, code].toString()
            );
            // this.currentTab.backArchiveCodes = [this.currentTab.backArchiveCodes, code].toString();
          }
          if (
            this.isObjectNull(this.currentTab.backArchiveIds || null) ===
            "[object Null]"
          ) {
            this.$set(this.currentTab, "backArchiveIds", [id]);
            // this.currentTab.backArchiveIds = [id];
          } else {
            this.$set(this.currentTab, "backArchiveIds", [
              ...this.currentTab.backArchiveIds,
              id,
            ]);
            // this.currentTab.backArchiveIds = [...this.currentTab.backArchiveIds, id];
          }
          break;
      }
    },

    isObjectNull(val) {
      return Object.prototype.toString.call(val);
    },

    // 请求客户数据
    getCustomer() {
      const cusUrl = "/acl/combo/customerAll";
      initData(cusUrl).then((res) => {
        console.log("#$R#$$%^", res);
        if (res.success) {
          this.dieCustomers = JSON.parse(JSON.stringify(res.data.content));
        }
      });
    },


    // 请求切纸设备
    getCutMach() {
      const cusUrl = "/acl/combo/cutMach";
      initData(cusUrl).then((res) => {
        console.log("cutMach", res);
        if (res.success) {
          this.cutMach = JSON.parse(JSON.stringify(res.data.content));
        }
      });
    },

    // 用料默认取第一个切纸设备
    applyDefaultCutMachine() {
      if (this.cutMach && this.cutMach.length > 0 && this.form.materials) {
        this.form.materials.forEach(mat => {
          if (!mat.machineId) {
            this.$set(mat, "machineId", this.cutMach[0].value);
          }
        });
      }
    },


    // 获取组件选择的客户
    getSelectCustomer(customer) {
      this.selectedCustomer = customer;
      if (customer.defaultSaleManItem !== null) {
        this.form.businessMan = customer.defaultSaleManItem.username;
      }
      this.form.follower = customer.defaultFollower;
      this.form.customerName = customer.name;
      this.form.customerId = customer.id;
    },

    // 根据客户id查询业务员
    queryBusManById() {
      crudCustomer.getBusManByCusId(this.form.customerId).then((res) => {
        if (res.success) {
          this.businessManList = res.data.content;
        }
      });
    },

    // 根据客户id查询跟单员
    queryFowManById() {
      crudCustomer.getFowManByCusId(this.form.customerId).then((res) => {
        if (res.success) {
          this.flowManList = res.data.content;
        }
      });
    },

    selectOpen(row) {
      if (!this.editable) return
      this.selectMaterials = row
      this.isShowKaishu = true;
    },

    // 接收小料开数
    receiveSize(data) {
      if (data) {
        this.$set(this.selectMaterials, "openNumber", data.open);
        const size = data.size.split('*')
        this.$set(this.selectMaterials, "materialSpec", data.size);
        this.$set(this.selectMaterials, "materialLength", size[0]);
        this.$set(this.selectMaterials, "materialWidth", size[1] || '');

        const part = this.form.parts.find(item => item.id == this.selectMaterials.partId)
        if (part && this.selectMaterials.workMaterial == "PAPER") {
          part.materialLength = size[0]
          part.materialWidth = size[1]
        }
      }
      this.isShowKaishu = false;
    },

    // 获取文件
    async getFileUrl(workId) {
      return workOption.fileList(workId);
    },
    // 底部滚动条滚动事件  
    rightScroll(event) {
      const scrollDiv = event.target;
      const rightSider = this.$refs.rightSider;
      if (rightSider) {
        // 宽度和内部元素宽度都同步right_sider   固定在底部用于同步滚动right_sider
        rightSider.scrollLeft = scrollDiv.scrollLeft;
      }
    },
    // 打开刀模选择
    openDieSelect(row) {
      if (!this.editable) return;
      this.afterRow = row
      this.$refs.dieser.openDialog(this.selectedCustomer.id, 1, true);
    },
    // 获取选择的刀模
    getSelectDie(data) {
      this.afterRow.dieCode = data[0].code
      this.afterRow.dieId = data[0].id;
      this.afterRow.diePath = data[0].imgPath.length > 0 ? data[0].imgPath[0] : ''
    },
    //删除刀模信息
    clearDie(row) {
      row.dieCode = ''
      row.dieId = ''
      row.diePath = ''
    },
    //查看刀模图片
    showDieImage(row) {
      if (row.diePath) {
        this.modelPicList = [row.diePath];
        this.$refs.picmodel.open();
      } else {
        this.$message.warning('暂无刀模图片')
      }
    }
  },
};
