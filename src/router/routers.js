import Vue from "vue";
import Router from "vue-router";
import Layout from "../layout/index";

Vue.use(Router);

export const constantRouterMap = [
  {
    path: "/login",
    meta: { title: " 智能印刷管理系统", noCache: true },
    component: (resolve) => require(["@/views/login"], resolve),
    hidden: true,
  },
  {
    path: "/authorization",
    meta: { title: " 智能印刷管理系统", noCache: true },
    component: (resolve) => require(["@/views/authorization"], resolve),
    hidden: true,
  },
  {
    path: "/404",
    component: (resolve) => require(["@/views/features/404"], resolve),
    hidden: true,
  },
  {
    path: "/401",
    component: (resolve) => require(["@/views/features/401"], resolve),
    hidden: true,
  },
  // 计划排产
  {
    path: "/plan",
    component: (resolve) => require(["@/views/product/plan/index"], resolve),
    hidden: true,
  },
  // 生产计划-印刷
  {
    path: "/mes/print",
    component: (resolve) =>
      require(["@/views/product/mes/print/index"], resolve),
    hidden: true,
  },

  // 生产计划-制版
  {
    path: "/mes/plate",
    component: (resolve) =>
      require(["@/views/product/mes/plate/index"], resolve),
    hidden: true,
  },
  // 生产计划-切纸
  {
    path: "/mes/plancut",
    component: (resolve) =>
      require(["@/views/product/mes/plancut/index"], resolve),
    hidden: true,
  },
  // 印后
  {
    path: "/mes/after",
    component: (resolve) =>
      require(["@/views/product/mes/after/index"], resolve),
    hidden: true,
  },
  // 报业
  {
    path: "/mes/baoYe",
    component: (resolve) =>
      require(["@/views/product/mes/baoYe/index"], resolve),
    hidden: true,
  },
  // 成型
  {
    path: "/mes/molding",
    component: (resolve) =>
      require(["@/views/product/mes/molding/index"], resolve),
    hidden: true,
  },
  // 瓦楞报工
  {
    path: "/mes/corrugated",
    component: (resolve) =>
      require(["@/views/product/mes/corrugated/index"], resolve),
    hidden: true,
  },
  // 印刷执行v2
  {
    path: "/mes/printV2",
    component: (resolve) =>
      require(["@/views/product/mes/printV2/index"], resolve),
    hidden: true,
  },
  // 生产执行v2
  {
    path: "/mes/ipmProduction",
    component: (resolve) =>
      require(["@/views/product/mes/ipmProduction/index"], resolve),
    hidden: true,
    children: [
      //主页
      {
        path: "",
        component: (resolve) =>
          require([
            "@/views/product/mes/ipmProduction/dashboard/index",
          ], resolve),
      },
      //任务中心
      {
        path: "Task",
        component: (resolve) =>
          require(["@/views/product/mes/ipmProduction/Task/index"], resolve),
      },
      //数据中心
      {
        path: "Data",
        component: (resolve) =>
          require(["@/views/product/mes/ipmProduction/Data/index"], resolve),
      },
      //保障中心
      {
        path: "Support",
        component: (resolve) =>
          require(["@/views/product/mes/ipmProduction/Support/index"], resolve),
      },
      //监控中心
      {
        path: "Monitoring",
        component: (resolve) =>
          require([
            "@/views/product/mes/ipmProduction/Monitoring/index",
          ], resolve),
      },
      //绩效中心
      {
        path: "Performance",
        component: (resolve) =>
          require([
            "@/views/product/mes/ipmProduction/Performance/index",
          ], resolve),
      },
      //操作中心
      {
        path: "Operation",
        component: (resolve) =>
          require([
            "@/views/product/mes/ipmProduction/Operation/index",
          ], resolve),
      },
    ],
  },
  // 报工
  {
    path: "/mes/reportWorkload",
    component: (resolve) =>
      require(["@/views/product/mes/reportWorkload/index"], resolve),
    hidden: true,
  },
  {
    path: "/fullview",
    component: (resolve) =>
      require(["@/views/product/fullview/index"], resolve),
    hidden: true,
  },
  // 手机端权限
  {
    path: "/appPermission",
    component: (resolve) =>
      require(["@/views/system/AppPermission/index"], resolve),
    hidden: true,
  },

  {
    path: "/redirect",
    component: Layout,
    hidden: true,
    children: [
      {
        path: "/redirect/:path*",
        component: (resolve) => require(["@/views/features/redirect"], resolve),
      },
    ],
  },
  {
    path: "/user",
    component: Layout,
    hidden: true,
    redirect: "noredirect",
    children: [
      {
        path: "center",
        component: (resolve) =>
          require(["@/views/system/user/center"], resolve),
        name: "个人中心",
        meta: { title: "个人中心" },
      },
    ],
  },
  {
    path: "/",
    component: Layout,
    redirect: "/dashboard",
    children: [
      {
        path: "dashboard",
        component: (resolve) => require(["@/views/home"], resolve),
        name: "Dashboard",
        meta: { title: "首页", icon: "index", affix: true, noCache: true },
      },
    ],
  },
  {
    path: "/warehouse/outStorage/outStorageReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "OutStorageReceipt",
        component: (resolve) =>
          require(["@/views/warehouse/outStorage/AddEditReview"], resolve),
        meta: { title: "出库查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/warehouse/surplus/surplusReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "SurplusReceipt",
        component: (resolve) =>
          require(["@/views/warehouse/surplus/AddEditReview"], resolve),
        meta: { title: "节余料查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/warehouse/circulatePaper/borrowingPaperReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "BorrowingPaperReceipt",
        component: (resolve) =>
          require([
            "@/views/warehouse/circulatePaper/BorrowingPaper/AddEditReview",
          ], resolve),
        meta: { title: "借纸单查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/warehouse/circulatePaper/returningPaperReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "ReturningPaperReceipt",
        component: (resolve) =>
          require([
            "@/views/warehouse/circulatePaper/ReturningPaper/AddEditReview",
          ], resolve),
        meta: { title: "还纸单查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/warehouse/inStorage/inStorageReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "InStorageReceipt",
        component: (resolve) =>
          require(["@/views/warehouse/inStorage/AddEditReview"], resolve),
        meta: { title: "入库查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/warehouse/checkVoucher/checkVoucherReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "CheckVoucherReceipt",
        component: (resolve) =>
          require(["@/views/warehouse/checkVoucher/AddEditReview"], resolve),
        meta: { title: "盘点单查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/warehouse/transVoucher/TransVoucherReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "TransVoucherReceipt",
        component: (resolve) =>
          require(["@/views/warehouse/transVoucher/AddEditReview"], resolve),
        meta: { title: "调拨单查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/warehouse/inStorageAdjust/InStorageAdjustReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "InStorageAdjustReceipt",
        component: (resolve) =>
          require(["@/views/warehouse/inStorageAdjust/AddEditReview"], resolve),
        meta: { title: "调整单查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/business/order/orderReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "OrderReceipt",
        component: (resolve) =>
          require(["@/views/business/order/components/AddEditReview"], resolve),
        meta: { title: "订单查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/product/worksheet/workOrderDetails",
    component: Layout,
    children: [
      {
        // 普通工单/其他工单
        path: "/",
        name: "WorkOrderDetails",
        component: (resolve) =>
          require(["@/views/product/work/module/form"], resolve),
        props: true,
        meta: { title: "工单查看", noCache: false },
        hidden: true,
      },
      {
        // 合板工单
        path: "UWorkOrderDetails",
        name: "UWorkOrderDetails",
        component: (resolve) =>
          require(["@/views/product/work/module/CombinedForm"], resolve),
        props: true,
        meta: { title: "合板工单查看", noCache: false },
        hidden: true,
      },
      {
        // bom/报业
        path: "BomWorkOrderDetails",
        name: "BomWorkOrderDetails",
        component: (resolve) =>
          require(["@/views/product/bom/module/form"], resolve),
        props: true,
        meta: { title: "报业工单查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/business/sale/saleReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "SaleReceipt",
        component: (resolve) =>
          require(["@/views/business/sale/order/AddEditReview"], resolve),
        meta: { title: "销售单查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/business/sale/goodsReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "GoodsReceipt",
        component: (resolve) =>
          require(["@/views/business/sale/goodsReturn/AddEditReview"], resolve),
        meta: { title: "销售退货单查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/qc/quality/qualityReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "QualityReceipt",
        component: (resolve) =>
          require(["@/views/qc/quality/AddEditReview"], resolve),
        meta: { title: "质量检验查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/qc/qcexception/qcexceptionReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "QcexceptionReceipt",
        component: (resolve) =>
          require(["@/views/qc/qcException/AddEditReview"], resolve),
        meta: { title: "质量异常查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/out/out/outReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "OutReceipt",
        component: (resolve) =>
          require(["@/views/out/out/modul/AddEditReview"], resolve),
        meta: { title: "外协单查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/purchase/requisition/requisitionReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "RequisitionReceipt",
        component: (resolve) =>
          require(["@/views/purchase/requisition/AddEditReview"], resolve),
        meta: { title: "请购单查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/purchase/requisition/enquiryOrderReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "EnquiryOrderReceipt",
        component: (resolve) =>
          require(["@/views/purchase/enquiryOrder/AddEditReview"], resolve),
        meta: { title: "询价单查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/purchase/requisition/priceParityReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "PriceParityReceipt",
        component: (resolve) =>
          require(["@/views/purchase/priceParity/AddEditReview"], resolve),
        meta: { title: "比价单查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/purchase/purchaseOrder/purchaseOrderReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "PurchaseOrderReceipt",
        component: (resolve) =>
          require(["@/views/purchase/purchaseOrder/AddReviewOrder"], resolve),
        meta: { title: "采购单查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/purchase/purchaseOrder/orderbackReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "OrderbackReceipt",
        component: (resolve) =>
          require(["@/views/purchase/orderback/AddReviewOrderBack"], resolve),
        meta: { title: "采购单退货单查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/purchase/purchaseOrder/corrugatedPurchaseOrderReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "CorrugatedPurchaseOrderReceipt",
        component: (resolve) =>
          require([
            "@/views/purchase/CorrugatedPurchaseOrder/AddReviewOrder",
          ], resolve),
        meta: { title: "瓦楞采购单查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/bill/receipt/proceedsReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "ProceedsReceipt",
        component: (resolve) =>
          require(["@/views/bill/receipt/AddReviewReceipt"], resolve),
        meta: { title: "收款管理查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/bill/payment/paymentReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "PaymentReceipt",
        component: (resolve) =>
          require(["@/views/bill/payment/AddReviewReceipt"], resolve),
        meta: { title: "付款管理查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/bill/refund/refundReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "RefundReceipt",
        component: (resolve) =>
          require(["@/views/bill/refund/AddReviewRefund"], resolve),
        meta: { title: "收货退款查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/bill/refund/PaymentRefund",
    component: Layout,
    children: [
      {
        path: "/",
        name: "PaymentRefund",
        component: (resolve) =>
          require(["@/views/bill/paymentRefund/AddReviewRefund"], resolve),
        meta: { title: "付款退款查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/bill/invoice/InvoiceReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "InvoiceReceipt",
        component: (resolve) =>
          require(["@/views/bill/invoice/AddEditReview"], resolve),
        meta: { title: "发票管理查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/bill/invoice/salesInvoice",
    component: Layout,
    children: [
      {
        path: "/",
        name: "SalesInvoice",
        component: (resolve) =>
          require(["@/views/bill/salesInvoice/AddEditReview"], resolve),
        meta: { title: "销售发票查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/bill/invoice/outInvoice",
    component: Layout,
    children: [
      {
        path: "/",
        name: "OutInvoice",
        component: (resolve) =>
          require(["@/views/bill/outInvoice/AddEditReview"], resolve),
        meta: { title: "外协发票查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/bill/invoice/purchaseInvoice",
    component: Layout,
    children: [
      {
        path: "/",
        name: "PurchaseInvoice",
        component: (resolve) =>
          require(["@/views/bill/purchaseInvoice/AddEditReview"], resolve),
        meta: { title: "采购发票查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/bill/verifyCustomer/VerifyCustomerReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "VerifyCustomerReceipt",
        component: (resolve) =>
          require([
            "@/views/bill/verifyCustomer/module/AddEditReview",
          ], resolve),
        meta: { title: "客户往来对账查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/bill/verifySupplier/VerifySupplierReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "VerifySupplierReceipt",
        component: (resolve) =>
          require([
            "@/views/bill/verifySupplier/module/AddEditReview",
          ], resolve),
        meta: { title: "供应商往来对账查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/bill/verifyOut/VerifyOutReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "VerifyOutReceipt",
        component: (resolve) =>
          require(["@/views/bill/verifyOut/module/AddEditReview"], resolve),
        meta: { title: "外协往来对账查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/product/workshopPicking/workshopPickingReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "WorkshopPickingReceipt",
        component: (resolve) =>
          require([
            "@/views/product/workshopPicking/module/AddEditReview",
          ], resolve),
        meta: { title: "车间领料查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/product/paperJob/supper",
    component: Layout,
    children: [
      {
        path: "/",
        name: "Supper",
        component: (resolve) => require(["@/components/supperDialog"], resolve),
        meta: { title: "补纸查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/product/paperJob/supple",
    component: Layout,
    children: [
      {
        path: "/",
        name: "Supple",
        component: (resolve) => require(["@/components/suppleDialog"], resolve),
        meta: { title: "补版查看", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/business/productionProcess/orderTraceReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "OrderTraceReceipt",
        component: (resolve) =>
          require([
            "@/views/business/productionProcess/components/AddEditReview",
          ], resolve),
        meta: { title: "订单进程日志", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/business/productionProcess/productionProcessReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "ProductionProcessReceipt",
        component: (resolve) =>
          require([
            "@/views/business/productionProcess/components/AddEditReview",
          ], resolve),
        meta: { title: "进程日志", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/qc/qcPlan/qcPlanReceipt",
    component: Layout,
    children: [
      {
        path: "/",
        name: "QcPlanReceipt",
        component: (resolve) =>
          require(["@/views/qc/qcPlan/module/AddEditReview"], resolve),
        meta: { title: "质检方案编辑", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/help/luckyexcel",
    component: Layout,
    children: [
      {
        path: "/",
        name: "luckyexcel",
        component: (resolve) =>
          require(["@/views/help/luckyexcel/index"], resolve),
        meta: { title: "luckyexcel", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/formula/formulaData/module/AddEditReview",
    component: Layout,
    children: [
      {
        path: "/",
        name: "FormulaData",
        component: (resolve) =>
          require([
            "@/views/formula/formulaData/module/AddEditReview",
          ], resolve),
        meta: { title: "操作数据源", noCache: false },
        hidden: true,
      },
    ],
  },
  {
    path: "/formula/customizationFormula/module/AddEditReview",
    component: Layout,
    children: [
      {
        path: "/",
        name: "CustomizationFormula",
        component: (resolve) =>
          require([
            "@/views/formula/customizationFormula/module/AddEditReview",
          ], resolve),
        meta: { title: "操作自定义公式", noCache: false },
        hidden: true,
      },
    ],
  },

  // 数字大屏
  /*{
    path: "/statistics/kanban",
    meta: { title: "数字大屏", noCache: true },
    component: (resolve) =>
      require(["@/views/statistics/kanban/index"], resolve),
    create: true,
  },*/
  //生产总量看看板
  {
    path: "/statistics/production",
    meta: { title: "生产总览", noCache: true },

    component: (resolve) =>
      require(["@/views/statistics/kanban/module/production/index"], resolve),
    hidden: true,
  },
  // 设备（车间）看板
  {
    path: "/statistics/workshopEquipment",
    meta: { title: "车间设备", noCache: true },
    component: (resolve) =>
      require([
        "@/views/statistics/kanban/module/workshopEquipment/index",
      ], resolve),
    hidden: true,
  },
  // 产量明细大屏
  {
    path: "/statistics/productDetails",
    name: "产量明细大屏",
    meta: { title: "产量明细大屏" },
    component: (resolve) =>
      require([
        "@/views/statistics/kanban/module/productDetails/index",
      ], resolve),
    hidden: true,
  },
  {
    path: "/statistics/AbnormalProduction",
    name: "生产过程异常看板",
    component: (resolve) =>
      require([
        "@/views/statistics/kanban/module/AbnormalProduction/index",
      ], resolve),
    meta: { title: "生产过程异常看板" },
    hidden: true,
  },
  {
    path: "/statistics/QualityAnalysis",
    name: "质量分析大屏",
    component: (resolve) =>
      require([
        "@/views/statistics/kanban/module/qualityAnalysis/index",
      ], resolve),
    meta: { title: "质量分析大屏" },
    hidden: true,
  },
  {
    path: "/statistics/DeliveryManagement",
    name: "交期管理大屏",
    component: (resolve) =>
      require([
        "@/views/statistics/kanban/module/DeliveryManagement/index",
      ], resolve),
    meta: { title: "交期管理大屏" },
    hidden: true,
  },
  {
    path: "/statistics/SummaryOfProduction",
    name: "产量汇总大屏",
    component: (resolve) =>
      require([
        "@/views/statistics/kanban/module/SummaryOfProduction/index",
      ], resolve),
    meta: { title: "产量汇总大屏" },
    hidden: true,
  },
  {
    path: "/statistics/LargeLoadScreen",
    name: "负载大屏",
    component: (resolve) =>
      require([
        "@/views/statistics/kanban/module/LargeLoadScreen/index",
      ], resolve),
    meta: { title: "负载大屏" },
    hidden: true,
  },
  // 生产计划总表
  {
    path: "/statistics/productionPlan",
    component: Layout,
    hidden: true,
    children: [
      {
        path: "/",
        name: "生产计划总表",
        component: (resolve) =>
          require(["@/views/statistics/productionPlan/index"], resolve),
        meta: { title: "生产计划总表" },
      },
    ],
  },
];

export default new Router({
  mode: "hash",
  // mode: 'history',
  scrollBehavior: () => ({ y: 0 }),
  routes: constantRouterMap,
});
