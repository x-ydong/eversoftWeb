import processSelector from "@/components/processSelector";
import openSize from "@/components/OpenSize";
import { Notification } from "element-ui";
import { queryAllMachine, queryAfterMachine, queryByProcessTypeId } from "@/api/base/machine";
import { queryUnionPrsc } from "@/api/base/dict";
import matrialOption from "@/api/base/material";
import archiveSelect from "../../module/archiveSelect";
import modelOption from "@/api/base/workModel";
import {
  EnumToArray,
  materialNumberCalculation,
} from "@/utils/common-function";
import workOption from "@/api/production/workSheet";
import materialSelect from "../../module/materialSelect";
import dieModelSelect from "../dieModelSelect";
import crudWork from "@/api/production/work";
import combineFormUpload from "../../module/combineFormUpload";
import reorder from "../../module/reorder";
import subDialog from "../../module/subDialog";
import { queryUnionWorkAccess, queryWorkMate } from "@/api/enum";
import { mapState, mapGetters } from "vuex";
import { iframeLocation, parseTime, deepClone } from "@/utils/index";
import { previewForm } from "@/api/common";
import matDialog from "@/components/material";
import axios from "axios";
import Hybrid from "../../module/Hybrid";
import VerifyWork from "@/components/VerifyWork";
import eForm from "../eform";
import { initData } from "@/api/data";
import {
  orderCacheAddCache,
} from "@/api/product/wordshopPicking";
import {
  findConfig,
} from "@/utils/configuration.js";
import ColumnConfig from "@/components/ColumnConfig";
import bus from "@/utils/bus";
import { getProduct } from "@/api/system/sys";
import previewModel from "../picPreview";
// 新部件
const newPart = {
  id: "0",
  name: "新的部件"
};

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
  workId: null,
  isNew: true
};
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
  produceState: "NO",
  qc: false,
  readyMin: null,
  setNumber: null,
  spellNumber: null,
  stdTime: null,
  workId: null,
  workMin: null,
  printPlateSpec: null
};
export default {
  name: "CombinedForm",
  components: {
    previewModel,
    matDialog,
    eForm,
    archiveSelect,
    materialSelect,
    VerifyWork,
    processSelector,
    combineFormUpload,
    reorder,
    openSize,
    subDialog,
    Hybrid,
    dieModelSelect
  },
  props: {
    // 工艺变更
    showChangeProcess: {
      type: Boolean,
      default: false
    },
    // 工单变更
    showChangeWorkMaterial: {
      type: Boolean,
      default: false
    },
    // 备注变更
    showChangeRemark: {
      type: Boolean,
      default: false
    },
    // 新增合板工单
    tableSelected: {
      type: Array,
      default: true
    }
  },
  data() {
    return {
      modelPicList: [],
      //右侧部件部分宽度
      rightWitdh: '',
      matDialogVisible: false,
      isShowOnlyProduct: false,
      materialTtype: [],
      whichMaterialSelet: 1, //1.左侧成品名称 2.用料物料选择
      formMaterialSelectRow: null,
      fixedHeaderRef: null,

      cutMach: [],
      prepressRow: {},
      // 是否修改，补单
      modifyOrReplace: false,
      // 编辑列
      configurationArr: [],
      add: {
        partConfig: [],
        prepressConfig: [],
        materialsConfig: [],
        printConfig: [],
        uAfterConfig: [],
        afterConfig: [],
        formaingConfig: []
      },
      ORDER_OCCUPY: false, // 订单占用
      // 通过编辑按钮控制 保存/审核 按钮是否可以点击
      isOpenBtn: {
        save: true,
        review: true
      },

      chaaeckouTableData: [],
      verifyWorkShow: false,
      HYBRID_API: window.HYBRID_API,
      sheetIndex: 0,
      saveable: false,
      dieCustomers: [],
      customerIdProp: "",
      eFormType: 0,
      // 档案编号 1资料袋号 2正版号 3背版号
      recordLocation: "",
      // 添加档案
      addArchiveDiag: false,
      archiveIsSelect: false,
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
      colorPointTxt: "输入添加新专色",
      colorRepeat: false,
      // 当前tabs值
      activeTabVal: "2",
      // 当前tab页所代表的部件对象
      currentTab: {},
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
          value: "C"
        },
        {
          label: "M",
          value: "M"
        },
        {
          label: "Y",
          value: "Y"
        },
        {
          label: "K",
          value: "K"
        }
      ],
      // 纸张丝流：横向/竖向
      silkFlowHv: [
        {
          label: "纵向",
          value: "纵向"
        },
        {
          label: "横向",
          value: "横向"
        }
      ],
      // 纸张丝流：长边/宽边
      silkFlowLw: [
        {
          label: "长边",
          value: "长边"
        },
        {
          label: "宽边",
          value: "宽边"
        }
      ],
      // 专色
      spcColors: [],
      spcColorsCopy: [],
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
      // 合版印前列配
      prepressColumn: [],
      // 配件列配
      partColumn: [],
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
      // 部件表格新增数据自增id
      pidx: null,
      // 用料表格当前单击选择的行id--前端id&后端id
      currentMatId: null,
      // 部件表格当前单击选择的行id--前端id&后端id
      currentPartId: null,
      workSheet: {},
      // 显隐开数
      isShowKaishu: false,
      hybridShow: false,
      selectMaterials: {},
      hybridSrc: "",
      // 日期选择
      pickerOptions: {
        selectableRange: `${parseTime(new Date()).slice(10)}-23:59:59`,
        disabledDate(val) {
          return val.getTime() < Date.now() - 8.64e7;
        }
      },
      // 判断是否是重新获得的数据
      isNewData: false,
      // 拼版信息图片
      pinbaninfo: require("@/assets/images/work/filefolder.png"),
      // 拼版文件图片
      pinbanfile: require("@/assets/images/work/import.png"),
      form: {},
      // 拉规
      pull: [
        {
          label: "正拉规",
          value: "0"
        },
        {
          label: "反拉规",
          value: "1"
        }
      ],
      currentSheet: {},
      // 用于区分合版印后和工单印后返回的工艺数据
      isUnion: false,
      // 配件项目类型
      workAccess: [],
      loading: false,
      // 联机工艺
      unionPrs: [],
      baseURL:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_PRINT_REPORT_API
          : window.PRINT_REPORT_API,
      //切纸设备
      cutMachines: [],
      // 变更工艺前的数据集
      oldProcess: null,
      changeWorkMaterialLoading: false,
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
    const { id = "" } = this.$route.query;
    if (id) {
      this.getDetail(id)
    } else {
      this.isOpenBtn = {
        review: true,
        save: false,
      };
      this.editable = true
      this.createdWork(this.tableSelected)
    }

  },
  destroyed() {
    bus.$off("refresh");
  },
  computed: {
    reviewCheck() {
      let title = "";
      if (this.form.state === "REVIEWED") {
        this.isOpenBtn = {
          review: false,
          save: true,
        }
        title = "反审核"
      } else {
        title = "审核"
      }
      return title;
    },
    atPresenRoute() {
      return this.$route.path === "/product/bom" ? false : true;
    },
    ...mapState({
      tooltipDisabled: state => state.settings.showTip
    }),
    ...mapGetters([
      'sidebar'
    ]),
  },
  mounted() {
    this.getAllTableConfig()
    this.getCutMach()

  },
  beforeDestroy() {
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
        case "采购":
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
    // 底部滚动条滚动事件
    rightScroll(event) {
      const scrollDiv = event.target;
      const rightSider = this.$refs.rightSider;
      if (rightSider) {
        // 宽度和内部元素宽度都同步right_sider   固定在底部用于同步滚动right_sider
        rightSider.scrollLeft = scrollDiv.scrollLeft;
      }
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

        // 部件部分
        this.currentTab.prepressDtos.forEach(item => {
          item.workGroup = 'PREPRESS'
        })
        this.currentTab.printDtos.forEach(item => {
          item.workGroup = 'PRINT'
        })
        this.currentTab.afterDtos.forEach(item => { // 合板印后
          this.$set(item, 'isUnion', true)
          item.workGroup = 'POSTPRINT'
        })

        // 子单部分
        // this.currentSheet.childForms.forEach(item => { // 成型
        //   item.workGroup = 'FORMING'
        // })
        // this.currentSheet.childAfters.forEach(item => { // 印后
        //   this.$set(item, 'isUnion', false)
        //   item.workGroup = 'POSTPRINT'
        // })
        if (groupType == 'ALL') {
          // 全选所有类型的工艺
          currentTableData = [
            ...this.currentTab.prepressDtos,
            ...this.currentTab.printDtos,
            ...this.currentTab.afterDtos,
            // ...this.currentSheet.childForms,
            // ...this.currentSheet.childAfters,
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
    async calcForm() {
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
        console.log(this.form, 'this.form')
        switch (this.form.businessType) {
          case "PACKING": // 包装
            res = await crudWork.calculationUnion(formCopy)
            break;
          default:
            throw new Error(`目前不支持${this.form.businessTypeDesc}工单计算`)
            break;
        }


        if (res.success) {
          this.receiptLoading = false
          this.form = res.data.content
          this.$set(this.form.chids[0], "isActive", true);
          this.currentSheet = this.form.chids[0];
          this.sheetTableCheckFun(this.currentSheet);
          this.getProductType();
          this.backProdType();
          this.backPart();
          this.backValShow();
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


    partRowStyleMaterials({ row }) {
      if (row.id == this.currentTab.id) {
        return {
          "background-color": "#c7e0f7",
        };
      }
    },

    getAllTableConfig() {

      // 原始数据
      let partConfig = findConfig("1301"); // 部件
      let prepressConfig = findConfig("1302"); // 印前
      let printConfig = findConfig("1303"); // 印刷
      let afterConfig = findConfig("1304"); // 印后
      let uAfterConfig = findConfig("1309"); // 合并印后
      let formaingConfig = findConfig("1305"); // 成型
      let materialsConfig = findConfig("1306"); // 用料

      this.configurationArr = [
        partConfig,
        prepressConfig,
        materialsConfig,
        printConfig,
        uAfterConfig,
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

      // 用料
      const materialsConfigCopy = JSON.parse(
        JSON.stringify(materialsConfig)
      );
      this.add.materialsConfig = materialsConfigCopy.layoutDetailsDtos;

      // 印刷
      const printConfigCopy = JSON.parse(
        JSON.stringify(printConfig)
      );
      this.add.printConfig = printConfigCopy.layoutDetailsDtos;

      // 合并印后
      const uAfterConfigCopy = JSON.parse(
        JSON.stringify(uAfterConfig)
      );
      this.add.uAfterConfig = uAfterConfigCopy.layoutDetailsDtos;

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
    },

    nodeClick(data, node, formData) {
      this.clickTab({
        name: data.id
      })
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


    // 详情
    async getDetail(id) {
      const res = await crudWork.queryById(id)

      if (res.success) {
        this.openDialog(res.data.content)
        orderCacheAddCache(res.data.content.code);
        // && !this.ORDER_OCCUPY

        this.editable = true
        if (res.data.content.state == 'SAVED') {
          this.isOpenBtn = {
            review: false,
            save: false,
          };
        } else if (['FINISHED', 'SUBMITTED', 'DELETED', 'OVER'].includes(res.data.content.state)) {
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
      }
    },
    // 新增
    async createdWork(tableSelected) {
      const res = await crudWork.addUnion(tableSelected)
      if (res.success) {
        this.openDialog(res.data.content)
      }
    },


    // 修改
    modifyOrder() {
      const calcFlag = this.isCalc;
      this.isCalc = false;
      this.$confirm(
        "工单" + this.form.code + "修改之后会产生新的编号，确定进行修改吗",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }
      )
        .then(() => {
          workOption.modifyOrder(this.form.id).then(res => {
            if (res.success) {
              this.form = { ...res.data.content };
              this.form.parts.forEach((item, index) => {
                item.id = index + "";
                this.$set(item, "isNew", true);
              });
              this.form.materials.forEach((item, index) => {
                let list = this.form.parts.filter(i => i.name == item.partName);
                this.$set(item, 'partId', list[0].id);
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
            duration: 1000
          });
        });
    },
    handleTiny() {
      const obj = {
        code: this.form.code,
        id: this.form.id,
        formType: 1,
        formData: JSON.parse(JSON.stringify(this.form)),
        type: 2 // 1新增 2编辑
      };
      if (!this.form.id) {
        obj.code = "新建合版" + ++this.sheetIndex;
        obj.id = obj.code;
        obj.formData.code = obj.code;
        obj.formData.id = obj.id;
        obj.type = 1;
      }
      this.$emit("tinyFormId", obj);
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
    weightQuery(val) {
      this.currentTab.cutPaperType = val;
      const arr = this.currentPartPapers.filter(item =>
        item.label.includes(val)
      );
      this.currentPartPapers = arr;
    },

    selectBackMachine(val, row) {
      const backMachineName = row.currentMachines.filter(item => item.id == val);
      this.$set(row, "machineId2", val);
      this.$set(row, "machineName2", backMachineName[0].name);
      console.log(val, row, row.currentMachines);
    },
    clearBackMachine() {
      this.selectBackMachine(null, null);
    },

    initPrintMachine() {
      this.form.parts.forEach(item => {
        item.printDtos.forEach(ele => {
          const machineObj = {
            id: ele.machineId
          };
          this.$set(ele, "currentMachines", this.currentMachines);
          this.$set(ele, "machineObj", machineObj);
        });
      });
    },
    initPreMachine() {
      this.form.parts.forEach(item => {
        item.prepressDtos.forEach(ele => {
          this.preMachineSelectVisible(true, ele)
        });
      });
    },
    initAfterFilterSpcColors() {
      this.newSpcColor = "";
      this.spcColorQuery("");
    },
    // 弹窗初始化
    openDialog(obj) {
      this.form = obj;
      console.log('111',);
      this.form.parts.forEach(item => {
        if (item.printDtos.length) {
          item.printDtos.forEach(pItem => {
            this.machineSelectVisible(pItem)
          })
        }
      })
      this.$set(this.form.chids[0], "isActive", true);
      this.currentSheet = this.form.chids[0];
      this.sheetTableCheckFun(this.currentSheet);
      this.getPackType();
      this.getQcLevel();
      this.getUnionPrs();
      this.backUnionPrs();
      this.getWorkType();
      this.getProductType();
      this.getProofing();
      this.getManuScript();
      this.getPrintRule();
      this.backProdType();
      this.queryPasteupType();
      this.queryPlateType();
      this.backValShow();
      this.getCustomer();
      this.initDieList()
      this.initPreMachine()
      this.initPrintMachine();
      this.queryMachine();
      this.backPart();
      this.getSpecialColor();
      this.getWorkAccess();
      this.getCutMachine()
      this.queryWorkMate();
      this.oldProcess = deepClone(this.form)
    },
    // 添加档案
    addArchiveDialog(recordLocation, eFormType) {
      this.recordLocation = Number(recordLocation);
      this.addArchiveDiag = true;
      this.customerIdProp = this.form.customerId;
      this.eFormType = eFormType;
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

    // 接收手动添加的档案信息
    getAddArchiveDialog({ id, code }) {
      let front = false;
      let back = false;
      switch (this.recordLocation) {
        case 1:
          this.currentSheet.workBag = [id];
          this.currentSheet.workBagCodes = [code].toString();
          this.syncData(this.currentSheet);
          console.log(this.form.workBag, "this.form.workBag");
          break;
        case 2:
          if (this.isObjectNull(this.currentTab.frontArchiveCodes) === "[object Null]") {
            this.currentTab.frontArchiveCodes = code;
          } else {
            this.currentTab.frontArchiveCodes = [this.currentTab.frontArchiveCodes, code].toString();
          }
          if (this.isObjectNull(this.currentTab.frontArchiveIds) === "[object Null]") {
            this.currentTab.frontArchiveIds = [id];
          } else {
            this.currentTab.frontArchiveIds = [...this.currentTab.frontArchiveIds, id];
          }
          break;
        case 3:
          if (this.isObjectNull(this.currentTab.backArchiveCodes) === "[object Null]") {
            this.currentTab.backArchiveCodes = code;
          } else {
            this.currentTab.backArchiveCodes = [this.currentTab.backArchiveCodes, code].toString();
          }
          if (this.isObjectNull(this.currentTab.backArchiveIds) === "[object Null]") {
            this.currentTab.backArchiveIds = [id];
          } else {
            this.currentTab.backArchiveIds = [...this.currentTab.backArchiveIds, id];
          }
          break;
      }
    },

    isObjectNull(val) {
      return Object.prototype.toString.call(val);
    },
    syncData(currentSheet) {
      const index = this.form.chids.findIndex(item => item.id == currentSheet.id);
      if (index === 0) {
        this.form.chids.forEach(item => {
          item.manuscriptId = currentSheet.manuscriptId;
          item.printRuleId = currentSheet.printRuleId;
          item.proofingId = currentSheet.proofingId;
          item.workTypeId = currentSheet.workTypeId;
          item.workProcess = currentSheet.workProcess;
          item.workBag = currentSheet.workBag;
          item.archiveType = currentSheet.archiveType;
          item.workBagCodes = currentSheet.workBagCodes;
        });
      }
    },

    refreshColumn(tableType) {
      if (tableType === "prepress") {
        const arr = [...this.currentTab.prepressDtos];
        this.currentTab.prepressDtos = [];
        this.currentTab.prepressDtos = [...arr];
      }
      if (tableType === "print") {
        const arr = [...this.currentTab.printDtos];
        this.currentTab.printDtos = [];
        this.currentTab.printDtos = [...arr];
      }
      if (tableType === "uafter") {
        const arr = [...this.currentTab.afterDtos];
        this.currentTab.afterDtos = [];
        this.currentTab.afterDtos = [...arr];
      }
      this.tableCheckFunction(this.currentTab);
      if (tableType === "materials") {
        const arr = [...this.form.materials];
        this.form.materials = [];
        this.form.materials = [...arr];
      }
      if (tableType === "after") {
        const arr = [...this.currentSheet.childAfters];
        this.currentSheet.childAfters = [];
        this.currentSheet.childAfters = [...arr];
      }
      if (tableType === "formaing") {
        const arr = [...this.currentSheet.childForms];
        this.currentSheet.childForms = [];
        this.currentSheet.childForms = [...arr];
        this.toggleSelection("formingTable", this.currentSheet.childForms);
      }
      if (tableType === "parts") {
        const arr = [...this.currentSheet.childMaterials];
        this.currentSheet.childMaterials = [];
        this.currentSheet.childMaterials = [...arr];
      }
    },

    backUnionPrs() {
      console.log(this.currentTab, "this.currentTab");
      if (this.form.parts.printDtos && this.form.parts.printDtos.length > 0) {
        this.form.parts.printDtos.forEach(item => {
          const upObjs = [];
          if (item.unionProcess) {
            item.unionProcess.forEach(ele => {
              const obj = this.unionPrs.find(ins => ins.id === ele);
              upObjs.push(obj);
            });
          }
          this.$set(item, "upObjs", upObjs);
        });
      }
    },
    // 获取当前部件印前制版工艺数据
    getPrepressPlateData() {
      if (
        this.currentTab.prepressDtos &&
        this.currentTab.prepressDtos.length > 0
      ) {
        const data = this.currentTab.prepressDtos.find(item => {
          return item.isDefault === true;
        });
        return data;
      }
    },

    machLock(row) {
      if (!this.editable) return;
      if ((row.machineId === null && row.machineId === "") || !row.machineId) {
        this.$confirm("请先选择印机！", "提示", {
          confirmButtonText: "确定",
          type: "warning"
        });
      } else {
        row.lockMach
          ? this.$set(row, "lockMach", false)
          : this.$set(row, "lockMach", true);
      }
    },

    // 回显成品类型
    backProdType() {
      const obj = {
        id: this.currentSheet.modelId
      };

      this.$set(this.currentSheet, "model", obj);
    },

    // 添加部件
    showAddPart() {
      if (
        this.form.chids[0].modelId !== null &&
        this.form.chids[0].modelId !== ""
      ) {
        modelOption.queryById(this.form.chids[0].modelId).then(res => {
          if (res.success) {
            // 这里直接存储查询获得的产品建模数据
            this.prodModel = res.data.content;
            // 添加“新的部件”对象--只加一遍
            this.prodModel.parts.unshift(newPart);
            this.prodModel.processes.forEach(item => {
              this.$set(item, "qc", false);
              this.$set(item, "out", false);
              this.$set(item, "prod", true);
            });
          }
        });
      }
    },

    // 上传
    uploadFile() {
      // console.log(this.workSheet);
      this.workSheet.workId = this.form.id;
      this.workSheet.code = this.form.code;
      this.workSheet.prodName = this.form.prodName;
      this.workSheet.customerName = this.form.customerName;
      const parts = [];
      this.form.parts.forEach(part => {
        const obj = {
          id: part.id,
          name: part.name,
          formState: this.form.state
        };
        parts.push(obj);
      });
      const works = []
      this.form.chids.forEach(item => {
        const obj = {
          id: item.id,
          name: item.code
        }
        works.push(obj)
      })
      if (parts.length < 1) {
        this.$message.warning("请先添加部件!");
        return;
      }
      this.$set(this.workSheet, "parts", parts);
      this.$set(this.workSheet, "works", works);
      this.$refs.fileform.openDialog();
    },

    // 复制部件
    partCopy() {
      if (!this.editable) return;
      if (this.form.parts.length > 0) {
        workOption.copyPart(this.currentTab).then(res => {
          if (res.success) {
            const index = ++this.tabIndex + "";
            const copyPart = res.data.content;
            copyPart.id = index;
            // 给新增的部件添加临时字段，用于清空id时做判断该部件是否为当前操作时新增的
            this.$set(copyPart, "isNew", true);
            this.form.parts = this.form.parts.concat(copyPart);
            this.backPart();
          }
        });
      } else {
        this.$message.error("当前无部件..");
      }
    },

    // 打开刀模选择
    openDieSelect(row) {
      if (!this.editable) return;
      this.afterRow = row
      this.$refs.dieser.openDialog(this.selectedCustomer.id, 1, true);
    },

    // 获取选择的刀模对象
    getSelectDie(dieId, dieCodes) {
      this.currentTab.dieCodes = dieCodes;
      this.currentTab.dieId = dieId;
      this.initDieList()
    },

    // 获取选择的烫金
    getSelectMoudle(goldIds, goldCodes) {
      this.currentTab.goldCodes = goldCodes.join("  ,  ");
      this.currentTab.goldIds = goldIds;
    },

    // 确定增加哪些部件通过selected标识筛选
    sureAddPart() {
      const list = this.prodModel.parts.filter(item => {
        return item.selected;
      });
      const ids = list && list.length ? list.map(item => item.id) : []
      // 获取接口转换部件数据
      workOption.modelToPart(ids).then(res => {
        if (res.success) {
          const newParts = res.data.content;
          newParts.forEach(item => {
            const index = ++this.tabIndex + "";
            item.id = index; // 临时id ，tab定位用,保存时要清空
            // 给新增的部件添加临时字段，用于清空id时做判断该部件是否为当前操作时新增的
            this.$set(item, "isNew", true);
            // 新增部件时  制版方式默认为制版列表的第一位
            if (this.plateType.length < 1) {
              workOption.getPlateType().then(res => {
                if (res.success) {
                  this.plateType = res.data.content;
                  this.$set(item, 'plateId', this.plateType[0].id)
                }
              });
            } else {
              this.$set(item, 'plateId', this.plateType[0].id)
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
          const tabObj = this.form.parts.find(item => {
            return item.id === this.activeTabVal;
          });
          newParts.forEach(ele => {
            if (this.form.prodNumber !== null && this.form.prodNumber !== "") {
              ele.productNumber = this.form.prodNumber;
            } else {
              tabObj.productNumber = 0;
            }
          });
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
                  if (item.printDtos) {
                    item.printDtos.forEach((it) => {
                      this.queryMachine(it);
                    });
                    item.prepressDtos.forEach((it) => {
                      this.preMachineSelectVisible(true, it);
                    });
                  }
                });
                // 用料切纸设备默认取第一个切纸设备
                this.applyDefaultCutMachine();
                this.getProductType();
                this.backProdType();
                this.backPart();
                this.backValShow();
                this.queryAfterMachine();
                this.queryFormMach();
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

    // 点击tab切换印前、裁切、印刷、印后的表格数据
    clickTab(tab) {
      const calcFlag = this.autoCalc;
      this.autoCalc ? (this.autoCalc = false) : "";
      const tabObj = this.form.parts.find(item => {
        return item.id === tab.name;
      });

      this.currentTab = tabObj;
      this.activeTabVal = tab.name;
      this.queryCutPaperType();
      this.tableCheckFunction(tabObj);
      this.backUnionPrs();
      this.autoCalc = calcFlag;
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
      this.form.parts = tabList.filter(tab => tab.id !== targetName);
      this.currentTab = tabList.find(item => {
        return item.id === activeTabVal;
      });
      if (this.form.parts.length === 0) {
        this.currentTab = {};
      }
      this.tableCheckFunction(this.currentTab);
    },

    // 保存--新增/修改
    saveSheet() {
      this.saveable = true;

      if (this.form.materials && this.form.materials.length > 0) {
        let count = 0;
        this.form.materials.forEach(item => {
          item.partName === "" || item.partName === null ? count++ : "";
        });
        if (count > 0) {
          this.saveable = false;
          this.$message.error("请为用料表的数据选择用料对应的部件！");
          return;
        }
      }
      const nameArr = this.form.parts.map(item => item.name);
      const nameArrSet = new Set(nameArr);
      // 去重后判断长度
      if (nameArr.length !== nameArrSet.size) {
        this.saveable = false;
        this.$message.error("部件名称重复");
        return;
      }

      const numCheck = this.pointCheck();
      if (!numCheck) {
        this.saveable = false;
        return;
      }

      let count2 = 0;
      if (this.form.chids && this.form.chids.length > 0) {
        this.form.chids.forEach(item => {
          if (item.childMaterials && item.childMaterials.length > 0) {
            item.childMaterials.forEach(ele => {
              ele.materialId === null ? count2++ : "";
            });
          }
        });
        if (count2 > 0) {
          this.saveable = false;
          this.$message.error("配件存在未选择的物料，请检查！");
          return;
        }
      }

      let rst = false;
      if (this.form.parts && this.form.parts.length > 0) {
        this.form.parts.forEach(item => {
          if (item.prepressDtos && item.prepressDtos.length > 0) {
            // 设置贴数
            this.$set(this.currentTab, "postNum", 1);
            item.prepressDtos.forEach(it => {
              this.preMachineSelectVisible(true, it)
            })
            item.prepressDtos.forEach(ele => {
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
          }
        });
      }

      if (rst === true) {
        this.saveable = false;
        this.$message.warning("最大数据不能超过99999！请修改！");
        return;
      }
      this.updateWorkSheet()
      this.form.id === null
        ? (this.reviewDisable = true)
        : (this.reviewDisable = false);
    },

    // 新增工单
    async addWorkSheet() {
      const calcFlag = this.isCalc;
      this.isCalc = false;
      // 清除部件id
      this.form.parts.forEach(item => {
        item.id = null;
      });
      // 清除部件用料部件id
      if (this.form.materials && this.form.materials.length > 0) {
        this.form.materials.forEach(item => {
          item.id = null;
          item.partId = null;
        });
      }
      // 清除配件id
      this.form.chids.forEach(item => {
        if (item.childMaterials && item.childMaterials.length > 0) {
          item.childMaterials.forEach(ele => {
            ele.id = null;
          });
        }
      });
      const res = await crudWork.add(this.form);
      if (res.success) {
        this.$message({
          message: "新增工单成功！",
          type: "success",
          duration: 600
        });

        this.form = res.data.content;
        this.$set(this.form.chids[0], "isActive", true);
        this.currentSheet = this.form.chids[0];
        // crudWork.unionWorkToHybrid(this.form.id)
        this.initDieList()
        this.initPreMachine()
        this.initPrintMachine();
        this.backPart();
        this.sheetTableCheckFun(this.currentSheet);
        // 部件名称回显
        this.backValShow();
        this.backProdType();

        this.allPartsResSetPostNum()
      } else {
        this.form.parts.forEach((ele, index) => {
          this.$set(ele, "id", index.toString());
        });
        this.backPart();
      }
      this.isOpenBtn = {
        review: false,
        save: true
      }
      this.saveable = false;
      this.isCalc = calcFlag;
    },

    // 更新工单
    async updateWorkSheet() {
      const calcFlag = this.isCalc;
      this.isCalc = false;
      // 更新清用料部件名称id还需要判断这个id对应的部件是否为新增
      if (this.form.materials && this.form.materials.length > 0) {
        this.form.materials.forEach(item => {
          const part = this.form.parts.find(ele => {
            return ele.id === item.partId;
          });
          if (part) {
            if (part.isNew) {
              item.partId = null;
            }
          } else if (item.isNew) {
            item.id = null;
          }
        });
      }
      // 清除部件id
      this.form.parts.forEach(item => {
        if (item.isNew) {
          item.id = null;
        }
      });
      // 清除配件id
      this.form.chids.forEach(item => {
        if (item.childMaterials && item.childMaterials.length > 0) {
          item.childMaterials.forEach(ele => {
            if (ele.isNew) {
              ele.id = null;
            }
          });
        }
      });
      const res = await crudWork.updateWork(this.form);
      if (res.success) {
        this.$message({
          message: "保存成功！",
          type: "success",
          duration: 600
        });
        // this.$message.success("保存成功！");
        this.form = res.data.content;
        this.initDieList()
        this.initPreMachine()
        this.$set(this.form.chids[0], "isActive", true);
        this.currentSheet = this.form.chids[0];
        this.sheetTableCheckFun(this.currentSheet);
        // crudWork.unionWorkToHybrid(this.form.id)
        this.backProdType();
        this.backPart();
        // 部件名称回显
        this.backValShow();
        this.allPartsResSetPostNum()
        this.initPrintMachine();
      }
      this.isOpenBtn = {
        review: false,
        save: true
      }
      this.saveable = false;
      this.isCalc = calcFlag;




      this.isOpenBtn = {
        review: false,
        save: true
      }
      this.editable = false

    },
    machineObjChange(row, value) {
      if (row && value && value.id) {
        // 同步 machineId
        this.$set(row, "machineId", value.id);
        if (value.plateBite) {
          this.$set(row, "plateBite", value.plateBite);
        }

        // 将设备的板材尺寸(plateSpec)带入到印前的印版尺寸(printPlateSpec)
        if (value.plateSpec) {
          // 查找当前部件的第一条印前数据
          if (this.currentTab && this.currentTab.prepressDtos && this.currentTab.prepressDtos.length > 0) {
            const firstPrepressData = this.currentTab.prepressDtos[0];
            this.$set(firstPrepressData, "printPlateSpec", value.plateSpec);
          }
        }
      } else if (!value) {
        // 清空选择时，也清空 machineId
        this.$set(row, "machineId", "");
      }
    },
    allPartsResSetPostNum() {
      this.form.parts.forEach(partsItem => {
        if (partsItem.prepressDtos.length > 0) {
          // 设置贴数
          this.$set(this.currentTab, "postNum", 1);
        }
      })
    },

    // 执行审核
    reviewSheet() {
      this.form.state === "SAVED" ? this.review() : this.disReview();
    },

    // 审核
    async review() {
      const res = await workOption.reviewNew(this.form.id);
      if (res.success) {
        this.$message.success("审核成功！");
        this.form.state = "REVIEWED";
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

    openReorder() {
      this.$refs.reorder.openDialog(this.form.customerId);
    },

    // 补单
    async replaceOrder() {
      const calcFlag = this.isCalc;
      this.isCalc = false;
      const res = await workOption.replaceOrder(this.form.id);
      if (res.success) {
        this.form = {
          ...res.data.content
        };
        this.toggleSelection("formingTable", this.form.chids[0].childForms);
        this.backProdType();
        this.backPart();
        // 部件名称回显
        this.backValShow();
      }
      this.modifyOrReplace = true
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
        this.spcColors = this.spcColors.filter(item => item.name.includes(val));
      }
    },
    // 自定义添加专色
    addOption(row, type) {
      if (this.newSpcColor === "") {
        return;
      } else {
        const obj = this.spcColors.find(item => {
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
            name: this.newSpcColor
          });
          this.spcColorsCopy.unshift({
            id: this.newSpcColor,
            name: this.newSpcColor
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
    },
    // 清除资料袋
    clearWorkBagCoades() {
      this.$set(this.currentSheet, "workBagCodes", null);
      this.$set(this.currentSheet, "workBag", null);
    },
    // 清除正版号
    clearFrontArchiveCodes() {
      this.$set(this.currentTab, "frontArchiveIds", null);
      this.$set(this.currentTab, "frontArchiveCodes", null);
    },
    // 背版号
    clearBackArchiveCodes() {
      this.$set(this.currentTab, "backArchiveCodes", null);
      this.$set(this.currentTab, "backArchiveIds", null);
    },

    // 接收返回的翻单表单信息
    getReOrderForm(form) {
      this.form = { ...form };
      this.$set(this.form.chids[0], "isActive", true);
      this.currentSheet = this.form.chids[0];
      this.backValShow();
      this.getPackType();
      this.getQcLevel();
      this.backProdType();
      this.backPart();
      this.queryCutPaperType();
      this.initDieList()
      this.initPreMachine()
      this.queryMachine();
      this.$nextTick(() => {
        // 回显印机
        this.initPrintMachine();
      })

      this.sheetTableCheckFun(this.currentSheet);
      this.form.parts.forEach(item => {
        this.$set(item, "isNew", true);
      });

      this.reviewDisable = true;
    },

    // 成品类型选择更换时更换成型表格中的数据
    prodModleChange(val) {
      val
        ? ((this.currentSheet.modelId = val.id),
          (this.currentSheet.modelName = val.name))
        : "";
      if (
        this.currentSheet.modelId !== null &&
        this.currentSheet.modelId !== ""
      ) {
        modelOption.queryById(this.currentSheet.modelId).then(res => {
          if (res.success) {
            // 这里直接存储查询获得的产品建模数据
            this.prodModel = res.data.content;
            // 添加“新的部件”对象--只加一遍
            this.prodModel.parts.unshift(newPart);
            this.prodModel.processes.forEach(item => {
              this.$set(item, "qc", false);
              this.$set(item, "out", false);
              this.$set(item, "prod", true);
            });
            this.currentSheet.childForms = [...this.prodModel.processes];
            this.toggleSelection("formingTable", this.currentSheet.childForms);
          }
        });
      }
    },

    // 单选表格--用于单行删除
    handleCurrentChange(row, index) {
      if (row) {
        this.currentMatId = row.id;
      }
    },

    // 用于子组件调用，接受返回的物料信息
    getSelectMaterial(data, index, tableName) {
      let obj = this.form.materials[index];
      if (
        (data.unit.indexOf("公斤") != -1) |
        (data.unit.indexOf("KG") != -1) |
        (data.unit.indexOf("kg") != -1) |
        (data.unit.indexOf("千克") != -1)
      ) {
        let size = data.size;
        if (data.size.indexOf("*") !== -1) {
          size =
            Math.abs(Number(data.size.split("*")[0])) *
            Math.abs(Number(data.size.split("*")[1]));
        }
        const planNumber = (
          Number(data.weight) *
          size *
          Number(this.currentTab.materialLength) *
          this.currentTab.materialNumber *
          0.000000001
        ).toFixed(2);
        this.$set(obj, "planNumber", planNumber);
      }
      this.$set(obj, "materialId", data.id);
      this.$set(obj, "materialName", data.name);
      this.$set(obj, "materialSize", data.size);
      this.$set(obj, "materialUnit", data.unit);
    },


    closeMatDialog() {
      this.matDialogVisible = false;
    },

    materialPartName(partId, row) {
      const res = this.form.parts.filter(item => item.id === partId)
      row.partName = res && res.length ? res[0].name : ''
    },
    // 打开物料选择弹窗
    openMaterialDialog(row, index, tableName) {
      // if (
      //   (!this.editable && !this.showChangeWorkMaterial) || (!row.workMaterial ||
      //     row.workMaterial === "" ||
      //     !row.partName ||
      //     row.partName === "") &&
      //   row.workMaterial !== "ACCESSORIES" &&
      //   row.workMaterial !== "配件"
      // ) {
      //   return;
      // }

      this.matDialogVisible = true;
      this.isShowOnlyProduct = false
      this.materialTtype = []
      this.whichMaterialSelet = 2
      this.formMaterialSelectRow = { ...row, selectIndex: index }
    },

    reception(val) {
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
          this.formMaterialSelectRow.selectIndex)
      }
      this.matDialogVisible = false;
    },

    // 获取物料项目类型
    queryWorkMate() {
      queryWorkMate().then(res => {
        if (res.success) {
          this.matType = EnumToArray(res.data);
        }
      });
    },

    // 获取配件项目类型
    getWorkAccess() {
      queryUnionWorkAccess().then(res => {
        if (res.success) {
          this.workAccess = EnumToArray(res.data);
        }
      });
    },

    // 选取部件名称切换回调
    partNameChange(val, row) {
      // row.partId = val.id
      row.partName = val.name;
      let planNum = "";
      const rst = this.form.parts.find(item => {
        return item.name === val.name;
      });
      if (rst !== undefined) {
        planNum = rst.materialNumber;
        this.$set(row, "planNumber", planNum);
      }
      // 获取选择的部件的纸张类型id，当选择的项目为原料时
      this.obj.paperId = val.paperId;
      this.obj.paperWeight = val.paperWeight;
      // this.materialTypeId = val.paperId
    },


    // 用料、部件新增项
    addMatrialItem(tableName) {
      console.log(tableName, "tableNametableName", material);
      material.isOutStorage = true;
      const obj = {
        ...material,
        partId: this.currentTab.id,
        partName: this.currentTab.name,
        workMaterial: 'PAPER',
        paperCut: true
      };
      this.$set(obj, "showChangeWorkMaterial", !!this.showChangeWorkMaterial);
      // 用料切纸设备默认取切纸设备列表第一个
      if (this.cutMach && this.cutMach.length > 0 && !obj.machineId) {
        obj.machineId = this.cutMach[0].value;
      }

      obj.id = ++this.idx;
      if (!this.form.materials) {
        const list = [];
        this.$set(this.form, "materials", list);
      }
      this.form.materials.push(obj);

    },

    // 删除用料、部件项
    delMatrialItem(tableName) {
      console.log(1111);
      // 当变更用料点击时，用料删除禁用。
      if (this.showChangeWorkMaterial) {
        return;
      }
      if (!this.editable) return;
      // this.$refs[tableName].setCurrentRow();
      this.$refs.matTable.setCurrentRow();
      this.form.materials = this.form.materials.filter(item => {
        return item.id !== this.currentMatId;
      });
      this.currentMatId = null;
      // if (tableName === "matTable") {
      //   this.form.materials = this.form.materials.filter(item => {
      //     return item.id !== this.currentMatId;
      //   });
      //   this.currentMatId = null;
      // } else {
      //   this.currentSheet.childMaterials = this.currentSheet.childMaterials.filter(
      //     item => {
      //       return item.id !== this.currentPartId;
      //     }
      //   );
      //   this.currentPartId = null;
      // }
    },

    // 用料部件名称下拉回显
    backValShow() {
      if (this.form.materials && this.form.materials.length > 0) {
        this.form.materials.forEach(item => {
          const obj = {
            name: item.partName,
            // 翻单时已清除部件id
            id: item.partId ? item.partId : null
          };
          this.$set(item, "partObj", obj);
        });
      }
    },

    backPart() {
      if (this.form.parts && this.form.parts.length > 0) {
        this.activeTabVal = this.form.parts[0].id;
        const tabObj = this.form.parts.find(item => {
          return item.id === this.activeTabVal;
        });
        this.currentTab = tabObj;
        this.queryCutPaperType();
        this.tableCheckFunction(tabObj);
        // 回显每个部件的纸张类型
        this.form.parts.forEach(part => {
          const obj = {
            label: part.paperWeight + "g" + part.paper,
            paperId: part.paperId,
            paperWeight: part.paperWeight
          };
          this.$set(part, "cutPaperType", obj);
        });
      } else {
        this.currentTab = {};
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
        row.frontC = [];
        this.colours.map(item => {
          row.frontC.push(item.value);
        });
        this.$forceUpdate();
      } else {
        row.frontC = [];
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
        this.colours.map(item => {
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

    // 打开工艺选择弹窗
    openProcessDialog(data, groupType, isUnion) {
      if (!this.editable && !this.showChangeProcess) return;
      if (data === null || data === undefined) {
        this.currentTableData = [];
      } else {
        this.currentTableData = [...data];
      }
      this.isUnion = isUnion;
      this.groupType = groupType;
      this.$nextTick(() => {
        this.$refs.prcstr.openProcessDialog();
        this.$refs.prcstr.getTypeByGroup(groupType);
      });
    },

    // 接收工艺组件返回的数组
    finishProcessSelect(list) {
      console.log(list, 'ssssssss')


      // // 复选框要有默认值false,否则无法勾选
      list.forEach(item => {
        // 如果原先传入数据有值，则不改变，新增数据无值，赋予默认值false
        item.hasOwnProperty("prod") ? "" : this.$set(item, "prod", true);
        item.qc ? "" : this.$set(item, "qc", false);
        // 带入工艺默认机台
        if (item.defaultMachineId && !item.machineId) {
          this.$set(item, "machineId", item.defaultMachineId);
        }
        // 预加载机台下拉选项，确保默认机台名称正确显示
        if (item.workGroup === "PREPRESS") {
          this.preMachineSelectVisible(true, item);
        } else if (item.workGroup === "PRINT") {
          this.machineSelectVisible(item);
        } else if (item.workGroup === "POSTPRINT") {
          this.queryAfterMachine(item);
        } else if (item.workGroup === "FORMING") {
          this.queryFormMach(item);
        }
      });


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
        list.forEach((item) => {
          Object.keys(groupType).forEach(key => {
            if (item.workGroup === key) {
              groupType[key].push(item)
            }
          })
        })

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
            // case "FORMING":
            //   this.$set(this.form, "formings", [...groupType[key]]);
            //   break;
          }
        })

      } else {
        //单选

        if (this.groupType === "PREPRESS") {
          this.$set(this.currentTab, "prepressDtos", [...list])
        }


        if (this.groupType === "PRINT") {

          this.$set(this.currentTab, "printDtos", [...list])
        }

        if (this.groupType === "PRINT") {
          this.$set(this.currentTab, "printDtos", [...list])
        }

        if (this.groupType === "POSTPRINT" && this.isUnion) {
          this.$set(this.currentTab, "afterDtos", [...list])
        }


        if (this.groupType === "FORMING") {
          this.$set(this.currentSheet, "childForms", [...list])
          this.toggleSelection("formingTable", this.currentSheet.childForms)
        }

        if (this.groupType === "POSTPRINT" && !this.isUnion) {
          this.$set(this.currentSheet, "childAfters", [...list]),
            this.toggleSelection(
              "sheetAfterTable",
              this.currentSheet.childAfters
            )
        }

      }




      this.groupType = ''
      this.tableCheckFunction(this.currentTab);
      this.$forceUpdate();
    },

    // 切换工单
    tabSheet(obj) {
      console.log('obj', obj);
      this.form.chids.forEach(item => {
        if (item.code !== obj.code) {
          this.$set(item, "isActive", false);
        }
      });
      this.$set(obj, "isActive", true);
      this.currentSheet = obj;
      this.backProdType();
      this.getProductType();
      this.sheetTableCheckFun(this.currentSheet);
    },


    // 成品类型下拉框出现回调
    queryProductType(e) {
      if (e) {
        this.getProductType();
      }
    },
    // 获取成品类型
    getProductType() {
      workOption.getProductType(this.currentSheet.businessType).then(res => {
        this.productType = res.data.content;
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
      workOption.getPrintRule().then(res => {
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
      workOption.getManuScript().then(res => {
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
      workOption.getProofing().then(res => {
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
      workOption.getWorkType().then(res => {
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
      workOption.getPackType().then(res => {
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
      workOption.getQcLevel().then(res => {
        this.qcLevel = res.data.content;
      });
    },

    // 获取拼版策略
    queryPasteupType() {
      workOption.getPastUp().then(res => {
        if (res.success) {
          this.pasteupType = EnumToArray(res.data);
        }
      });
    },


    pointCheck() {
      const plateData = this.getPrepressPlateData();
      if (!this.form.parts || this.form.parts.length === 0) {
        this.$message.warning("请添加部件");
        return false;
      }
      if (plateData &&
        plateData.setNumber % 2 === 1 &&
        this.currentTab.pasteupType === "DOUBLE"
      ) {
        this.$alert(
          "正反套印，制版套数最少为2，且套数必须为2的倍数，请修改！",
          "提示",
          {
            confirmButtonText: "确定"
          }
        );
        return false;
      }
      return true;
    },

    // 拼版为左右翻、天地翻时，正反印色相同
    changePrintColor() {
      this.currentTab.printDtos.forEach(item => {
        item.backC = item.frontC;
        item.backSc = item.frontSc;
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

    // 获取制版方式
    queryPlateType() {
      workOption.getPlateType().then(res => {
        if (res.success) {
          this.plateType = res.data.content;
        }
      });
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
      !this.currentTab.modelPartId
        ? (modelPartId = 0)
        : (modelPartId = this.currentTab.modelPartId);
      const res = await matrialOption.getPartPaper(modelPartId);
      if (res.success) {
        const list = res.data.content;
        if (list && list.length > 0) {
          list.forEach(item => {
            const label = item.weight + "g" + item.materialType;
            this.$set(item, "label", label);
          });
          this.currentPartPapers = list;
        }
      }
    },

    // 印机选择框下拉触发回调
    machineSelectVisible(row) {
      if (row) {
        queryAfterMachine(row.processId).then(res => {
          if (res.success) {
            const machines = (res.data && res.data.content) ? res.data.content : res.data || [];
            this.$set(row, "currentMachines", machines);
          }
        });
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
    // 查询成型设备
    queryFormMach(row) {
      if (row && row.processTypeId) {
        queryByProcessTypeId(row.processTypeId).then(res => {
          if (res.success) {
            const machines = (res.data && res.data.content) ? res.data.content : res.data || [];
            this.$set(row, "workFormMachines", machines);
          }
        });
      } else if (row && row.processId) {
        queryAfterMachine(row.processId).then(res => {
          if (res.success) {
            const machines = (res.data && res.data.content) ? res.data.content : res.data || [];
            this.$set(row, "workFormMachines", machines);
          }
        });
      }
    },
    // 查询印后设备
    queryAfterMachine(row) {
      if (row && row.processTypeId) {
        queryByProcessTypeId(row.processTypeId).then(res => {
          if (res.success) {
            const machines = (res.data && res.data.content) ? res.data.content : res.data || [];
            this.$set(row, "workAfterMachines", machines);
          }
        });
      } else if (row && row.processId) {
        queryAfterMachine(row.processId).then(res => {
          if (res.success) {
            const machines = (res.data && res.data.content) ? res.data.content : res.data || [];
            this.$set(row, "workAfterMachines", machines);
          }
        });
      }
    },

    // 查询印机
    queryMachine() {
      queryAllMachine().then(res => {
        if (res.success) {
          this.currentMachines = res.data.content;
        }
      });
    },

    // 合版表格复选框勾选:印前、印刷、印后
    tableCheckFunction(part) {
      this.toggleSelection("processTable", part.prepressDtos);
      this.toggleSelection("printTable", part.printDtos);
      this.toggleSelection("unionAfterTable", part.afterDtos);
    },

    // 工单表格复选：印后、成型
    sheetTableCheckFun(currentSheet) {
      this.toggleSelection("sheetAfterTable", currentSheet.childAfters);
      this.toggleSelection("formingTable", currentSheet.childForms);
    },

    // 回显表格复选
    toggleSelection(tableName, tableData) {
      this.$nextTick(() => {
        if (tableData && tableData.length > 0) {
          tableData.forEach(row => {
            if (row.prod) {
              this.$refs[tableName].toggleRowSelection(row, true);
            }
          });
        }
      });
    },

    /*
      description:表格全选事件--复选框回显解决
      @params:rows--全选的行  tableData--所触发的表格所属数据
    */
    handleSelectAll(rows, tableData) {
      if (rows.length > 0) {
        rows.forEach(row => {
          row.prod = true;
        });
      } else {
        if (tableData && tableData.length > 0) {
          tableData.forEach(row => {
            row.prod = false;
          });
        }
      }
    },

    /*
      description:列表选择项事件--改变对应行的prod生产：true/false
      @params:selection--已选择的行数组；row--当前选中的行对象
    */
    handleSelectionChange(selection, row) {
      const obj = selection.find(item => {
        return item === row;
      });
      obj ? (row.prod = true) : (row.prod = false);
    },


    // 裁切纸张类型选值变化
    cutPaperChange(obj) {
      this.currentTab.paperWeight = obj.weight;
      this.currentTab.paper = obj.materialType;
      this.currentTab.paperId = obj.materialTypeId;
    },

    // 获取编码
    getCodeType() {
      crudWork.queryPeintModel("PRODUCTION_UNION").then(res => {
        if (res.success) {
          this.codeType = res.data.content;
        }
      });
    },

    // 获取专色
    getSpecialColor() {
      crudWork.querySpecialColor().then(res => {
        if (res.success) {
          this.spcColors = res.data.content;
          this.spcColorsCopy = res.data.content;
        }
      });
    },
    upVisChange(e) {
      if (e) {
        this.getUnionPrs();
      }
    },

    // 获取联机工艺
    async getUnionPrs() {
      const res = await queryUnionPrsc();
      if (res.success) {
        this.unionPrs = res.data.content;
      }
    },
    // 印机选择下拉，空闲后面设备状态转字符串
    errorStateDesc(val) {
      if (Object.prototype.toString.call(val) == "[object Array]") {
        return val.toString();
      }
    },
    // 点击打印跳转
    printClick(item) {
      if (this.form.state === "SAVED" || this.form.state === "DELETED") {
        this.$message({
          message: "请先审核单据",
          type: "warning",
          duration: 1500
        });
        return;
      }
      const printTemplate = {
        main: [],
        prepress: [],
        cut: [],
        print: [],
        uAfter: [],
        corrugationDetails: [],
        formings: [],
        after: [],
        processFlow: [],
        materials: [],
        childs: [],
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
      const printDataObj = JSON.parse(JSON.stringify(this.form));
      printTemplate.childs = JSON.parse(JSON.stringify(printDataObj.chids));
      delete printDataObj.workMaterialDtoMap;
      let workRemark = ""; //备注
      printTemplate.childs.forEach(item => {
        delete item.workMaterialDtoMap;
        for (let key in item) {
          if (item[key] && Array.isArray(item[key])) delete item[key];
          if ((key = "model")) delete item["model"];
        }
        workRemark += item.code + ":" + item.workRemark + " ";
      });
      printDataObj.chids.forEach(item => {
        if (item.childForms.length != 0) {
          item.childForms.forEach(it => {
            it.remark = it.remark ? it.remark : "";
            it.machineName = it.machineName ? it.machineName : "";
            it.out = it.out ? "√" : "";
            it.prodName = item.prodName
            printTemplate.formings.push(Object.assign(it, { code: item.code }));
          });
        }
        if (item.childAfters.length != 0) {
          item.childAfters.forEach(it => {
            it.remark = it.remark ? it.remark : "";
            it.machineName = it.machineName ? it.machineName : "";
            it.out = it.out ? "√" : "";
            it.prodName = item.prodName

            printTemplate.after.push(Object.assign(it, { code: item.code }));
          });
        }
      });
      // 成型
      if (printTemplate.formings.length == 0) {
        printTemplate.formings[0] = {};
        printTemplate.formings[0].index = "";
        printTemplate.formings[0].remark = "";
        printTemplate.formings[0].machineName = "";
        printTemplate.formings[0].processName = "";
        printTemplate.formings[0].number = "";
        printTemplate.formings[0].loss = "";
        printTemplate.formings[0].out = "";
        printTemplate.formings[0].code = "";
        printTemplate.formings[0].prodName = "";
      } else {
        printTemplate.formings.forEach((res, index) => {
          res.index = index + 1;
          res.out = res.out ? "√" : "";
        });
      }
      // 印后
      if (printTemplate.after.length == 0) {
        printTemplate.after[0] = {};
        printTemplate.after[0].index = "";
        printTemplate.after[0].remark = "";
        printTemplate.after[0].machineName = "";
        printTemplate.after[0].processName = "";
        printTemplate.after[0].number = "";
        printTemplate.after[0].loss = "";
        printTemplate.after[0].out = "";
        printTemplate.after[0].code = "";
        printTemplate.after[0].prodName = "";
      } else {
        printTemplate.after.forEach((res, index) => {
          res.index = index + 1;
          res.out = res.out ? "√" : "";
        });
      }
      // 打印里面数组里不能套数组
      if (printDataObj.chids) {
        delete printDataObj.chids;
      }
      console.log(this.form, "this.form");

      // 工序
      this.form.processFlow.map(item => {
        printTemplate.processFlow.push({ processFlow: item });
      });
      printTemplate.processFlow.push({
        processFlow: this.form.formProcessFlow
      });
      this.form.materials.map(item => {
        delete item.partObj;
      });
      printTemplate.materials = JSON.parse(JSON.stringify(this.form.materials)); // 物料
      printTemplate.materials.forEach(s => {
        // 客来料转换
        s.guestMaterial = s.guestMaterial ? '客来料' : '';
        // 出库转换
        s.isOutStorage = s.isOutStorage ? "√" : '';
        // 切纸转换
        s.paperCut = s.paperCut ? "√" : '';
        s.cut = s.cut ? "√" : '';
      })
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
          positiveNumberKg: '',
          lostNumberKg: "",
          printLoss: "",
          postprintLoss: "",
          tieNum: "",
          guestMaterial: "",
          isOutStorage: "",
          paperCut: "",
          cut: "",
        });
      }
      for (const i in printDataObj.parts) {
        const item = printDataObj.parts[i] || "";
        // 印前
        item.prepressDtos.map(it => {
          delete it.machines;
          delete it.frontArchiveIds;
          delete it.backArchiveIds;
          it.printPlateSpec =
            item.printDtos.length > 0 ? item.printDtos[0].printPlateSpec : "";
          it.partName = item.name || "";
          it.plateDesc = item.plateDesc || "";
          // it.remark = item.prepressRemark || "";
          this.pasteupType.forEach(res => {
            if (item.pasteupType === res.value) {
              it.pasteupType = res.label || "";
            }
          });
          it.out = it.out ? "√" : "";
          it.spellNumber = item.spellNumber || '';
          it.frontArchiveCodes = printDataObj.parts[i].frontArchiveCodes || ""; // 正版号
          it.backArchiveCodes = printDataObj.parts[i].backArchiveCodes || ""; // 背版号
          printTemplate.prepress.push(it);
        });
        // 裁切
        printTemplate.cut.push({
          name: item.name || "",
          paper: item.paper || "",
          materialSpec: item.materialSpec || "",
          materialNumber: item.materialNumber || 0,
          openNumber: item.openNumber || "",
          materialLength: item.materialLength || 0,
          materialWidth: item.materialWidth || 0,
          print_number: item.print_number || "",
          cuttingRemark: item.cuttingRemark || "",
          remark: item.cuttingRemark || "",
          printNumber: item.printNumber || 0,
          paperWeight: item.paperWeight || 0
        });
        // 印刷
        item.printDtos.map(it => {
          delete it.machineObj;
          delete it.unionProcess;
          delete it.upObjs;
          delete it.currentMachines;
          it.partName = item.name || "";
          it.printLoss = item.printLoss || 0;
          it.postprintLoss = item.postprintLoss || 0;
          let list = [];
          if (it.pullGauge && it.pullGauge.length > 0) {
            it.pullGauge.forEach(pull => {
              list = [...list, ...this.pull.filter(val => val.value == pull)];
            })
            it.pullGauge = list ? list.map((item) => item.label).join(',') : '';
          } else {
            it.pullGauge = '';
          }
          // it.remark = item.printRemark || "";
          it.backC = JSON.stringify(...it.backC) || "";
          it.backSc = JSON.stringify(...it.backSc) || "";
          it.frontC = JSON.stringify(...it.frontC) || "";
          it.frontSc = JSON.stringify(...it.frontSc) || "";
          it.postNum = it.postNum || "";
          it.out = it.out ? "√" : "";
          printTemplate.print.push(it);
        });
        // 印后
        if (item.afterDtos.length == 0) {
          const it = {};
          it.partName = item.name || "";
          it.goldCodesList = item.goldCodesList || "";
          it.dieCode = item.dieCode || "";
          it.processName = item.processName || "";
          it.loss = item.loss || 0;
          it.size = item.size || "";
          it.number = item.number || 0;
          it.remark = it.remark || "";
          it.machineName = "";
          it.out = it.out ? "√" : "";
          printTemplate.uAfter.push(it);
        } else {
          item.afterDtos.map(it => {
            it.partName = item.name || "";
            it.goldCodesList = item.goldCodesList || "";
            it.dieCode = item.dieCode || "";
            it.out = it.out ? "√" : "";
            it.machineName = it.machineName || "";
            printTemplate.uAfter.push(it);
          });
        }
        // 瓦楞
        if (item.corrugationDetails.length == 0) {
          const it = {};
          it.sort = item.sort || "";
          it.usedKg = item.usedKg || 0;
          it.type = item.type || "";
          it.materialName = item.materialName || "";
          it.recipe = item.recipe || "";
          it.shrinkageThan = item.shrinkageThan || "";
          it.size = item.size || "";
          it.kg = item.kg || "";
          printTemplate.corrugationDetails.push(it);
        } else {
          item.corrugationDetails.map(it => {
            const itt = JSON.parse(JSON.stringify(it));
            itt.kg = it.usedKg || 0;
            printTemplate.corrugationDetails.push(itt);
          });
        }
        printDataObj.corrugationNumber = item.corrugationNumber || 0;
        printDataObj.corrugationSize = item.corrugationSize || "";
        printDataObj.heightDirection = item.heightDirection || "";
      }

      delete printDataObj.formings;
      delete printDataObj.after;
      delete printDataObj.processFlow;
      delete printDataObj.materials;
      delete printDataObj.parts;
      delete printDataObj.model;
      this.printRule.forEach(res => {
        if (printDataObj.printRuleId === res.id) {
          printDataObj.printRuleId = res.name || "";
        }
      });

      printTemplate.main.push(printDataObj); // 工单
      // console.log("printTemplate", printTemplate)
      // 打印

      const templateId = item.reportId;
      const obj = [];
      printTemplate.main[0].workRemark = workRemark;
      printTemplate.main[0].workBag = printTemplate.main[0].workBag.toString();
      printTemplate.main[0].workBagCodes = this.form.chids[0].workBagCodes;
      // 筛选不印-印前
      printTemplate.prepress.forEach(item => {
        if (item.pasteupType != '不印') {
          printTemplate.prepressNoPrint.push(item)
        }
      });
      if (printTemplate.prepressNoPrint.length === 0) {
        let it = {};
        it.out = "";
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
      printTemplate.print.forEach(item => {
        if (item.pasteupType != '不印') {
          printTemplate.printNoPrint.push(item)
        }
      });
      if (printTemplate.printNoPrint.length <= 0) {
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
      printTemplate.materials.forEach(item => {
        // 筛选用料-主料  原料/自来料/托管料/瓦楞为主料
        if (
          item.workMaterial == 'PAPER' ||
          item.workMaterial == 'SELF_PAPER' ||
          item.workMaterial == 'HELD_PAPER' ||
          item.workMaterial == 'CORRUGATED'
        ) {
          printTemplate.mainMaterials.push(item)
        }
        // 筛选用料-辅料  辅料/版材/油墨/其他/配件为辅料
        if (
          item.workMaterial == 'ACCESSORIES' ||
          item.workMaterial == 'PANEL' ||
          item.workMaterial == 'PRINTINK' ||
          item.workMaterial == 'OTHERS' ||
          item.workMaterial == '配件'
        ) {
          printTemplate.ingredMaterials.push(item)
        }
      })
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
          positiveNumberKg: '',
          lostNumberKg: "",
          printLoss: "",
          postprintLoss: "",
          tieNum: "",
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
          positiveNumberKg: '',
          lostNumberKg: "",
          printLoss: "",
          postprintLoss: "",
          tieNum: "",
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
      material.forEach(item => {
        item.comboNumber = printTemplate.prepress[0].comboNumber;
        item.materialSpec = printTemplate.cut[0].materialSpec;
        if (item.workMaterial == "PAPER") {
          item.dieCode = '';
          main.push(item);
        } else if (item.workMaterial == "CORRUGATED") {
          item.cuttingRemark = "";
          item.materialSpec = "";
          corrug.push(item);
        } else {
          item.dieCode = '';
          item.cuttingRemark = "";
          item.materialSpec = "";
          other.push(item);
        }
      });
      if (corrug.length > 0) {
        corrug.forEach(item => {
          if (printTemplate.after.length > 0) {
            for (let i = 0; i < printTemplate.after.length; i++) {
              if (item.partName == printTemplate.after[i].partName) {
                item.dieCode = printTemplate.after[i].dieCode;
              }
            }
          } else {
            item.dieCode = '';
          }
        })
      }
      printTemplate.materialsCut = [...main, ...corrug, ...other];
      // 为 materialsCut 增加 materialSpec：开料尺寸
      if (printTemplate.cut && printTemplate.cut.length > 0) {
        printTemplate.materialsCut.forEach(item => {
          const matched = printTemplate.cut.find(c => c.name === item.partName);
          item.materialSpec = matched ? matched.materialSpec : (item.materialSpec || "");
        });
      }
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
          positiveNumberKg: '',
          lostNumberKg: "",
          printLoss: "",
          postprintLoss: "",
          tieNum: "",
          cuttingRemark: "",
          materialSpec: "",
          guestMaterial: "",
          isOutStorage: "",
          paperCut: "",
          cut: "",
        });
      }
      obj.push(printTemplate.main);
      obj.push(printTemplate.prepress);
      obj.push(printTemplate.cut);
      obj.push(printTemplate.print);
      obj.push(printTemplate.uAfter);
      obj.push(printTemplate.formings);
      obj.push(printTemplate.after);
      obj.push(printTemplate.processFlow);
      obj.push(printTemplate.materials);
      obj.push(printTemplate.corrugationDetails);
      obj.push(printTemplate.childs);
      obj.push(printTemplate.prepressNoPrint);
      obj.push(printTemplate.printNoPrint);
      obj.push(printTemplate.mainMaterials);
      obj.push(printTemplate.ingredMaterials);
      obj.push(printTemplate.materialsCut);
      console.log("工单打印", obj, printTemplate.childs);

      const params = {
        templateId: templateId,
        json: JSON.stringify(obj),
        format: "pdf",
        inline: true
      };
      previewForm(params)
        .then(res => {
          if (res.code == 0 && res.data) {
            window.open(`${this.baseURL}/pdf/${res.data}`);
          } else {
            Notification.error({
              title: res.msg
            });
          }
        })
        .catch(() => { });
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

    // 获取拼版信息
    async getPinbanInfo() {
      if (!this.form.id) {
        return this.$message({
          message: "请先保存工单",
          type: "warning"
        });
      }
      if (
        !this.form.parts ||
        !this.form.parts.find(item => item.id === this.activeTabVal)
      ) {
        return this.$message({
          message: "请先保存部件",
          type: "warning"
        });
      }
      this.loading = true;
      this.workSheet.workId = this.form.id;
      this.workSheet.workCode = this.form.code;
      this.workSheet.prodName = this.form.prodName;
      this.workSheet.customerName = this.form.customerName;
      this.workSheet.partName = this.currentTab.name;
      this.$alert("文件正在生成请稍等", "提示", {
        confirmButtonText: "确定"
      });
      try {
        const res = await axios.get(this.HYBRID_API + "/Spell", {
          params: {
            code: this.workSheet.workCode
          }
        });
        if (res.success) {
          this.loading = false;
        } else {
          this.loading = false;
        }
      } catch (error) {
        console.log(error, "error");
        this.$notify({
          title: "警告",
          message: "失败",
          type: "warning"
        });
        this.loading = false;
      }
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

    // 变更物料
    async ChangeWorkMaterial() {
      if (this.showChangeProcess) {
        let workAfterDtoList = []
        let workFormingDtoList = []

        let oldForming = []
        let newForming = []
        this.oldProcess.chids.map(item => item.childForms).forEach(item => {
          oldForming.push(...item.map(i => i))
        })
        this.form.chids.map(item => item.childForms).forEach(item => {
          newForming.push(...item.map(i => i))
        })

        // 成型
        oldForming.forEach(oldItem => {
          newForming.forEach(newItem => {
            if (newItem.id && oldItem.id == newItem.id && oldItem.processId === newItem.processId) {
              workFormingDtoList.push({
                ...newItem,
                changeContent: 2,
                workCode: this.form.code,
                workId: this.form.id
              })
            }
          })
        })

        // 获取新增
        newForming.forEach((newItem, index) => {
          newItem.sort = index * 1 + 1
          if (!newItem.id) {
            workFormingDtoList.push({
              ...newItem,
              changeContent: 1,
              workCode: this.form.code,
              workId: this.form.id
            })
          }
        })
        // 删除
        let deleteForming = oldForming.filter(item => newForming.filter(nItem => nItem.id && nItem.id === item.id).length < 1)
        if (deleteForming.length) {
          deleteForming.forEach(item => {
            item.changeContent = 3
            workFormingDtoList.push(item)
          })
        }




        // 印后
        const mapOldAfter = []
        const mapNewAfter = []
        this.oldProcess.parts.forEach(item => {
          mapOldAfter.push(...item.afterDtos)
        })
        this.form.parts.forEach(item => {
          item.afterDtos.forEach((aItem, index) => {
            if (!aItem.partId) {
              aItem.partId = item.id
            }
            aItem.sort = index * 1 + 1
          })
          mapNewAfter.push(...item.afterDtos)
        })
        // 更新
        mapOldAfter.forEach(oldItem => {
          mapNewAfter.forEach(newItem => {
            if (newItem.id && oldItem.id == newItem.id && oldItem.processId === newItem.processId) {
              newItem.number = newItem.number * 1
              workAfterDtoList.push({
                ...newItem,
                changeContent: 2,
                workCode: this.form.code,
                workId: this.form.id
              })
            }
          })
        })
        // 获取新增
        mapNewAfter.forEach(newItem => {
          if (!newItem.id) {
            workAfterDtoList.push({
              ...newItem,
              changeContent: 1,
              workCode: this.form.code,
              workId: this.form.id
            })
          }
        })
        // 删除
        let deleteAfter = mapOldAfter.filter(item => mapNewAfter.filter(nItem => nItem.id && nItem.id === item.id).length < 1)
        if (deleteAfter.length) {
          deleteAfter.forEach(item => {
            item.changeContent = 3
            workAfterDtoList.push(item)
          })
        }
        console.log({
          customerId: this.form.customerId,
          workAfterDtoList,
          workFormingDtoList
        })

        this.changeWorkMaterialLoading = true
        const res = await matrialOption
          .changeWorkProcess({
            customerId: this.form.customerId,
            workAfterDtoList: workAfterDtoList.filter(item => item.changeContent !== 2),
            workFormingDtoList: workFormingDtoList.filter(item => item.changeContent !== 2)
          })
        if (!res.success) {
          this.$message.error("更改工艺失败");
          this.changeWorkMaterialLoading = false
          return
        }

        this.$message.success("更改工艺成功");
        this.changeWorkMaterialLoading = false

        console.log(this.showChangeProcess, this.oldProcess, 'showChangeProcess')
      }
      if (this.showChangeWorkMaterial) {
        const materials = JSON.parse(JSON.stringify(this.form.materials));
        materials.forEach(item => {
          if (item.isNew) item.id = null;
        });
        const params = Object.assign(
          { materialList: materials },
          { workId: this.form.id }
        );
        matrialOption.changeWorkMaterial(params).then(res => {
          if (res.success) this.$message.success("更改用料成功");
        });
      }
      // 备注变更
      if (this.showChangeRemark) {
        this.changeWorkMaterialLoading = true;
        let res = await crudWork.changeRemark(this.form);
        if (res.success) {
          this.changeWorkMaterialLoading = false;
          this.$message.success("变更备注成功!")
        } else {
          this.$message.error("变更备注失败!");
          this.changeWorkMaterialLoading = false;
        }
      }

    },
    // 请求客户数据
    getCustomer() {
      // const cusUrl = "/base/customer";
      const cusUrl = "/acl/combo/customerAll"
      initData(cusUrl).then(res => {
        console.log("#$R#$$%^", res);
        if (res.success) {
          this.dieCustomers = JSON.parse(JSON.stringify(res.data.content));
        }
      });
    },
    //印前设备 根据工艺id查询设备
    preMachineSelectVisible(type, row) {
      if (type) {
        if (row && row.processId) {
          crudWork.getProcessMachine(row.processId).then(res => {
            if (res.success) {
              this.$set(row, "machines", res.data.content);
            }
          });
        }
      }
    },
    //获取切纸设备
    getCutMachine() {
      crudWork.workCutMachine().then(res => {
        if (res.success) {
          this.cutMachines = res.data.content
        }
      });
    },
    initDieList() {
      if (this.form.parts.length) {
        this.form.parts.forEach((item) => {
          if (item.dieCodes && item.dieCodes.length) {
            const list = item.dieCodes.map((item) => item.code).join("  ,  ");
            this.$set(item, "dieCodeList", list);
          }
        });
      }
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

  }
};
