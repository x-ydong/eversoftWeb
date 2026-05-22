<template>
  <div class="app-container" v-loading="orderLoading">
    <div class="add">
      <div>
        <div class="buttons-bar">
          <div class="buttons">
            <template v-for="(item, index) in add.buttonList">
              <el-button
                v-if="
                  includeBtn(item.btnPermissionSingle) &&
                  item.status.includes(state)
                "
                :key="index"
                style="margin: 5px"
                :type="item.col"
                size="mini"
                @click="handleButtonClick(item.type)"
                :disabled="ORDER_OCCUPY"
              >
                {{ item.text }}
              </el-button>
            </template>
            <!-- 下查 -->
            <el-popover
              v-if="this.reviewData.state == 'SUBMITTED'"
              ref="showDownSearch"
              v-model="showDownPopover"
              placement="bottom"
              width="140"
              trigger="click"
              @show="showDownList"
            >
              <el-cascader-panel
                ref="downCascaderRef"
                :options="downOrderList"
                @expand-change="handleExpandChange"
                @change="clickOrder"
              ></el-cascader-panel>
              <el-button
                style="margin: 5px"
                slot="reference"
                size="mini"
                type="primary"
              >下查</el-button>
            </el-popover>
            <template-print
              v-if="
                this.reviewData.state == 'REVIEWED' ||
                this.reviewData.state == 'SUBMITTED' ||
                this.reviewData.state == 'FINISHED' ||
                (this.reviewData.state == 'SAVED' && this.reviewData.id)
              "
              style="box-sizing: border-box; margin-bottom: 5px"
              :module-name="'SALE_ORDER'"
              :print-template="printTemplate"
            />
          </div>
          <div class="ordercode">
            <el-checkbox
              v-model="otherParams.isInvoice"
              style="margin-right: 30px; float: left"
              >订单开票</el-checkbox
            >
            <div style="float: right">
              <span style="margin-right: 10px">订单号:</span
              ><span>{{ reviewData.code }}</span>
            </div>
          </div>
        </div>
      </div>
      <!-- 客户 -->
      <AdvancedForm
        ref="addForm_upper_father"
        :form-name="'addForm_upper'"
        :configuration="add.configurationUpper"
        :delivery-button-data="add.buttonData"
        :delivery-button-show="add.buttonShow"
        @chooseDialog="handleChooseDialog"
        @change="handleChange"
        @selectChange="handleSelectChange"
      />
      <!-- 物料 -->
      <div style="position: relative">
        <div class="material">
          <!-- <div class="btns" v-if="orderState"> -->
          <div class="btns">
            <el-tag type="info" effect="plain"
              >成品个数：{{ tabList.length }}</el-tag
            >
            <el-button
              size="mini"
              style="margin-top: 5px"
              @click="showPartDialog"
              v-if="reviewData.resourceType !== '核报价'"
            >
              生产规划
            </el-button>
            <el-button
              v-permission="['admin', 'order:partialShipment']"
              size="mini"
              style="margin-top: 5px"
              @click="partialShipmentClick"
            >
              分批发货
            </el-button>
            <el-button
              v-if="reviewData.state === 'SUBMITTED' && showStamp === false"
              size="mini"
              type="warning"
              style="margin-top: 5px"
              @click="handleShutDown"
            >
              终止
            </el-button>
            <el-button
              v-if="showStamp === true"
              size="mini"
              type="danger"
              plain
              disabled
              style="margin-top: 5px"
            >
              已终止
            </el-button>
            <template v-if="orderState">
              <el-button
                v-for="(item, index) in lowerBtns"
                :key="index"
                style="margin: 5px"
                size="mini"
                @click="handleBtnClick(item.type)"
                :loading="item.loadingState"
                >{{ item.text }}</el-button
              >
            </template>
          </div>
        </div>
        <el-tabs v-model="activeName" @tab-click="handleClick">
          <el-tab-pane
            v-for="(item, index) in tabList"
            :key="index"
            :label="formatLabel(item)"
            :name="String(index)"
          >
            <stamp v-if="showAllStamp" />
            <AdvancedForm
              :ref="`addForm_lower_material_${index}`"
              :form-name="`addForm_lower_${index}`"
              :configuration="item"
              :delivery-button-data="add.buttonData"
              :delivery-button-show="add.buttonShow"
              @chooseDialog="handleChooseDialog"
              @selectChange="handleSelectChange"
              @inputChange="formInputChange"
              @inputChange2="formInputChange2"
              @handleCheckBoxChange="handleCheckBoxChange"
            />
            <!-- 订单其他费用 -->
            <div v-if="isOtherPay == 'true'">
              <el-divider />
              <div>
                <AdvancedForm
                  :ref="`formMiddle_${index}`"
                  :form-name="`formMiddle_${index}`"
                  :hide-page="true"
                  :configuration="add.configurationMiddle"
                  :table-data="form[index].otherCostDtoList"
                  :table-height="550"
                  :min-height="400"
                  @tableBtnClick="tableBtnClick"
                  @cell_change="handleTableChange"
                  @row_change="handleRowChange"
                />
              </div>
            </div>
            <div class="buttons-bar margintop">
              <div class="buttons">
                <el-form
                  ref="form"
                  :model="form[index]"
                  label-width="83px"
                  inline
                >
                  <div v-if="showList === 'PILLBOX'" class="tops">
                    <el-form-item label="药检码">
                      <el-input
                        v-model="form[index].drugTestBegin"
                        size="mini"
                        style="width: 160px"
                        :disabled="state !== 'EDIT'"
                      />
                      至
                      <el-input
                        v-model="form[index].drugTestEnd"
                        size="mini"
                        style="width: 160px"
                        :disabled="state !== 'EDIT'"
                      />
                    </el-form-item>
                  </div>

                  <div v-if="showList === 'NOTE'" class="tops">
                    <el-form-item label="联数">
                      <el-input
                        v-model="form[index].connectionNumber"
                        size="mini"
                        style="width: 160px"
                        :disabled="state !== 'EDIT'"
                      />
                    </el-form-item>
                    <el-form-item label="每本几份">
                      <el-input
                        v-model="form[index].copiesOfEach"
                        size="mini"
                        style="width: 160px"
                        :disabled="state !== 'EDIT'"
                      />
                    </el-form-item>
                    <el-form-item label="批号">
                      <el-input
                        v-model="form[index].noteBatchNo"
                        size="mini"
                        style="width: 160px"
                        :disabled="state !== 'EDIT'"
                      />
                    </el-form-item>
                    <el-form-item label="号码段">
                      <el-input
                        v-model="form[index].numberSegmentBegin"
                        size="mini"
                        style="width: 160px"
                        :disabled="state !== 'EDIT'"
                      />
                      至
                      <el-input
                        v-model="form[index].numberSegmentEnd"
                        size="mini"
                        style="width: 160px"
                        :disabled="state !== 'EDIT'"
                      />
                    </el-form-item>
                  </div>
                  <div v-if="showList === 'PRESS'" class="tops">
                    <el-form-item label="版面数量">
                      <el-input
                        v-model="form[index].plateNumber"
                        size="mini"
                        style="width: 160px"
                        :disabled="state !== 'EDIT'"
                      />
                    </el-form-item>
                    <el-form-item label="邮发代码">
                      <el-input
                        v-model="form[index].emailedCode"
                        size="mini"
                        style="width: 160px"
                        :disabled="state !== 'EDIT'"
                      />
                    </el-form-item>
                    <el-form-item label="期刊编号">
                      <el-input
                        v-model="form[index].serialNumber"
                        size="mini"
                        style="width: 160px"
                        :disabled="state !== 'EDIT'"
                      />
                    </el-form-item>
                  </div>

                  <div v-if="showList === 'LABEL'" class="tops">
                    <el-form-item label="复卷方向">
                      <el-select
                        v-model="form[index].rewindingDirectionId"
                        size="mini"
                        placeholder=""
                        clearable
                        style="width: 160px"
                        :disabled="state !== 'EDIT'"
                      >
                        <el-option
                          v-for="item in rewindingDirection"
                          :key="item.id"
                          :label="item.name"
                          :value="item.id"
                        />
                      </el-select>
                    </el-form-item>
                    <el-form-item label="排/卷">
                      <el-input
                        v-model="form[index].rowOrRoll"
                        size="mini"
                        style="width: 160px"
                        :disabled="state !== 'EDIT'"
                      />
                    </el-form-item>
                    <el-form-item label="包装规格">
                      <el-input
                        v-model="form[index].packSpecification"
                        size="mini"
                        style="width: 160px"
                        :disabled="state !== 'EDIT'"
                      />
                    </el-form-item>
                    <el-form-item label="工作袋号">
                      <el-input
                        v-model="form[index].workBag"
                        size="mini"
                        style="width: 160px"
                        :disabled="state !== 'EDIT'"
                      />
                    </el-form-item>
                  </div>

                  <div v-if="showList === 'BOOK'" class="tops">
                    <el-form-item label="质量级别">
                      <el-select
                        v-model="form[index].qualityGradeId"
                        clearable
                        size="mini"
                        placeholder=""
                        style="width: 160px"
                        :disabled="state !== 'EDIT'"
                      >
                        <el-option
                          v-for="item in qcLevel"
                          :key="item.id"
                          :label="item.name"
                          :value="item.id"
                        />
                      </el-select>
                    </el-form-item>
                    <el-form-item label="书号">
                      <el-input
                        v-model="form[index].bookNumber"
                        size="mini"
                        style="width: 160px"
                        :disabled="state !== 'EDIT'"
                      />
                    </el-form-item>
                    <el-form-item label="审批号">
                      <el-input
                        v-model="form[index].bookApproval"
                        size="mini"
                        style="width: 160px"
                        :disabled="state !== 'EDIT'"
                      />
                    </el-form-item>
                    <el-form-item label="定价">
                      <el-input
                        v-model="form[index].bookPrice"
                        size="mini"
                        type="number"
                        style="width: 160px"
                        :disabled="state !== 'EDIT'"
                      />
                    </el-form-item>

                    <el-form-item label="版次">
                      <el-input
                        v-model="form[index].bookEdition_1"
                        size="mini"
                        placeholder=""
                        onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                        onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                        oninput="if(value.length>4)value=value.slice(0,4)"
                        type="number"
                        style="width: 160px"
                        minlength="4"
                        :disabled="state !== 'EDIT'"
                        @input="forceUpdate"
                      >
                        <span slot="suffix">年</span>
                      </el-input>
                      <el-input
                        v-model="form[index].bookEdition_2"
                        onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                        onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                        type="number"
                        size="mini"
                        placeholder=""
                        style="width: 160px"
                        :disabled="state !== 'EDIT'"
                      >
                        <span slot="suffix">月</span>
                      </el-input>
                      <el-input
                        v-model="form[index].bookEdition_3"
                        onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                        onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                        type="number"
                        size="mini"
                        placeholder=""
                        style="width: 160px"
                        :disabled="state !== 'EDIT'"
                        @input="forceUpdate"
                      >
                        <span slot="prefix">第</span>
                        <span slot="suffix">版</span>
                      </el-input>
                    </el-form-item>

                    <el-form-item label="书脊厚度" style="margin-left: 188px">
                      <el-input
                        v-model="form[index].bookSpine"
                        size="mini"
                        style="width: 160px"
                        :disabled="state !== 'EDIT'"
                      />
                    </el-form-item>

                    <el-form-item label="印刷">
                      <el-input
                        v-model="form[index].bookPrint_1"
                        type="number"
                        onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                        onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                        oninput="if(value.length>4)value=value.slice(0,4)"
                        size="mini"
                        placeholder=""
                        style="width: 160px"
                        minlength="4"
                        @input="forceUpdate"
                        :disabled="state !== 'EDIT'"
                      >
                        <span slot="suffix">年</span>
                      </el-input>
                      <el-input
                        v-model="form[index].bookPrint_2"
                        type="number"
                        onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                        onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                        size="mini"
                        placeholder=""
                        style="width: 160px"
                        :disabled="state !== 'EDIT'"
                      >
                        <span slot="suffix">月</span>
                      </el-input>
                      <el-input
                        v-model="form[index].bookPrint_3"
                        type="number"
                        onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                        onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                        size="mini"
                        placeholder=""
                        style="width: 160px"
                        @input="forceUpdate"
                        :disabled="state !== 'EDIT'"
                      >
                        <span slot="prefix">第</span>
                        <span slot="suffix">版</span>
                      </el-input>
                    </el-form-item>
                  </div>
                </el-form>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
      <div
        class="footer"
        style="background-color: #e2e0e1; border-radius: 5px; padding-top: 10px"
      >
        <div v-for="(item, index) in footerList" :key="index" class="item">
          <span class="tit">{{ item.label }}</span>
          <span class="content">{{ item.value }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Stamp from "@/components/Stamp";
import { accMul, accAdd } from "@/utils/math.js";
import AdvancedForm from "@/components/AdvancedForm";
import TemplatePrint from "@/components/TemplatePrint";
import ChooseClientSupplier from "@/components/ChooseClientSupplier";
import LinkMan from "@/components/LinkMan";
import Material from "@/components/material";
import crudCustomer from "@/api/base/customer";
import { saleOrderChange, findUserById, getDownData } from "@/api/order";
import ProductQuery from "./productQuery.vue";
import ShippingAddress from "./ShippingAddress.vue";
import { excuteResult } from "@/utils/common-function";
import { buttonPermission } from "@/utils/permission";
import {
  saleOrderSave,
  saleOrderReview,
  orderData,
  saleOrderUnreview,
  saleOrderSubmit,
  queryPlan,
  shutDown,
  orderInvoicing,
} from "@/api/order";

import {
  formatDatetime,
  findConfig,
  getSelectData,
  findConfigAccordingBusinessType,
  getDeliveryAddressKmCustomerId,
  getLinkmanAccordingCustomerId,
} from "@/utils/configuration.js";
import partForm from "./partForm.vue";
import bus from "@/utils/bus";
import AccessoryUpload from "@/components/AccessoryUpload";
import Extract from "./Extract.vue";
import { getErpSettingData, getProduct } from "@/api/system/sys";
import { iframeLocation, defaultWindowSize } from "@/utils/index.js";
import workOption from "@/api/production/workSheet";
import crudWork from "@/api/production/work";
import { prodName } from "@/api/paperWork/rollCut";
import { isAdmin } from "@/utils/permission";
import { orderCacheAddCache } from "@/api/product/wordshopPicking";
import { initData } from "@/api/data";
import customerAddress from "@/components/customerAddress";
export default {
  name: "OrderReceipt",
  components: {
    AdvancedForm,
    ChooseClientSupplier,
    LinkMan,
    Material,
    AccessoryUpload,
    Extract,
    TemplatePrint,
    partForm,
    Stamp,
    customerAddress
  },
  data() {
    return {
      id: "",
      state: "EDIT",
      orderLoading: false,
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 140,
        visible: true,
        buttonData: [
          {
            type: "text",
            icon: "el-icon-edit-outline",
            handleType: "add",
            text: "新增",
          },
          {
            type: "text",
            icon: "el-icon-delete",
            handleType: "delete",
            text: "删除",
          },
        ],
      },
      emptyColumn: {
        visible: true,
      },
      lowerData: [],
      deliveryAddress: [],
      form: [],
      rewindingDirection: [],
      qcLevel: [],
      showList: "",
      showStamp: false,
      showAllStamp: false,
      reviewData: {},
      data1: {},
      data2: {},
      orderState: false,
      activeName: "0",
      tabList: [],
      lowerBtns: [
        {
          plain: true,
          col: "primary",
          type: "new",
          text: "添加",
          loadingState: false,
        },
        {
          plain: true,
          col: "primary",
          type: "copy",
          text: "复制",
          loadingState: false,
        },
        {
          plain: true,
          col: "primary",
          type: "delete",
          text: "删除",
          loadingState: false,
        },
      ],
      add: {
        buttonList: [
          {
            col: "",
            type: "edit",
            show: false,
            text: "编辑",
            status: ["SAVED"],
            btnPermissionSingle: "order:save",
          },
          {
            col: "",
            type: "save",
            show: false,
            text: "保存",
            status: ["EDIT"],
            btnPermissionSingle: "order:save",
          },
          {
            col: "",
            type: "audit",
            show: false,
            text: "审核",
            status: ["SAVED"],
            btnPermissionSingle: "order:review",
          },
          {
            col: "",
            type: "unaudit",
            show: false,
            text: "反审核",
            status: ["REVIEWED"],
            btnPermissionSingle: "order:unreview",
          },
          {
            col: "",
            type: "submit",
            show: false,
            text: "提交订单",
            status: ["REVIEWED"],
            btnPermissionSingle: "order:put",
          },
          {
            col: "",
            type: "accessory",
            show: true,
            text: "附件",
            btnPermissionSingle: "order:file",
            status: ["SAVED", "REVIEWED", "FINISHED", "SUBMITTED", "DELETED"],
          },
          {
            col: "",
            type: "extract",
            show: false,
            text: "提取订单",
            status: ["SAVED", "EDIT"],
            btnPermissionSingle: "order:extract",
          },
          {
            col: "",
            type: "change",
            show: false,
            text: "变更",
            status: ["SUBMITTED"],
            btnPermissionSingle: "order:change",
          },
          {
            col: "",
            type: "query",
            text: "库存查询",
            btnPermissionSingle: "order:select",
            status: ["SAVED", "REVIEWED", "FINISHED", "SUBMITTED", "DELETED"],
          },
          {
            col: "",
            type: "submit2",
            text: "提交销售",
            btnPermissionSingle: "order:sell",
            status: ["REVIEWED"],
          },
          {
            col: "",
            type: "close",
            text: "关闭",
            status: [
              "EDIT",
              "SAVED",
              "REVIEWED",
              "FINISHED",
              "SUBMITTED",
              "DELETED",
            ],
          },
        ],
        buttonData: [],
        configurationUpper: [],
        configurationLower: [],
        configurationMiddle: [],
        buttonShow: false,
      },
      ORDER_OCCUPY: false,
      footerList: [
        { label: "制单人:", value: "", key: "createPeople" },
        { label: "制单时间:", value: "", key: "gmtCreate" },
        { label: "提交生产人:", value: "", key: "submitPeople" },
        { label: "提交生产时间:", value: "", key: "submitTime" },
        { label: "审核人:", value: "", key: "reviewPeople" },
        { label: "审核时间:", value: "", key: "reviewTime" },
      ],
      // 联系人数据
      linkMan: [],
      form_upper: {},
      saleOrderDetailsDtoList: [],
      otherParams: {
        state: "SAVED",
        customerId: "",
        delList: [],
        code: null,
        giftRate: null,
        isInvoice: false,
      },
      dynamicLayoutConfig: {},
      dataForChange: {},
      printTemplate: {
        // 打印数据
        main: [],
        details: [],
      },
      taxRate: "",
      numberDecimal: localStorage.getItem("numberDecimal"),
      priceDecimal: localStorage.getItem("priceDecimal"),
      amountDecimal: localStorage.getItem("amountDecimal"),
      calcFlag: false,
      partialShipmentNumber: "",
      partialShipmentList: [],
      sendEskoLoading: false,
      isOtherPay: localStorage.getItem("订单其他费用") || "false",
      showDownPopover: false,
      // 上查数据列表
      downOrderList: [
        {
          value: '工单',
          label: '工单',
          children: [],
        }
      ],
    };
  },
  computed: {
    formatLabel() {
      return (item) => {
        let result = "";
        item.map((item_) => {
          if (item_.fieldName == "materialName") {
            result = item_.tabName ? item_.tabName : `新成品`;
            return;
          }
        });
        return result;
      };
    },
  },
  watch: {
    tabList: {
      handler() {
        if (this.calcFlag) this.calcMaterialSum();
      },
      immediate: true,
      deep: true,
    },
    state(val){
      if(val == 'EDIT'){
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: '订单编辑' })
        );
      }else{
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: '订单查看' })
        );
      }
    }
  },
  created() {
    const { id = "" } = this.$route.query;
    this.id = id;
    if(!this.id){
      setTimeout(()=>{
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: '订单编辑' })
        );
      },0)
    }
    this.initFormTableData();

    this.getRewindingDirection();
    this.getQcLevel();
    this.hanleLayoutData_add();
    // 得到configuration后再请求,下拉数据
    // 解决网速慢的情况下无法正常显示下部 2021-9-16注释
    getSelectData(this.add.configurationUpper);
    // getSelectData(this.add.configurationLower)
    this.getErpSettingData();
    // 填充客户下单时间赋值默认值+税率
    const that = this;
    setTimeout(() => {
      that.$refs["addForm_upper_father"].copyFromData({
        cusOrderDate: formatDatetime(new Date()),
      });
    }, 0);
    bus.$on("selectData", async (val) => {
      //console.log(val, "选中的客户");
      // 对选中客户的数据进行处理
      val[0].customerName = val[0].name;
      // val[0].deliveryAddress = val[0].address;
      if (
        val[0].defaultSaleManItem !== null &&
        val[0].defaultSaleManItem !== undefined
      ) {
        val[0].deptId = val[0].defaultSaleManItem.deptId;
        val[0].salesmanId = val[0].defaultSaleManItem.id;
      }
      if (
        val[0].defaultFollowerItem !== null &&
        val[0].defaultFollowerItem !== undefined
      ) {
        val[0].followId = val[0].defaultFollowerItem.id;
      }
      // 获取对应客户的地址
      const res = await crudCustomer.addressKmGet(val[0].id);
      const content = res.data.content.map((item) => {
        return {
          key: item.id,
          label: item.address,
          name: null,
          value: item.id,
        };
      });
      this.add.configurationUpper.map((item) => {
        if (item.fieldName == "deliveryAddress") {
          item.dataSource = content ? content : [];
          item.dataSourceCopy = JSON.parse(JSON.stringify(item.dataSource));
        }
      });
      let arr_add = val[0].addressId;
      val[0].deliveryAddress = [arr_add];
      /*let address = [];
      if (content.length > 0) {
        address = content.map(i => i.value);
      }*/
      //此处回显错误，不能直接用客户地址
      //val[0].deliveryAddress = address;
      // 新增回显项
      val[0].payStyleId = val[0].payStyleId;
      val[0].invoiceStyleId = val[0].invoiceStyleId;
      val[0].settleStyleId = val[0].settleStyleId;
      val[0].arriveStyleId = val[0].arriveStyleId;
      val[0].freightPay = val[0].freightPay;
      val[0].giftRate = val[0].giftRate;
      delete val[0].code;
      val[0].cusOrderDate = formatDatetime(new Date());
      this.$refs["addForm_upper_father"].copyFromData(val[0]);
      this.otherParams.customerId = val[0].id; // paramsQuery
      this.otherParams.giftRate = val[0].giftRate; // paramsQuery
      this.calcMaterialSum();
      this.formatDataSource(val[0].id);
    });

    bus.$on("reception", this.reception);
    /**
     * 选择联系人
     */
    bus.$on("select_linkman", (val) => {
      // 对选中联系人的数据进行处理
      const res = this.$refs["addForm_upper_father"].returnFormData();
      res.linkman = val[0].linkman;
      res.tel = val[0].tel;
      this.$refs["addForm_upper_father"].copyFromData(res);
    });
    this.formatChange();
    /**
     * 提取订单
     */
    bus.$on("selectHistroyData", (val) => {
      // 反显
      this.$nextTick(() => {
        console.log(val, "提取的");
        this.mirrorDataExtract(val);
      });
    });
  },
  destroyed() {
    bus.$off("selectHistroyData");
    bus.$off("selectData");
    bus.$off("select_linkman");
    bus.$off("reception");
  },
  methods: {
    // 获取上查数据
    showDownList() {
      this.$refs.showDownSearch.width = 'auto';
      this.$refs.showDownSearch.$refs.popper.style.width = 'auto';
    },
    async handleExpandChange(arr) {
      let query = {
        id: this.reviewData.id,
      }
      const res = await getDownData(query);
      if (res.success) {
        if (res.data.content.length > 0) {
          res.data.content.forEach(item => {
            item.label = item.code;
            item.value = item.code;
          })
          this.$set(this.downOrderList[0], 'children', res.data.content);
        }
      }
    },
    // 点击单据跳转
    async clickOrder(item) {
      if (item.length == 2) {
        // 根据code获取工单
        const url = "mes/work";
        let params = {
          blurry: item[1],
        }
        const res = await initData(url, params);
        if (res.success) {
          if (res.data.content.length > 0) {
            let row = res.data.content[0];
            if (row.businessTypeDesc === "报业") {
              // 报业
              this.openPressSheet(row.id);
            } else if (row.isUnion) {
              // 合版
              this.editUnion(row);
            } else {
              this.toWorkDetailEdit(row);
            }
          } else {
            this.$message.warning("当前单据不存在工单列表中!")
          }
        }
        // 取消选中
        this.$refs.downCascaderRef.clearCheckedNodes();
      }
    },
    // 报业工单跳转
    async openPressSheet(id) {
      this.jumpRoute(
        "BomWorkOrderDetails",
        { id },
        {
          isBom: false,
        }
      );
    },
    // 合版工单跳转
    editUnion(row) {
      this.jumpRoute("UWorkOrderDetails", {
        id: row.id,
        businessType: row.businessType,
      });
    },
    // 专版工单跳转
    toWorkDetailEdit(row) {
      this.jumpRoute("WorkOrderDetails", {
        id: row.id,
        businessType: row.businessType,
        state: row.state,
      });
    },
    jumpRoute(routerName, query = {}, params = null) {
      const workRoute = this.$store.state.tagsView.visitedViews.find(
        (item) => item.name == routerName
      );
      if (workRoute) {
        if (workRoute.title == "工单编辑") {
          this.$confirm("已打开的工单正在编辑中，是否放弃保存？", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          })
            .then(() => {
              this.$store
                .dispatch("tagsView/delView", workRoute)
                .then(({ visitedViews }) => {
                  this.$router.push({
                    name: routerName,
                    query,
                    params,
                  });
                });
            })
            .catch(() => {
              //取消就跳转到已经打开的单据
              this.$router.push(workRoute);
            });
        } else {
          this.$store
            .dispatch("tagsView/delView", workRoute)
            .then(({ visitedViews }) => {
              this.$router.push({
                name: routerName,
                query,
                params,
              });
            });
        }
      } else {
        this.$router.push({
          name: routerName,
          query,
          params,
        });
      }
    },
    async initFormTableData() {
      if (this.id) {
        this.orderLoading = true;
        await orderData({ id: this.id })
          .then((res) => {
            if (res.success) {
              this.state = res.data.content.state;
              this.reviewData = res.data.content;
              this.mirrorData(this.reviewData);
              if (this.reviewData.saleOrderDetailsDtoList[this.activeName]) {
                this.showStamp =
                  this.reviewData.saleOrderDetailsDtoList[
                    this.activeName
                  ].isOver;
                this.showAllStamp = this.reviewData.state === "DELETED";
              }
              this.footerList.map((item) => {
                item.value = this.reviewData[item.key] || "";
              });
              if (
                this.reviewData.state == "SAVED" &&
                this.reviewData.submitPeopleId
              ) {
                this.orderState = false;
                this.formatChange();
              }
              this.addDisabledAttr(this.add.configurationUpper);
              this.addDisabledAttr(this.add.configurationMiddle);
              this.tabList.forEach((item) => {
                this.addDisabledAttr(item);
              });
              this.orderState = false;
              this.orderLoading = false;
              // 延迟执行printParams，等待配置数据完全加载
              setTimeout(() => {
                this.printParams();
              }, 500);
            } else {
              this.orderLoading = false;
            }
          })
          .catch(() => {
            this.orderLoading = false;
          });
      } else {
        orderInvoicing().then((res) => {
          if (res.success) {
            this.otherParams.isInvoice = JSON.parse(res.data.content);
          }
        });
        this.form.push({
          drugTestBegin: "",
          drugTestEnd: "",
          connectionNumber: "",
          barCode: "",
          dateBrand: "",
          copiesOfEach: "",
          noteBatchNo: "",
          numberSegmentBegin: "",
          numberSegmentEnd: "",
          rewindingDirectionId: "",
          plateNumber: "",
          plateNumber: "",
          plateNumber: "",
          rowOrRoll: "",
          packSpecification: "",
          workBag: "",
          qualityGradeId: null,
          qcLevelType: null,
          saleOrderBatchNoDtoList: [],
          saleBatchNoDeleteList: [],
          otherCostDtoDelList: [],
          otherCostDtoList: {
            content: [
              {
                materialName: "新部件",
                amount: 0,
                type: "",
              },
            ],
          },
          bookNumber: "",
          bookApproval: "",
          bookPrice: "",
          bookSpine: "",
          begin: "",
          finish: "",
          bookEdition_1: null,
          bookEdition_2: null,
          bookEdition_3: null,
          bookPrint_1: null,
          bookPrint_2: null,
          bookPrint_3: null,
          businessType: "",
          // partialShipment: false,
        });
      }
    },
    // 其他费用操作按钮
    tableBtnClick(row, handleType, index) {
      let list = this.form[Number(this.activeName)].otherCostDtoList.content;
      if (handleType == "add") {
        list.push({
          materialName: list[0].materialName || "新部件",
          type: "",
          amount: 0,
        });
      } else if (handleType == "delete") {
        if (list.length <= 1) {
          this.$message.warning("这是最后一条数据，无法删除！");
          return;
        }
        if (row.id) {
          this.form[Number(this.activeName)].otherCostDtoDelList.push(row.id);
        }
        list.splice(index, 1);
        this.calcOtherCoasts();
      }
    },
    // 其他费用列表信息变更
    handleTableChange(val, tableRowData) {},
    handleRowChange(row, fieldName, index, tableData) {
      switch (fieldName) {
        case "typeId":
          let list =
            this.form[Number(this.activeName)].otherCostDtoList.content;
          for (let i = 0; i < list.length; i++) {
            if (i != index && list[i].typeId == row.typeId) {
              this.$message.warning("该费用类型已设置，请选择其他费用类型！");
              row.typeId = "";
              return;
            }
          }
          break;
        case "amount":
          this.calcOtherCoasts();
          break;
        default:
          break;
      }
    },
    calcOtherCoasts() {
      // 当前部件的费用合计
      let other = 0;

      // 当前选中的成品
      let tabList =
        this.$refs[
          "addForm_lower_material_" + this.activeName
        ][0].returnFormData();

      // 主表
      let allList = this.$refs["addForm_upper_father"].returnFormData();

      // 当前选中成品 --> 订单其他费用 --> 金额求和
      let allOther = 0;
      this.form[Number(this.activeName)].otherCostDtoList.content.forEach(
        (item) => {
          other += Number(item.amount);
        }
      );
      this.$set(tabList, "otherCosts", other);

      // 所有部件费用合计
      for (let i = 0; i < this.form.length; i++) {
        let data =
          this.$refs["addForm_lower_material_" + i][0].returnFormData();
        allOther += Number(data.otherCosts);
      }

      // 主表的其他费用合计
      this.$set(allList, "otherCosts", allOther);
    },
    // 接受数量
    receiveNumber(val, list, delList) {
      this.partialShipmentNumber = Number(val);
      this.partialShipmentList = list;
      this.form[this.activeName].saleBatchNoDeleteList = delList;
      this.form[this.activeName].saleOrderBatchNoDtoList = list;
    },
    partialShipmentClick() {
      let flag = this.form[this.activeName].partialShipment;

      if (flag) {
        const detail =
          this.$refs[
            "addForm_lower_material_" + this.activeName
          ][0].returnFormData();
        let tableData = [
          // {
          //   sendDate: "",
          //   address: "",
          //   number: "",
          //   saleOrderId: this.reviewData.id,
          //   saleOrderDetailId: detail.id,
          // },
        ];
        if (
          this.form[this.activeName].saleOrderBatchNoDtoList &&
          this.form[this.activeName].saleOrderBatchNoDtoList.length
        ) {
          tableData = this.form[this.activeName].saleOrderBatchNoDtoList;
        } else if (this.partialShipmentList.length) {
          tableData = this.partialShipmentList;
        }
        this.$layer.iframe({
          content: {
            content: ShippingAddress,
            parent: this,
            data: {
              tableData: tableData,
              deliveryAddress: this.deliveryAddress,
              detail: detail,
              reviewData: this.reviewData,
            },
          },
          shadeClose: false,
          maxmin: true,
          minBtnOnly: true,
          shade: true,
          type: 1,
          area: defaultWindowSize(),
          offset: iframeLocation(),
          title: "收货地址",
          backgroundColor: "#eee",
          end: () => {
            if (
              this.partialShipmentList.length < 1 ||
              (this.partialShipmentList.length === 1 &&
                !this.partialShipmentList[0].sendDate &&
                !this.partialShipmentList[0].address &&
                !this.partialShipmentList[0].number)
            ) {
              this.form[this.activeName].noOrderNumber = false;
            } else if (
              Number(this.partialShipmentNumber) !== Number(detail.number)
            ) {
              // 批量发货数量不等于订单数量
              this.form[this.activeName].noOrderNumber = true;
            } else {
              this.form[this.activeName].noOrderNumber = false;
            }
          },
        });
      } else {
        this.$message.warning("请勾选分批发货");
      }
    },
    handleCheckBoxChange(flag) {
      this.form[this.activeName].partialShipment = flag;
      return;
      // if (flag) {
      //   this.form[this.activeName].partialShipment = true
      //   const detail = this.$refs["addForm_lower_material_" + this.activeName][0].returnFormData()
      //   let tableData = [{
      //     sendDate: '',
      //     address: '',
      //     number: '',
      //     saleOrderId: this.reviewData.id,
      //     saleOrderDetailId: detail.id
      //   }]
      //   if (this.form[this.activeName].saleOrderBatchNoDtoList && this.form[this.activeName].saleOrderBatchNoDtoList.length) {
      //     tableData = this.form[this.activeName].saleOrderBatchNoDtoList
      //   }
      //   this.$layer.iframe({
      //     content: {
      //       content: ShippingAddress,
      //       parent: this,
      //       data: {
      //         tableData: tableData,
      //         deliveryAddress: this.deliveryAddress,
      //         detail: detail,
      //         reviewData: this.reviewData
      //       },
      //     },
      //     shadeClose: false,
      //     maxmin: true,
      //     minBtnOnly: true,
      //     shade: true,
      //     type: 1,
      //     area: defaultWindowSize(),
      //     offset: iframeLocation(),
      //     title: "收货地址",
      //     backgroundColor: "#eee",
      //     end: () => {
      //       if (Number(this.partialShipmentNumber) !== Number(detail.number)) {
      //         // 批量发货数量不等于订单数量
      //         this.form[this.activeName].noOrderNumber = true
      //       } else {
      //         this.form[this.activeName].noOrderNumber = false
      //       }
      //     }
      //   });
      // }
    },
    // 接收发货地址
    receiveAddress(list, saleBatchNoDeleteList) {
      this.form[this.activeName].saleOrderBatchNoDtoList = list;
      this.form[this.activeName].saleBatchNoDeleteList = saleBatchNoDeleteList;
      this.form[this.activeName].noOrderNumber = false;
      // const detail = this.$refs[`addForm_lower_material_${this.activeName}`][0].returnFormData()
      // detail.saleOrderBatchNoDtoList = list
      // detail.saleBatchNoDeleteList = saleBatchNoDeleteList
      // this.$refs[`addForm_lower_material_${this.activeName}`][0].copyFromData(detail)
    },
    // 接收主表地址
    customerAddress(id, address) {
      const res = JSON.parse(
        JSON.stringify(this.$refs["addForm_upper_father"].returnFormData())
      );
      this.$set(this.form_upper, "deliveryAddressId", id);
      res.deliveryAddress = address;
      this.$refs["addForm_upper_father"].copyFromData(res);
    },
    includeBtn(value) {
      if (isAdmin()) {
        return true;
      }
      const permission = JSON.parse(sessionStorage.getItem("permission")) || [];
      return permission.includes(value);
    },
    getRewindingDirection() {
      crudWork.rewindingDirection().then((res) => {
        if (res.success) {
          this.rewindingDirection = res.data.content;
        }
      });
    },
    // 获取包装方式
    getQcLevel() {
      workOption.getQcLevel().then((res) => {
        this.qcLevel = res.data.content;
      });
    },

    handleShutDown() {
      const currentIndexFormData =
        this.$refs[
          "addForm_lower_material_" + this.activeName
        ][0].returnFormData();
      shutDown(currentIndexFormData.id).then((res) => {
        if (res.success) {
          this.showStamp = res.data.content.isOver;
          this.$message.success(currentIndexFormData.materialName + "已中止！");
        }
      });
    },

    showPartDialog() {
      let numbers =
        this.$refs[
          "addForm_lower_material_" + this.activeName
        ][0].returnFormData();
      numbers =
        numbers.number * 1 + numbers.perNumber * 1 + numbers.giveawayNumber * 1;
      if (
        !this.reviewData.id ||
        this.reviewData.id === "" ||
        this.reviewData.id === null
      ) {
        this.$message.warning("请先保存订单！");
        return;
      }
      let sdId = "";
      if (
        this.saleOrderDetailsDtoList.length > 0 &&
        this.saleOrderDetailsDtoList[this.activeName].id
      ) {
        sdId = this.saleOrderDetailsDtoList[this.activeName].id;
      } else if (
        this.reviewData &&
        this.reviewData.saleOrderDetailsDtoList.length > 0
      ) {
        sdId = this.reviewData.saleOrderDetailsDtoList[this.activeName].id;
      }
      // 获取状态，设置生产规划是否可以保存
      const state = this.reviewData ? this.reviewData.state : "";
      let canSave = true;
      if (["SUBMITTED", "REVIEWED", "DELETED"].includes(state)) {
        canSave = false;
      }
      queryPlan(sdId).then((res) => {
        if (res.success) {
          const dlist = res.data.content;
          dlist.forEach((ele) => {
            const mach = {
              id: ele.machineId,
              name: ele.machine,
            };
            this.$set(ele, "machineItem", mach);
            const paper = {
              label: ele.paperType,
              materialTypeId: ele.paperTypeId,
            };
            this.$set(ele, "paperItem", paper);
            const plateItem = {
              id: ele.plateId,
              name: ele.plate,
            };
            this.$set(ele, "plateItem", plateItem);
          });
          const postData = {
            canSave,
            list: dlist,
            customerId: this.reviewData.customerId,
            number:
              this.reviewData.saleOrderDetailsDtoList[this.activeName].number,
            modelId:
              this.reviewData.saleOrderDetailsDtoList[this.activeName]
                .productTypeId,
            sdId,
          };
          const reviewDataEdit = this.reviewData;
          const activeName = Number(this.activeName);
          bus.$off("reception");
          this.$layer.iframe({
            content: {
              content: partForm,
              parent: this,
              data: { postData, reviewDataEdit, activeName, numbers },
            },
            shadeClose: false,
            maxmin: false,
            shade: true,
            area: defaultWindowSize(),
            offset: iframeLocation(),
            title: "部件信息",
            backgroundColor: "#eee",
            cancel: () => {
              bus.$on("reception", this.reception);
            },
          });
        }
      });
    },
    /**
     *顶部按钮列表click事件
     */
    handleButtonClick(val) {
      if (this.reviewData.saleOrderDetailsDtoList) {
        this.reviewData.saleOrderDetailsDtoList.forEach((item) => {
          if (this.isOtherPay == "false") {
            item.otherCostDtoList = [];
          }
        });
      }
      switch (val) {
        case "edit":
          //编辑
          this.state = "EDIT";
          this.removeDisabledAttr(this.add.configurationUpper);
          this.removeDisabledAttr(this.add.configurationMiddle, 'middle');
          this.tabList.map((item) => {
            this.removeDisabledAttr(item, 'middle');
          });
          this.orderState = true;
          break;
        case "save":
          // 保存
          this.formatSubmitData();
          this.doSaleOrderSave();
          break;
        case "audit":
          // 审核
          this.formatSubmitData();
          this.doSaleOrderReview();
          break;
        case "unaudit":
          // 反审核
          this.doSaleOrderUnreview();
          break;
        case "submit":
          // 提交订单
          this.doSaleOrderSubmit();
          break;
        case "submit2":
          // 提交销售
          this.doSaleOrderSubmit2();
          break;
        case "lock":
          // 锁定订单
          this.lockOrder();
          break;
        case "accessory":
          // 附件管理
          this.$layer.iframe({
            content: {
              content: AccessoryUpload,
              parent: this,
              data: {
                orderId:
                  this.$refs[
                    "addForm_lower_material_" + this.activeName
                  ][0].returnFormData().id || "",
                orderState: this.reviewData ? this.reviewData.state : "",
                moduleType: "order",
              },
            },
            area: ["1000px", "650px"],
            title: "附件管理",
            shade: true,
            shadeClose: false,
            offset: iframeLocation(1000, 650),
            maxmin: false,
            resize: true,
          });
          break;
        case "extract":
          // 提取订单
          if (!this.otherParams.customerId) {
            this.$message.warning("请先选择客户名称");
            break;
          }
          this.$layer.iframe({
            content: {
              content: Extract,
              parent: this,
              data: { customerId: this.otherParams.customerId },
            },
            area: ["1100px", "750px"],
            title: "提取订单",
            shade: true,
            shadeClose: false,
            offset: iframeLocation(1100, 750),
            maxmin: false,
            resize: true,
          });
          break;
        case "change":
          // 变更
          this.doChange();
          break;
        case "query":
          // 库存查询
          this.queryProduct();
          break;
        case "close":
          if (this.state == "EDIT") {
            this.$confirm("单据编辑中,确认关闭？").then((_) => {
              this.close();
            });
          } else {
            this.close();
          }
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
     *物料按钮click事件
     */
    handleBtnClick(val) {
      switch (val) {
        case "new":
          const newTab = JSON.parse(
            JSON.stringify(this.add.configurationLower)
          );
          newTab.forEach((item) => {
            if (item.fieldName == "materialName") {
              item.tabName = "";
            }
          });
          this.tabList.push(newTab);
          this.activeName = String(this.tabList.length - 1);
          this.form.push({
            drugTestBegin: "",
            drugTestEnd: "",
            connectionNumber: "",
            barCode: "",
            dateBrand: "",
            copiesOfEach: "",
            noteBatchNo: "",
            numberSegmentBegin: "",
            numberSegmentEnd: "",
            rewindingDirectionId: "",
            plateNumber: "",
            plateNumber: "",
            plateNumber: "",
            rowOrRoll: "",
            packSpecification: "",
            workBag: "",
            qualityGradeId: null,
            qcLevelType: null,
            bookNumber: "",
            bookApproval: "",
            bookPrice: "",
            bookSpine: "",
            begin: "",
            finish: "",
            bookEdition_1: null,
            bookEdition_2: null,
            bookEdition_3: null,
            bookPrint_1: null,
            bookPrint_2: null,
            bookPrint_3: null,
            saleOrderBatchNoDtoList: [],
            saleBatchNoDeleteList: [],
            partialShipment: false,
            otherCostDtoDelList: [],
            otherCostDtoList: {
              content: [
                {
                  materialName: "新部件",
                  amount: 0,
                  type: "",
                },
              ],
            },
            businessType: "",
          });
          this.tabList.map((item) => {
            this.removeDisabledAttr(item, 'middle');
          });
          break;
        case "copy":
          const index = this.lowerBtns.findIndex(
            (item) => item.text === "复制"
          );
          this.tabList.push(
            JSON.parse(JSON.stringify(this.tabList[Number(this.activeName)]))
          );
          this.form.push(
            JSON.parse(JSON.stringify(this.form[Number(this.activeName)]))
          );
          this.lowerBtns[index].loadingState = true;
          setTimeout(() => {
            const currentIndexFormData =
              this.$refs[
                "addForm_lower_material_" + Number(this.activeName)
              ][0].returnFormData();
            const currentIndexFormDataCopy = JSON.parse(
              JSON.stringify(currentIndexFormData)
            );
            currentIndexFormDataCopy.id = "";
            currentIndexFormDataCopy.pid = "";
            currentIndexFormDataCopy.businessType = this.form[Number(this.activeName)].businessType;
            this.$refs[
              `addForm_lower_material_${this.tabList.length - 1}`
            ][0].copyFromData(currentIndexFormDataCopy);
            this.activeName = String(this.tabList.length - 1);
            this.lowerBtns[index].loadingState = false;
          }, 600);
          break;
        case "delete":
          if (this.tabList.length > 1) {
            // 获取所有的表单对象
            const formArr = [];
            this.tabList.map((item, index) => {
              const formD =
                this.$refs[
                  "addForm_lower_material_" + index
                ][0].returnFormData();
              formArr.push(formD);
            });
            // 构建删除列表
            this.otherParams.delList.push(formArr[this.activeName].id);
            formArr.splice(this.activeName, 1);
            this.tabList.splice(this.activeName, 1);
            // 遍历填充表单数据
            this.tabList.forEach((item, index) => {
              this.$refs["addForm_lower_material_" + index][0].copyFromData(
                formArr[index]
              );
            });
          }
          this.activeName = "0";
          this.calcMaterialSum();
          break;
      }
    },
    modifyLowerConfigForManualEntry(layoutList) {
      if (Array.isArray(layoutList)) {
        layoutList.forEach(item => {
          if (item.fieldName === 'materialName') {
            this.$set(item, 'triggerType', 'dblclick');
            item.validateRules = [{ required: true, message: "必填项", trigger: "blur" }];
            if (this.state === 'EDIT') {
              this.$set(item, 'readonly', false);
            }
          } else if (item.fieldName === 'size') {
            item.validateRules = [{ required: true, message: "必填项", trigger: "blur" }];
            if (this.state === 'EDIT') {
              this.$set(item, 'readonly', false);
            }
          } else if (item.fieldName === 'unit') {
            if (this.state === 'EDIT') {
              this.$set(item, 'readonly', false);
            }
          } else if (item.fieldName === 'customerMaterialCode') {
            if (this.state === 'EDIT') {
              this.$set(item, 'readonly', false);
            }
          }
        });
      }
    },
    /**
     * tabClick
     */
    handleClick(val) {
      this.showList = this.form[Number(this.activeName)]["businessType"];
      this.showAllStamp = this.reviewData.state === "DELETED";

      const currentIndexFormData =
        this.$refs[
          "addForm_lower_material_" + this.activeName
        ][0].returnFormData();
      if (Array.isArray(this.reviewData.saleOrderDetailsDtoList)) {
        const data = this.reviewData.saleOrderDetailsDtoList.find(
          (item) => item.id === currentIndexFormData.id
        );
        if (data !== undefined && data !== null && data.isOver !== undefined) {
          this.showStamp = data.isOver;
        }
      }
      this.setConfigAccordingBusinessType(this.activeName);
    },
    /**
     * 新增订单-自定义布局数据处理
     */
    hanleLayoutData_add() {
      // 原始数据
      const mockData = findConfig("313");
      const mockData2 = findConfig("303");
      const mockData3 = findConfig("994");
      // 处理后数据(select数据+操作项添加)
      this.data1 = JSON.parse(JSON.stringify(mockData));
      this.data2 = JSON.parse(JSON.stringify(mockData2));
      this.data3 = JSON.parse(JSON.stringify(mockData3));

      if (this.id) {
        this.addDisabledAttr(this.data1.layoutDetailsDtos);
        this.addDisabledAttr(this.data2.layoutDetailsDtos);
        this.addDisabledAttr(this.data3.layoutDetailsDtos);
      }
      // 核价单审核通过到订单管理页面点击查看“客户名称”不应该修改，默认灰色
      if (this.reviewData.resourceType === "核报价") {
        for (let i = 0; i < this.data1.layoutDetailsDtos.length; i++) {
          const item = this.data1.layoutDetailsDtos[i];
          if (item.fieldName === "customerName") {
            item.readonly = true;
            break;
          }
        }
      }

      this.add.configurationUpper = this.data1.layoutDetailsDtos;
      this.add.configurationLower = this.data2.layoutDetailsDtos;
      this.modifyLowerConfigForManualEntry(this.add.configurationLower);
      this.add.configurationMiddle = this.data3.layoutDetailsDtos;
      // 添加空列填充，必须放在操作列上面
      this.add.configurationMiddle.push(this.emptyColumn);
      if (
        this.reviewData.state == "SAVED" ||
        JSON.stringify(this.reviewData) == "{}"
      ) {
        this.add.configurationMiddle.push(this.tableOperate);
      }
      // 获取下拉数据
      getSelectData(this.add.configurationUpper);
      getSelectData(this.add.configurationLower);
      getSelectData(this.add.configurationMiddle);

      // 防止第一次渲染是configurationLower还没有请求加载完下拉数据,单独针对拷贝数据进行单独查询
      this.tabList.push(this.add.configurationLower);
      setTimeout(() => {
        if (!buttonPermission("order:amount")) {
          this.add.configurationLower.forEach((item) => {
            if (item.fieldName === "amount") {
              item.visible = false;
            }
          });
        }

        if (!buttonPermission("order:price")) {
          this.add.configurationLower.forEach((item) => {
            if (item.fieldName === "price") {
              item.visible = false;
            }
          });
        }
      }, 500);
    },
    setConfigAccordingBusinessType(index) {
      const val =
        this.$refs["addForm_lower_material_" + index][0].returnFormData()
          .productTypeId;
      if (val && Array.isArray(this.add.configurationLower)) {
        this.add.configurationLower.forEach((items) => {
          if (
            items.fieldName === "productTypeId" &&
            Array.isArray(items.dataSource)
          ) {
            let businessType = "";
            items.dataSource.map((item) => {
              if (item.value == val) {
                businessType = item.name;
                this.showList = businessType;
                const dynamicLayoutConfig =
                  findConfigAccordingBusinessType(businessType);
                const data = JSON.parse(JSON.stringify(dynamicLayoutConfig));
                if(this.state !== 'EDIT'){
                  this.addDisabledAttr(data.layoutDetailsDtos);
                }
                this.modifyLowerConfigForManualEntry(data.layoutDetailsDtos);
                try {
                  if (!buttonPermission("order:amount")) {
                    data.layoutDetailsDtos.forEach((item) => {
                      if (item.fieldName === "amount") {
                        item.visible = false;
                      }
                    });
                  }

                  if (!buttonPermission("order:price")) {
                    data.layoutDetailsDtos.forEach((item) => {
                      if (item.fieldName === "price") {
                        item.visible = false;
                      }
                    });
                  }
                } catch (error) {
                  console.log(error, "s");
                }

                // debugger;
                // 覆盖当前激活的表单layout
                this.tabList.splice(this.activeName, 1, data.layoutDetailsDtos);
                // 获取
                getSelectData(data.layoutDetailsDtos);
                const currentIndexFormData =
                  this.$refs[
                    "addForm_lower_material_" + this.activeName
                  ][0].returnFormData();
                this.formatLowerForm(
                  this.tabList[this.activeName],
                  currentIndexFormData.materialName
                );
              }
              return;
            });
          }
        });
      }
    },
    /**
     * handleChooseDialog
     */
    handleChooseDialog(val) {
      // 拿对应的dialog数据
      switch (val) {
        case "customerName":
          this.$layer.iframe({
            content: {
              content: ChooseClientSupplier,
              parent: this,
              data: {
                funcType: "client",
                enabled: 1
              },
            },
            area: ["900px", "690px"],
            title: "选择客户",
            shade: true,
            shadeClose: false,
            offset: iframeLocation(900, 650),
            maxmin: false, // 开启最大化最小化
            resize: true, // 允许拉伸
          });
          break;
        case "linkman":
          this.form_upper = this.$refs["addForm_upper_father"].returnFormData();
          if (!this.form_upper.customerName) {
            this.$message.error("请先选择客户");
            return false;
          }
          /* this.getLinkMan(this.otherParams.customerId)
            .then(res => {
              if (res.success) {
                this.linkMan = res.data.content;
                this.$layer.iframe({
                  content: {
                    content: LinkMan,
                    parent: this,
                    data: {
                      linkMan: this.linkMan
                    }
                  },
                  area: ["700px", "650px"],
                  title: "选择联系人",
                  shade: true,
                  shadeClose: false,
                  offset: iframeLocation(700, 650),
                  maxmin: false, //开启最大化最小化
                  resize: true //允许拉伸
                });
              }
            })
            .catch(err => {
              this.$message.error("发生未知错误或服务器未连接，请稍后重试");
            });*/
          break;
        case "materialName":
          this.$layer.iframe({
            content: {
              content: Material,
              parent: this,
              data: {
                isShowOnlyProduct: true,
                materialType: ["PRODUCT"],
                multiple: false,
                isInventory: 1,
                isModleAdd: true,
              },
            },
            area: ["1280px", "650px"],
            title: "选择物料",
            shade: true,
            shadeClose: false,
            offset: iframeLocation(1280, 650),
            maxmin: false, // 开启最大化最小化
            resize: true, // 允许拉伸
          });
          break;
        // case "deliveryAddress":
        //   this.form_upper = this.$refs["addForm_upper_father"].returnFormData();
        //   if (!this.form_upper.customerName) {
        //     this.$message.error("请先选择客户");
        //     return false;
        //   }
        //   this.$layer.iframe({
        //     content: {
        //       content: customerAddress,
        //       parent: this,
        //       data: {
        //         // layerid:this.layerid,
        //         customerId: this.otherParams.customerId
        //       }
        //     },
        //     area: ["600px", "610px"],
        //     title: "选择客户地址",
        //     shade: true,
        //     shadeClose: false,
        //     offset: iframeLocation(600, 610),
        //     maxmin: false, // 开启最大化最小化
        //     resize: true // 允许拉伸
        //   });
        //   //
        //   break;
      }
    },

    /**
     * handleDblclick
     */
    handleDblclick(val) {
      switch (val) {
        case "deliveryAddress":
          this.$layer.iframe({
            content: {
              content: Material,
              parent: this,
              data: {
                materialType: ["PRODUCT"],
                multiple: false,
                isInventory: 1,
              },
            },
            area: ["700px", "650px"],
            title: "选择物料",
            shade: true,
            shadeClose: false,
            offset: iframeLocation(700, 650),
            maxmin: false, // 开启最大化最小化
            resize: true, // 允许拉伸
          });
          break;
      }
    },
    /**
     * 获取联系人
     */
    getLinkMan(id) {
      return new Promise((resolve, reject) => {
        crudCustomer
          .queryLinkById(id)
          .then((res) => {
            resolve(res);
          })
          .catch((err) => {
            reject(err);
          });
      });
    },

    // 监听表单绑定值的变化
    handleChange(val) {
      // this.form_upper = val
    },

    /**
     * 保存订单
     */
    doSaleOrderSave() {
      // 判断产品是否重复
      const hash = {};
      const arr = [];
      for (let i = 0; i < this.saleOrderDetailsDtoList.length; i++) {
        const item = this.saleOrderDetailsDtoList[i];
        arr.push(
          (item.materialId || item.materialName || '') +
            (item.size || '') +
            (item.batchNo || '') +
            (item.cusBatchNo || '') +
            (item.cusOrderCode || '')
        );
      }
      for (const i in arr) {
        if (hash[arr[i]]) {
          this.$message.warning("订单成品不可重复");
          return false;
        } else {
          hash[arr[i]] = true;
        }
      }

      let formCopy = JSON.parse(JSON.stringify(this.form));
      formCopy.forEach((item) => {
        if (this.isOtherPay == "false") {
          item.otherCostDtoList = [];
          item.otherCostDtoDelList = [];
        } else {
          item.otherCostDtoList = item.otherCostDtoList.content;
        }
      });
      const params = Object.assign(
        {},
        this.reviewData,
        this.otherParams,
        this.form_upper
      );
      console.log(params);
      // 补零
      function getZero(num, index) {
        if (
          parseInt(num) != 0 &&
          (typeof num === "undefind" || num == null || num == "" || isNaN(num))
        ) {
          return num;
        }
        var _num = parseInt(num);
        if (!index) index = 2;
        if (_num != 0) {
          if (_num < 0) {
            _num = -_num;
            for (var i = 1; i < parseInt(index); i++) {
              if (parseInt(_num) < Math.pow(10, i)) {
                _num = "0" + _num;
              }
            }
            _num = "-" + _num;
            return _num;
          }
          for (var i = 1; i < parseInt(index); i++) {
            if (parseInt(_num) < Math.pow(10, i)) {
              _num = "0" + _num;
            }
          }
        }
        return _num;
      }

      let isYear = true;
      this.form.forEach((item, index) => {
        if (item.businessType == "BOOK") {
          if (item.bookEdition_1) {
            if (
              /^\d+$/.test(item.bookEdition_1) == false ||
              item.bookEdition_1.length != 4
            ) {
              isYear = false;
            }
            if (!item.bookEdition_2 || !item.bookEdition_3) {
              isYear = false;
            }
          }
          if (item.bookEdition_2) {
            if (
              /^\d+$/.test(item.bookEdition_2) == false ||
              !(
                Number(item.bookEdition_2) >= 1 &&
                Number(item.bookEdition_2) <= 12
              )
            ) {
              isYear = false;
            }
            if (!item.bookEdition_1 || !item.bookEdition_3) {
              isYear = false;
            }
          }
          if (item.bookEdition_3) {
            if (
              /^\d+$/.test(item.bookEdition_3) == false ||
              !(
                Number(item.bookEdition_3) >= 1 &&
                Number(item.bookEdition_3) <= 99
              )
            ) {
              isYear = false;
            }
            if (!item.bookEdition_1 || !item.bookEdition_2) {
              isYear = false;
            }
          }

          if (item.bookPrint_1) {
            if (
              /^\d+$/.test(item.bookPrint_1) == false ||
              item.bookPrint_1.length != 4
            ) {
              isYear = false;
            }
            if (!item.bookPrint_2 || !item.bookPrint_3) {
              isYear = false;
            }
          }
          if (item.bookPrint_2) {
            if (
              /^\d+$/.test(item.bookPrint_2) == false ||
              !(Number(item.bookPrint_2) >= 1 && Number(item.bookPrint_2) <= 12)
            ) {
              isYear = false;
            }
            if (!item.bookPrint_1 || !item.bookPrint_3) {
              isYear = false;
            }
          }
          if (item.bookPrint_3) {
            if (
              /^\d+$/.test(item.bookPrint_3) == false ||
              !(Number(item.bookPrint_3) >= 1 && Number(item.bookPrint_3) <= 99)
            ) {
              isYear = false;
            }
            if (!item.bookPrint_1 || !item.bookPrint_2) {
              isYear = false;
            }
          }
        }

        if (item.bookEdition_1 && item.bookEdition_2 && item.bookEdition_3) {
          let year = getZero(Number(item.bookEdition_1), 4);
          let month = getZero(Number(item.bookEdition_2), 2);
          let revision = getZero(Number(item.bookEdition_3), 2);
          formCopy[index].bookEdition = year + month + revision;
        }
        if (item.bookPrint_1 && item.bookPrint_2 && item.bookPrint_3) {
          let year = getZero(Number(item.bookPrint_1), 4);
          let month = getZero(Number(item.bookPrint_2), 2);
          let revision = getZero(Number(item.bookPrint_3), 2);
          formCopy[index].bookPrint = year + month + revision;
        }
      });

      for (let i = 0; i < this.saleOrderDetailsDtoList.length; i++) {
        var c = Object.assign(this.saleOrderDetailsDtoList[i], formCopy[i]);
        this.saleOrderDetailsDtoList[i] = c;
        this.saleOrderDetailsDtoList[i].partialShipment
          ? (this.saleOrderDetailsDtoList[i].partialShipment = true)
          : (this.saleOrderDetailsDtoList[i].partialShipment = false);
        // debugger
        if (
          this.saleOrderDetailsDtoList[i].giveawayNumber == null ||
          this.saleOrderDetailsDtoList[i].giveawayNumber == ""
        ) {
          this.saleOrderDetailsDtoList[i].giveawayNumber = 0;
        }
        if (
          this.saleOrderDetailsDtoList[i].perNumber == null ||
          this.saleOrderDetailsDtoList[i].perNumber == ""
        ) {
          this.saleOrderDetailsDtoList[i].perNumber = 0;
        }
        if (this.saleOrderDetailsDtoList[i].noOrderNumber) {
          this.$message.warning(
            `${this.saleOrderDetailsDtoList[i].materialName}的分批发货的数量与订单数量不符合`
          );
          return;
        }
        this.saleOrderDetailsDtoList[i].bookEdition_2 = getZero(
          Number(this.saleOrderDetailsDtoList[i].bookEdition_2),
          2
        );
        this.saleOrderDetailsDtoList[i].bookEdition_3 = getZero(
          Number(this.saleOrderDetailsDtoList[i].bookEdition_3),
          2
        );
        this.saleOrderDetailsDtoList[i].bookPrint_2 = getZero(
          Number(this.saleOrderDetailsDtoList[i].bookPrint_2),
          2
        );
        this.saleOrderDetailsDtoList[i].bookPrint_3 = getZero(
          Number(this.saleOrderDetailsDtoList[i].bookPrint_3),
          2
        );
        params.saleOrderDetailsDtoList = this.saleOrderDetailsDtoList;
        params.saleOrderDetailsDtoList.forEach((item) => {
          if (!item.qcLevelType || item.qcLevelType.length < 1) {
            item.qcLevelType = null;
          }
          // 处理 deliveryAddress：移除数组中的 null 元素，如果数组为空则设为 null
          if (Array.isArray(item.deliveryAddress)) {
            item.deliveryAddress = item.deliveryAddress.filter(addr => addr !== null);
            if (item.deliveryAddress.length === 0) {
              item.deliveryAddress = null;
            }
          }
        });
      }
      // 表单内容校验
      const validUpper = this.$refs["addForm_upper_father"].validateFormData();
      let validLower = true;
      this.tabList.map((item, index) => {
        const valid =
          this.$refs["addForm_lower_material_" + index][0].validateFormData();
        if (!valid) {
          validLower = false;
        }
      });
      // 运费承担在不是必填时并且为空，赋值为null
      if (params.freightPay == "") {
        params.freightPay = null;
      }

      for (let i = 0; i < params.saleOrderDetailsDtoList.length; i++) {
        let item = params.saleOrderDetailsDtoList[i];
        if (item.businessType == "BOOK") {
          if (item.bookEdition_1 === 0 || item.bookEdition_1 === "") {
            item.bookEdition_1 = null;
          }
          if (item.bookPrint_1 === 0 || item.bookPrint_1 === "") {
            item.bookPrint_1 = null;
          }
          if (item.bookEdition_2 === 0 || item.bookEdition_2 === "") {
            item.bookEdition_2 = null;
          }
          if (item.bookPrint_2 === 0 || item.bookPrint_2 === "") {
            item.bookPrint_2 = null;
          }
          if (item.bookEdition_3 === 0 || item.bookEdition_3 === "") {
            item.bookEdition_3 = null;
          }
          if (item.bookPrint_3 === 0 || item.bookPrint_3 === "") {
            item.bookPrint_3 = null;
          }
        }
      }

      if (!isYear) {
        this.$message({
          type: "warning",
          message: "请输入正确年 月 版次",
          duration: 1000,
        });
        return;
      }
      if (validUpper && validLower && isYear) {
        this.orderLoading = true;
        if (this.reviewData.submitPeople) {
          this.$prompt("请输入变更原因", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            inputPattern: /./,
            inputErrorMessage: "请输入变更原因",
          })
            .then(({ value }) => {
              params.reasonChange = value;
              saleOrderSave(params)
                .then((res) => {
                  if (res.success) {
                    orderCacheAddCache(res.data.content.code);
                    this.$message.success("变更保存成功！");
                    this.reviewData = res.data.content;
                    this.printParams()
                    this.reviewData.saleOrderDetailsDtoList.forEach((item) => {
                      item.otherCostDtoDelList = [];
                      let other = {
                        content: item.otherCostDtoList,
                      };
                      item.otherCostDtoList = other;
                    });

                    this.state = res.data.content.state;
                    this.orderLoading = false;
                    this.addDisabledAttr(this.add.configurationUpper);
                    this.addDisabledAttr(this.add.configurationMiddle);
                    this.tabList.forEach((item) => {
                      this.addDisabledAttr(item);
                    });
                  } else {
                    this.orderLoading = false;
                  }
                })
                .catch(() => {
                  this.orderLoading = false;
                });
            })
            .catch(() => {
              this.orderLoading = false;
            });
        } else {
          this.orderLoading = true;
          saleOrderSave(params)
            .then((res) => {
              if (res.success) {
                orderCacheAddCache(res.data.content.code);
                this.$message.success("保存成功！");
                for (
                  let i = 0;
                  i < res.data.content.saleOrderDetailsDtoList.length;
                  i++
                ) {
                  this.$refs["addForm_lower_material_" + i][0].copyFromData(
                    res.data.content.saleOrderDetailsDtoList[i]
                  );
                }
                this.reviewData = res.data.content;
                this.printParams()
                this.footerList.map((item) => {
                  item.value = this.reviewData[item.key] || "";
                });
                this.mirrorData(this.reviewData);
                this.state = res.data.content.state;
                this.orderLoading = false;

                this.addDisabledAttr(this.add.configurationUpper);
                this.addDisabledAttr(this.add.configurationMiddle);
                this.tabList.forEach((item) => {
                  this.addDisabledAttr(item);
                });
              } else {
                this.orderLoading = false;
              }
            })
            .catch(() => {
              this.orderLoading = false;
            });
        }
      }
    },

    /**
     * 订单审核
     */
    doSaleOrderReview() {
      const params = Object.assign(
        {},
        this.reviewData,
        this.otherParams,
        this.form_upper
      );
      // 表单校验
      const validUpper = this.$refs["addForm_upper_father"].validateFormData();
      let validLower = true;
      this.tabList.map((item, index) => {
        const valid =
          this.$refs["addForm_lower_material_" + index][0].validateFormData();
        if (!valid) {
          validLower = false;
        }
      });
      if (!validUpper) {
        return;
      }
      if (!validLower) {
        return;
      }
      this.orderLoading = true;
      saleOrderReview(params)
        .then((res) => {
          if (res.success) {
            this.$message.success("审核成功！");
            this.reviewData = res.data.content;
            this.printParams()
            this.footerList.map((item) => {
              item.value = this.reviewData[item.key] || "";
            });
            this.state = res.data.content.state;
            this.orderLoading = false;
            this.reviewData.saleOrderDetailsDtoList.forEach((item) => {
              item.otherCostDtoDelList = [];
              let other = {
                content: item.otherCostDtoList,
              };
              item.otherCostDtoList = other;
            });
            this.orderState = false;
            this.addDisabledAttr(this.data1.layoutDetailsDtos);
            this.tabList.map((item, index) => {
              this.addDisabledAttr(item);
            });
          } else {
            this.orderLoading = false;
          }
        })
        .catch(() => {
          this.orderLoading = false;
        });
    },

    /**
     * 订单反审核
     */
    doSaleOrderUnreview() {
      this.orderLoading = true;
      const params = Object.assign({}, { id: this.reviewData.id });
      saleOrderUnreview(params)
        .then((res) => {
          if (res.success) {
            this.$message.success("反审核成功！");
            this.orderState = true;
            this.reviewData = res.data.content;
            this.printParams()
            this.footerList.map((item) => {
              item.value = this.reviewData[item.key] || "";
            });
            this.state = res.data.content.state;
            this.orderLoading = false;
            this.reviewData.saleOrderDetailsDtoList.forEach((item) => {
              item.otherCostDtoDelList = [];
              let other = {
                content: item.otherCostDtoList,
              };
              item.otherCostDtoList = other;
            });
          } else {
            this.orderLoading = false;
          }
        })
        .catch(() => {
          this.orderLoading = false;
        });
    },
    /**
     * 提交订单
     */
    doSaleOrderSubmit() {
      this.orderLoading = true;
      const params = Object.assign({}, { id: this.reviewData.id, flag: true });
      saleOrderSubmit(params)
        .then((res) => {
          if (res.success) {
            this.$message.success("订单提交成功！");
            this.reviewData = res.data.content;
            this.printParams()
            this.footerList.map((item) => {
              item.value = this.reviewData[item.key] || "";
            });
            this.state = res.data.content.state;
            this.orderLoading = false;
            this.reviewData.saleOrderDetailsDtoList.forEach((item) => {
              item.otherCostDtoDelList = [];
              let other = {
                content: item.otherCostDtoList,
              };
              item.otherCostDtoList = other;
            });
            this.orderState = false;
          }
        })
        .catch(() => {
          this.orderLoading = false;
        });
    },
    /**
     * 提交销售
     */
    doSaleOrderSubmit2() {
      const params = Object.assign({}, { id: this.reviewData.id, flag: false });
      this.orderLoading = true;

      saleOrderSubmit(params)
        .then((res) => {
          if (res.success) {
            this.$message.success("订单提交销售单成功！");
            this.reviewData = res.data.content;
            this.printParams()
            this.state = res.data.content.state;
            this.orderLoading = false;
            this.reviewData.saleOrderDetailsDtoList.forEach((item) => {
              item.otherCostDtoDelList = [];
              let other = {
                content: item.otherCostDtoList,
              };
              item.otherCostDtoList = other;
            });
            this.orderState = false;
          }
        })
        .catch(() => {
          this.orderLoading = false;
        });
    },
    // /**
    //  * 订单锁定
    //  */
    // lockOrder() {
    //   let params = Object.assign({}, this.otherParams, this.form_upper);
    //   params.saleOrderDetailsDtoList = this.saleOrderDetailsDtoList;
    //   saleOrderReview(params)
    //     .then(res => {
    //       if (res.success) {
    //         this.$message.success("审核提交成功！");
    //         this.getSaleOrderAccordingToId(this.reviewData.id);
    //         this.add.buttonList[1].text = "反审核";
    //       }
    //     })
    //     .catch(() => {});
    // },
    forceUpdate() {
      this.$forceUpdate();
    },
    /**
     * 提取下方对象
     */
    extractObject(lowerData) {
      this.form = [];
      let _obj = {};
      lowerData.forEach((item, index) => {
        _obj = {
          drugTestBegin: item.drugTestBegin,
          drugTestEnd: item.drugTestEnd,
          connectionNumber: item.connectionNumber,
          barCode: item.barCode,
          dateBrand: item.dateBrand,
          copiesOfEach: item.copiesOfEach,
          noteBatchNo: item.noteBatchNo,
          numberSegmentBegin: item.numberSegmentBegin,
          numberSegmentEnd: item.numberSegmentEnd,
          rewindingDirectionId: item.rewindingDirectionId,
          plateNumber: item.plateNumber,
          plateNumber: item.plateNumber,
          plateNumber: item.plateNumber,
          rowOrRoll: item.rowOrRoll,
          packSpecification: item.packSpecification,
          workBag: item.workBag,
          qualityGradeId: item.qualityGradeId,
          qcLevelType: item.qcLevelType,
          bookNumber: item.bookNumber,
          bookApproval: item.bookApproval,
          bookPrice: item.bookPrice,
          bookSpine: item.bookSpine,
          begin: item.begin,
          finish: item.finish,
          bookEdition_1: item.bookEdition_1,
          bookEdition_2: item.bookEdition_2,
          bookEdition_3: item.bookEdition_3,
          bookPrint_1: item.bookPrint_1,
          bookPrint_2: item.bookPrint_2,
          bookPrint_3: item.bookPrint_3,
          partialShipment: item.partialShipment,
          businessType: item.businessType,
          saleBatchNoDeleteList: item.saleBatchNoDeleteList,
          saleOrderBatchNoDtoList: item.saleOrderBatchNoDtoList,
          otherCostDtoDelList: [],
        };
        _obj.otherCostDtoList = {
          content: [],
        };
        _obj.otherCostDtoList.content =
          item.otherCostDtoList && item.otherCostDtoList.length > 0
            ? item.otherCostDtoList
            : [
                {
                  materialName: item.materialName,
                  amount: 0,
                  type: "",
                },
              ];
        this.form.push(_obj);
        console.log("form", this.form[index].otherCostDtoList);
        // 版次和印刷
        if (
          lowerData[index].bookEdition &&
          lowerData[index].bookEdition.indexOf("-") !== -1
        ) {
          const bookEdition = lowerData[index].bookEdition;
          const editionArr = bookEdition.split("-");
          if (editionArr.length == 3) {
            this.form[index].bookEdition_1 = editionArr[0];
            this.form[index].bookEdition_2 = editionArr[1];
            this.form[index].bookEdition_3 = editionArr[2];
          }
        } else if (lowerData[index].bookEdition) {
          this.form[index].bookEdition_1 = lowerData[index].bookEdition_1;
          this.form[index].bookEdition_2 =
            lowerData[index].bookEdition_2.length < 2
              ? "0" + lowerData[index].bookEdition_2
              : lowerData[index].bookEdition_2;
          this.form[index].bookEdition_3 = lowerData[index].bookEdition_3;
        }
        if (
          lowerData[index].bookPrint &&
          lowerData[index].bookPrint.indexOf("-") !== -1
        ) {
          const bookPrint = lowerData[index].bookPrint;
          const printArr = bookPrint.split("-");
          if (printArr.length == 3) {
            this.form[index].bookPrint_1 = printArr[0];
            this.form[index].bookPrint_2 = printArr[1];
            this.form[index].bookPrint_3 = printArr[2];
          }
        } else if (lowerData[index].bookPrint) {
          this.form[index].bookPrint_1 = lowerData[index].bookPrint_1;
          this.form[index].bookPrint_2 =
            lowerData[index].bookPrint_2.length < 2
              ? "0" + lowerData[index].bookPrint_2
              : lowerData[index].bookPrint_2;
          this.form[index].bookPrint_3 = lowerData[index].bookPrint_3;
        }
      });
    },
    /**
     * 查看-表单信息反显
     * params{}
     */
    async mirrorData(obj = {}) {
      if (Object.keys(obj).length > 0) {
        if (obj.state != "SAVED") {
          this.orderState = false;
        } else {
          this.orderState = true;
        }

        // 若有反显数据，则反显，否则直接返回
        const mock = JSON.parse(JSON.stringify(obj));
        const lowerData = mock.saleOrderDetailsDtoList || [];
        this.lowerData = lowerData;
        delete mock.saleOrderDetailsDtoList || {};
        const upperData = mock;
        this.showList = lowerData[this.activeName].businessType;
        this.extractObject(lowerData);

        // 版次和印刷
        if (
          lowerData[this.activeName].bookEdition &&
          lowerData[this.activeName].bookEdition.indexOf("-") !== -1
        ) {
          const bookEdition = lowerData[this.activeName].bookEdition;
          const editionArr = bookEdition.split("-");
          if (editionArr.length == 3) {
            this.form[this.activeName].bookEdition_1 = editionArr[0];
            this.form[this.activeName].bookEdition_2 = editionArr[1];
            this.form[this.activeName].bookEdition_3 = editionArr[2];
          }
        } else if (lowerData[this.activeName].bookEdition) {
          this.form[this.activeName].bookEdition_1 =
            lowerData[this.activeName].bookEdition_1;
          this.form[this.activeName].bookEdition_2 =
            lowerData[this.activeName].bookEdition_2.lenght < 0
              ? "0" + lowerData[this.activeName].bookEdition_2
              : lowerData[this.activeName].bookEdition_2;
          this.form[this.activeName].bookEdition_3 =
            lowerData[this.activeName].bookEdition_3;
        }
        if (
          lowerData[this.activeName].bookPrint &&
          lowerData[this.activeName].bookPrint.indexOf("-") !== -1
        ) {
          const bookPrint = lowerData[this.activeName].bookPrint;
          const printArr = bookPrint.split("-");
          if (printArr.length == 3) {
            this.form[this.activeName].bookPrint_1 = printArr[0];
            this.form[this.activeName].bookPrint_2 = printArr[1];
            this.form[this.activeName].bookPrint_3 = printArr[2];
          }
        } else if (lowerData[this.activeName].bookPrint) {
          this.form[this.activeName].bookPrint_1 =
            lowerData[this.activeName].bookPrint_1;
          this.form[this.activeName].bookPrint_2 =
            lowerData[this.activeName].bookPrint_2.length < 2
              ? "0" + lowerData[this.activeName].bookPrint_2
              : lowerData[this.activeName].bookPrint_2;
          this.form[this.activeName].bookPrint_3 =
            lowerData[this.activeName].bookPrint_3;
        }

        this.otherParams = Object.assign(this.otherParams, {
          createPeopleId: upperData.createPeopleId,
          deptId: upperData.deptId,
          followId: upperData.followId,
          invalidPeopleId: upperData.invalidPeopleId,
          invoiceStyleId: upperData.invoiceStyleId,
          payStyleId: upperData.payStyleId,
          reviewPeopleId: upperData.reviewPeopleId,
          salesmanId: upperData.salesmanId,
          submitPeopleId: upperData.submitPeopleId,
          customerId: upperData.customerId,
          id: upperData.id,
          code: upperData.code,
          isInvoice: upperData.isInvoice,
          giftRate: upperData.giftRate,
        });
        this.$nextTick(() => {
          console.log("this.$refs", this.$refs["addForm_upper_father"]);
          this.$refs["addForm_upper_father"].copyFromData(upperData);
        });

        const res1 = await getProduct();
        const ORDER_OCCUPY = res1.data.content.filter((item) => {
          return item.key === "ORDER_OCCUPY";
        });
        const order = await orderCacheAddCache(upperData.code);
        if (order.code == 28006 && ORDER_OCCUPY[0].state === 1) {
          this.ORDER_OCCUPY = true;
        } else {
          this.ORDER_OCCUPY = false;
        }

        this.formatDataSource(upperData.customerId);
        if (lowerData && lowerData.length > 0) {
          lowerData.map((item, index) => {
            if (index == 0) {
              this.formatLowerForm(this.tabList[index], item.materialName);
            }
            if (index != 0) {
              if (this.tabList.length < lowerData.length) {
                this.tabList.push(
                  JSON.parse(JSON.stringify(this.add.configurationLower))
                );
              }
              this.formatLowerForm(this.tabList[index], item.materialName);
            }
            item.number = item.number;
            item.amount = item.amount.toFixed(this.amountDecimal);
            item.price = item.price.toFixed(this.priceDecimal);
            setTimeout(() => {
              this.$nextTick(() => {
                this.$refs["addForm_lower_material_" + index][0].copyFromData(
                  item
                );
                const res =
                  this.$refs[
                    "addForm_lower_material_" + index
                  ][0].returnFormData();
                this.$set(res, "totalPage", item.totalPage);
                this.setConfigAccordingBusinessType(this.activeName);
              });
            }, 555);
          });
        }

        // if (obj.saleOrderDetailsDtoList.length >= 2) {
        //   this.extractObject(obj.saleOrderDetailsDtoList);
        // } else {
        //   this.extractObject([...obj.saleOrderDetailsDtoList]);
        // }
      } else {
        this.orderState = true;
        return false;
      }
    },
    /**
     * 提取订单-表单信息反显
     * params{}
     */
    async mirrorDataExtract(obj = []) {
      if (obj.length > 0) {
        const form_upper = this.$refs["addForm_upper_father"].returnFormData();
        const addForm_upper_father_ele = this.$refs["addForm_upper_father"];
        let upperData = null;
        if (!form_upper.customerName) {
          this.formatDataSource(obj[0].customerId);
          let deliveryAddress = obj[0].deliveryAddress;
          upperData = {
            giftRate: obj[0].giftRate,
            id: null,
            gmtCreate: null,
            customerId: obj[0].customerId,
            customerName: obj[0].customerName,
            code: "",
            linkman: obj[0].linkman,
            tel: obj[0].tel,
            deptId: obj[0].deptId,
            dept: obj[0].dept,
            salesmanId: obj[0].salesmanId,
            salesman: obj[0].salesman,
            amount: obj[0].amount,
            settleStyleId: obj[0].settleStyleId,
            settleStyle: obj[0].settleStyle,
            invoiceStyleId: obj[0].invoiceStyleId,
            invoiceStyle: obj[0].invoiceStyle,
            followId: obj[0].followId,
            follow: obj[0].follow,
            payStyleId: obj[0].payStyleId,
            payStyle: obj[0].payStyle,
            prePayment: 0.0,
            leftAmount: 0.0,
            cusOrderDate: obj[0].cusOrderDate,
            arriveStyleId: obj[0].arriveStyleId,
            arriveStyle: obj[0].arriveStyle,
            freightPay: obj[0].freightPay,
            deliveryAddress: deliveryAddress.split("\n")[0] || "",
            createPeopleId: "",
            createPeople: "",
            submitPeopleId: "",
            submitPeople: "",
            submitTime: null,
            reviewPeopleId: "",
            reviewPeople: "",
            reviewTime: null,
            invalidPeopleId: "",
            invalidPeople: "",
            invalidTime: null,
            state: "",
            reasonChange: null,
            specificationModel: obj[0].specificationModel,
            customerMaterialCode: obj[0].customerMaterialCode,
            materialName: "",
            // partialShipment: obj[0].partialShipment,
            // isOver: obj[0].isOver, saleOrderBatchNoDtoList: obj[0].saleOrderBatchNoDtoList,
            // saleBatchNoDeleteList: obj[0].saleBatchNoDeleteList
          };
        }
        const lowerData = [];
        console.log(this.tabList, "this.tabList");
        for (const i in this.tabList) {
          const item =
            this.$refs["addForm_lower_material_" + i][0].returnFormData();

          console.log(item, "this.tabList");
          if (item.materialId) {
            lowerData.push({
              workBag: null,
              dateBrand: null,
              barCode: null,
              ...item,
            });
          }
        }
        for (const i in obj) {
          const item = obj[i];
          console.log(item, "ssm ");
          const entity = {
            workBag: null,
            dateBrand: null,
            id: "",
            gmtCreate: null,
            pid: "",
            materialId: item.materialId,
            workId: "",
            workCode: "",
            materialName: item.materialName,
            number: item.number,
            perNumber: item.perNumber,
            giveawayNumber: 0.0,
            hasSellNumber: 0.0,
            unit: item.unit,
            price: item.price,
            amount: item.amount,
            taxRate: item.taxRate,
            productTypeId: item.productTypeId,
            productType: item.productType,
            size: item.size,
            batchNo: "",
            orderTypeId: item.orderTypeId,
            orderType: item.orderType,
            cusBatchNo: "",
            cusOrderCode: "",
            printStandardId: item.printStandardId,
            printStandard: item.printStandard,
            barCode: "",
            exampleStyleId: item.exampleStyleId,
            exampleStyle: item.exampleStyle,
            sampleStyleId: item.sampleStyleId,
            sampleStyle: item.sampleStyle,
            deliveryDate: null,
            packStyleId: item.packStyleId,
            packStyle: item.packStyle,
            pcsNumber: item.pcsNumber,
            packRemark: item.packRemark,
            deliveryRemark: item.deliveryRemark,
            productRemark: item.productRemark,
            orderRemark: item.orderRemark,
            businessType: item.businessType,
            specificationModel: item.specificationModel,
            customerMaterialCode: item.customerMaterialCode,
            // copyId在新建订单时为null，提取历史时为原单ID。保存时带到后台，不需要逻辑处理
            copyId: item.copyId,
            partialShipment: item.partialShipment,

            // saleOrderBatchNoDtoList: item.saleOrderBatchNoDtoList,
            // saleBatchNoDeleteList: item.saleBatchNoDeleteList
          };
          lowerData.push(entity);
        }
        // upperData.cusOrderDate: "";
        if (!form_upper.customerName) {
          this.otherParams.customerId = upperData.customerId;
          this.otherParams.giftRate = upperData.giftRate;
          this.$nextTick(() => {
            addForm_upper_father_ele.copyFromData(upperData);
            this.formatDataSource(upperData.customerId);
          });
        }
        if (lowerData && lowerData.length > 0) {
          // this.reviewData.saleOrderDetailsDtoList = this.reviewData
          //   .saleOrderDetailsDtoList
          //   ? this.reviewData.saleOrderDetailsDtoList
          //   : [];
          this.reviewData.saleOrderDetailsDtoList = [];
          const lowerDataConcat =
            this.reviewData.saleOrderDetailsDtoList.concat(lowerData);
          console.log(lowerDataConcat, "lowerDataConcat");
          // 清空原来的物料列表
          this.tabList = [];
          this.tabList.push(
            JSON.parse(JSON.stringify(this.add.configurationLower))
          );
          lowerDataConcat.map((item, index) => {
            if (index == 0) {
              this.formatLowerForm(this.tabList[index], item.materialName);
              this.activeName = "0";
            }
            if (index != 0) {
              this.tabList.push(
                JSON.parse(JSON.stringify(this.add.configurationLower))
              );
              this.formatLowerForm(this.tabList[index], item.materialName);
            }
            setTimeout(() => {
              // item.id = "";
              this.$refs["addForm_lower_material_" + index][0].copyFromData(
                item
              );
              this.calcMaterialSum();
            }, 1000);
          });
        }

        const {
          data: { content },
        } = await prodName();
        this.form = this.form.filter((item) => item.businessType !== "");
        content.forEach((c) => {
          obj.forEach((item) => {
            if ((c.key = item.productTypeId)) {
              item.businessType = c.name;
              let otherCostDtoList = {
                content: [],
              };
              otherCostDtoList.content =
                item.otherCostDtoList && item.otherCostDtoList.lenght > 0
                  ? item.otherCostDtoList
                  : [
                      {
                        materialName: item.materialName,
                        amount: 0,
                        type: "",
                      },
                    ];
              this.form.push({
                otherCostDtoList: otherCostDtoList,
                drugTestBegin: item.drugTestBegin,
                drugTestEnd: item.drugTestEnd,
                connectionNumber: item.connectionNumber,
                barCode: item.barCode,
                dateBrand: item.dateBrand,
                copiesOfEach: item.copiesOfEach,
                noteBatchNo: item.noteBatchNo,
                numberSegmentBegin: item.numberSegmentBegin,
                numberSegmentEnd: item.numberSegmentEnd,
                rewindingDirectionId: item.rewindingDirectionId,
                plateNumber: item.plateNumber,
                plateNumber: item.plateNumber,
                plateNumber: item.plateNumber,
                rowOrRoll: item.rowOrRoll,
                packSpecification: item.packSpecification,
                workBag: item.workBag,
                qualityGradeId: item.qualityGradeId,
                qcLevelType: item.qcLevelType,
                bookNumber: item.bookNumber,
                bookApproval: item.bookApproval,
                bookPrice: item.bookPrice,
                bookSpine: item.bookSpine,
                begin: item.begin,
                finish: item.finish,
                bookEdition_1: item.bookEdition_1,
                bookEdition_2: item.bookEdition_2,
                bookEdition_3: item.bookEdition_3,
                bookPrint_1: item.bookPrint_1,
                bookPrint_2: item.bookPrint_2,
                bookPrint_3: item.bookPrint_3,
                businessType: item.businessType,
                partialShipment: item.partialShipment,
                saleOrderBatchNoDtoList: item.saleOrderBatchNoDtoList,
                saleBatchNoDeleteList: item.saleBatchNoDeleteList,
              });
            }
          });
        });
        this.showList = this.form[0].businessType;
      } else {
        return false;
      }
    },
    /**
     * 遍历添加disabled属性
     */
    addDisabledAttr(arr) {
      arr.map((item) => {
        item.readonly = true;
      });
    },
    /**
     * 遍历去除disabled属性
     */
    removeDisabledAttr(arr, isMiddle) {
      let blankArr = [];
      if (isMiddle) {
        blankArr = ["code", "deptId"];
      } else {
        blankArr = ["code", "deptId", "amount"];
      }
      arr.map((item) => {
        if (!blankArr.includes(item.fieldName)) {
          item.readonly = false;
          item.disable = false;
        }
      });
    },
    /**
     * 变更情况下的添加部分disabled属性（upper部分）
     */
    addDisabledAttr_change(arr) {
      arr.map((item) => {
        if (
          item.fieldName == "customerName" ||
          item.fieldName == "materialName" ||
          item.fieldName == "size" ||
          item.fieldName == "code"
        ) {
          item.readonly = true;
          item.disable = true;
        } else {
          item.readonly = false;
          item.disable = false;
        }
      });
    },
    /**
     * 变更情况下的添加部分disabled属性（lower部分）
     */
    addDisabledAttrForTabList_change(arr) {
      if (arr && arr.length > 0) {
        arr.map((item, index) => {
          this.addDisabledAttr_change(item);
        });
      }
    },
    /**
     * 打印数据
     */
    printParams() {
      if (this.reviewData.id) {
        this.printTemplate.main = [];
        this.printTemplate.details = [];
        const printDataObj = JSON.parse(JSON.stringify(this.reviewData));
        this.printTemplate.details = JSON.parse(
          JSON.stringify(printDataObj.saleOrderDetailsDtoList)
        );
            
        // 查找 orderTypeId 的下拉数据配置
        let orderTypeOptions = [];
        let orderTypeConfig = this.add.configurationUpper.find(item => item.fieldName === 'orderTypeId')
          || this.add.configurationLower.find(item => item.fieldName === 'orderTypeId')
          || this.add.configurationMiddle.find(item => item.fieldName === 'orderTypeId');
            
        if (orderTypeConfig && Array.isArray(orderTypeConfig.dataSource)) {
          orderTypeOptions = orderTypeConfig.dataSource;
        }
            
        // 转换明细中的orderTypeId为label
        if (orderTypeOptions.length > 0 && this.printTemplate.details) {
          this.printTemplate.details.forEach((detail) => {
            if (detail.orderTypeId) {
              const found = orderTypeOptions.find(item => item.value === detail.orderTypeId);
              if (found) {
                detail.orderType = found.label;
              }
            }
          });
        }
            
        delete printDataObj.saleOrderDetailsDtoList;
        this.printTemplate.main.push(printDataObj);
      }
    },
    /**
     * 格式化保存的数据
     */
    formatSubmitData() {
      this.saleOrderDetailsDtoList = [];
      this.form_upper = this.$refs["addForm_upper_father"].returnFormData();
      // 处理主表中的 deliveryAddress：移除数组中的 null 元素，如果数组为空则设为 null
      if (Array.isArray(this.form_upper.deliveryAddress)) {
        this.form_upper.deliveryAddress = this.form_upper.deliveryAddress.filter(item => item !== null);
        if (this.form_upper.deliveryAddress.length === 0) {
          this.form_upper.deliveryAddress = null;
        }
      }
      this.tabList.map((item, index) => {
        let obj = {};
        if (this.isOtherPay == "false") {
          obj.otherCostDtoList = [];
          obj.otherCostDtoDelList = [];
        } else {
          obj.otherCostDtoList = this.form[index].otherCostDtoList.content;
          obj.otherCostDtoDelList = this.form[index].otherCostDtoDelList;
        }
        // obj.otherCostDtoList = this.form[index].otherCostDtoList.content;
        // obj.otherCostDtoDelList = this.form[index].otherCostDtoDelList;
        obj = Object.assign(
          obj,
          this.$refs[`addForm_lower_material_${index}`][0].returnFormData()
        );
        // 处理 deliveryAddress：移除数组中的 null 元素，如果数组为空则设为 null
        if (Array.isArray(obj.deliveryAddress)) {
          obj.deliveryAddress = obj.deliveryAddress.filter(item => item !== null);
          if (obj.deliveryAddress.length === 0) {
            obj.deliveryAddress = null;
          }
        }
        this.saleOrderDetailsDtoList.push(
          obj
          // this.$refs[`addForm_lower_material_${index}`][0].returnFormData()
        );
      });
    },
    /**
     * select下拉监听
     */
    handleSelectChange(val, items) {
      console.log(val, items, 3333333333);
      if (items.fieldName !== "linkman") {
        items.dataSource.map((item) => {
          if (item.value == val) {
            if (item.name)
              this.form[Number(this.activeName)]["businessType"] = item.name;
          }
        });
      }
      switch (items.fieldName) {
        case "productTypeId":
          let businessType = "";
          items.dataSource.map((item) => {
            if (item.value == val) {
              businessType = item.name;
              this.showList = businessType;
              this.$refs[
                "addForm_lower_material_" + this.activeName
              ][0].clearValidate();
              const dynamicLayoutConfig =
                findConfigAccordingBusinessType(businessType);
              const data = JSON.parse(JSON.stringify(dynamicLayoutConfig));
              this.modifyLowerConfigForManualEntry(data.layoutDetailsDtos);
              // 覆盖当前激活的表单layout
              this.tabList.splice(this.activeName, 1, data.layoutDetailsDtos);
              // 获取
              getSelectData(data.layoutDetailsDtos);
              const currentIndexFormData =
                this.$refs[
                  "addForm_lower_material_" + this.activeName
                ][0].returnFormData();
              this.formatLowerForm(
                this.tabList[this.activeName],
                currentIndexFormData.materialName
              );
            }
            return;
          });
          break;
        case "salesmanId":
          const params = Object.assign({}, { id: val });
          if (val) {
            findUserById(params)
              .then((res) => {
                const formData =
                  this.$refs["addForm_upper_father"].returnFormData();
                formData.deptId = res.data.content.deptId;
                this.$refs["addForm_upper_father"].copyFromData(formData);
              })
              .catch();
          }
          break;
        case "linkman":
          let tel = "";
          const formData = this.$refs["addForm_upper_father"].returnFormData();
          for (const i in items.dataSourceCopy) {
            const item = items.dataSourceCopy[i];
            if (item.key === val) {
              tel = item.name;
              break;
            }
          }
          formData.tel = tel;
          this.$refs["addForm_upper_father"].copyFromData(formData);
          break;
        case "qcLevelType":
          this.form[Number(this.activeName)].qcLevelType = val;
          break;
        case "deliveryAddress":
          this.form[Number(this.activeName)].deliveryAddress = val;
          break;
      }
    },
    /**
     * 变更
     */
    doChange() {
      const params = Object.assign({ id: this.reviewData.id });
      saleOrderChange(params)
        .then((res) => {
          if (res.success) {
            this.reviewData = res.data.content;
            this.printParams()
            this.reviewData.saleOrderDetailsDtoList.forEach((item) => {
              item.otherCostDtoDelList = [];
              let other = {
                content: item.otherCostDtoList,
              };
              item.otherCostDtoList = other;
            });
            this.otherParams = res.data.content;
            this.state = "EDIT";
            this.removeDisabledAttr(this.add.configurationUpper);
            this.removeDisabledAttr(this.add.configurationMiddle, 'middle');
            this.tabList.map((item) => {
              this.removeDisabledAttr(item, 'middle');
            });
          }
        })
        .catch(() => {});
    },
    formInputChange2(val, item) {
      const currentIndexFormData =
        this.$refs[
          "addForm_lower_material_" + this.activeName
        ][0].returnFormData();

      if (item.fieldName === "number") {
        // 赠货数 = 订单数量 * (订单赠品率 / 100)
        currentIndexFormData.giveawayNumber = parseInt(
          excuteResult(
            Number(currentIndexFormData.number) *
              (Number(this.otherParams.giftRate) / 100)
          )
        );
        this.$refs[`addForm_lower_material_${this.activeName}`][0].copyFromData(
          currentIndexFormData
        );
      }
    },
    /**
     * input输入框改变
     */
    formInputChange(val, item) {
      console.log(val, item, "ssss");

      if (item.fieldName == "price" || item.fieldName == "number") {
        this.calcAmount();
      }
      if (item.fieldName == "amount") {
        this.calcAmount1(val);
      }

      const currentIndexFormData =
        this.$refs[
          "addForm_lower_material_" + this.activeName
        ][0].returnFormData();

      if (item.fieldName === "amount") {
        currentIndexFormData.price = excuteResult(
          Number(currentIndexFormData.amount) /
            Number(currentIndexFormData.number)
        ).toFixed(this.priceDecimal);
        this.$refs[`addForm_lower_material_${this.activeName}`][0].copyFromData(
          currentIndexFormData
        );
      }

      switch (item.fieldName) {
        case "pcsNumber":
          this.$set(
            currentIndexFormData,
            "pcsNumber",
            val.replace(/[^\d.]/g, "")
          );
          this.$refs[
            `addForm_lower_material_${this.activeName}`
          ][0].copyFromData(currentIndexFormData);
          break;
        case "number":
          this.$set(currentIndexFormData, "number", val.replace(/[^\d]/g, ""));
          break;
        case "giveawayNumber":
          this.$set(
            currentIndexFormData,
            "giveawayNumber",
            val.replace(/[^0-9]/g, "")
          );

          console.log(this.otherParams.giftRate, "this.otherParams.giftRate");
          break;
        case "perNumber":
          this.$set(
            currentIndexFormData,
            "perNumber",
            val.replace(/[^0-9]/g, "")
          );
          break;
        case "price":
          this.$set(currentIndexFormData, "price", val.replace(/[^\d.]/g, ""));
          break;
        case "taxRate":
          this.$set(
            currentIndexFormData,
            "taxRate",
            val.replace(/[^\d.]/g, "")
          );
          break;
        /*case "batchNo":
         this.$set(
            currentIndexFormData,
            "batchNo",
            val.replace(/[^\d.]/g, "")
          );
          break;*/
        case "taxRate":
          this.$set(
            currentIndexFormData,
            "taxRate",
            val.replace(/[^\d.]/g, "")
          );
        // case "cusBatchNo":
        //   this.$set(
        //     currentIndexFormData,
        //     "cusBatchNo",
        //     val.replace(/[^\d.]/g, "")
        //   );
        //   break;
        // case "cusOrderCode":
        //   this.$set(
        //     currentIndexFormData,
        //     "cusOrderCode",
        //     val.replace(/[^\d.]/g, "")
        //   );
      }
    },
    /**
     * 物料输入数量和单价发生变化时计算金额
     */
    calcAmount() {
      const currentIndexFormData =
        this.$refs[
          "addForm_lower_material_" + this.activeName
        ][0].returnFormData();
      currentIndexFormData.amount = accMul(
        currentIndexFormData.price || 0,
        currentIndexFormData.number || 0,
        this.amountDecimal
      );
      this.$refs[`addForm_lower_material_${this.activeName}`][0].copyFromData(
        currentIndexFormData
      );
      this.calcMaterialSum();
    },
    // 输入金额则直接使用金额计算
    calcAmount1(val) {
      const currentIndexFormData =
        this.$refs[
          "addForm_lower_material_" + this.activeName
        ][0].returnFormData();
      currentIndexFormData.amount = val;
      this.$refs[`addForm_lower_material_${this.activeName}`][0].copyFromData(
        currentIndexFormData
      );
      this.calcMaterialSum();
    },
    /**
     * 打开导入物料选择
     */
    showImportMaterial() {
      // 拿对应的dialog数据
      this.materialLayerId = this.$layer.iframe({
        content: {
          content: Material,
          parent: this,
          data: {
            isInventory: 1,
          },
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
    /**
     * 在lowerForm配置中的materialName中增加tabName
     */
    formatLowerForm(arr = [], materialName) {
      arr.map((item) => {
        if (item.fieldName == "materialName") {
          item.tabName = materialName || "";
          return;
        }
      });
      this.tabList.forEach((item, index) => {
        this.$set(this.tabList, index, item);
      });
    },

    /**
     *计算所有物料总金额
     */
    calcMaterialSum() {
      this.$nextTick(() => {
        setTimeout(() => {
          let sum = 0;
          this.tabList.map((item, index) => {
            const formData =
              this.$refs[`addForm_lower_material_${index}`][0].returnFormData();
            sum = accAdd(sum, formData.amount || 0);
            // sum += formData.amount || 0
            const lowerForm = JSON.parse(JSON.stringify(formData));
            if (!lowerForm.taxRate) {
              lowerForm.taxRate = 0;
              this.$refs[`addForm_lower_material_${index}`][0].copyFromData(
                lowerForm
              );
            }
          });
          const res = JSON.parse(
            JSON.stringify(this.$refs["addForm_upper_father"].returnFormData())
          );
          res.amount = sum;
          this.$refs["addForm_upper_father"].copyFromData(res);
        }, 0);
      });
    },
    /**
     * formatDataSource
     */
    async formatDataSource(id = "") {
      //送货地址
      const res = await crudCustomer.addressKmGet(id);
      const content = res.data.content.map((item) => {
        return {
          key: item.id,
          label: item.address,
          name: null,
          value: item.id,
        };
      });
      this.add.configurationUpper.map((item) => {
        if (item.fieldName == "deliveryAddress") {
          item.dataSource = content ? content : [];
          this.deliveryAddress = content ? content : [];
          item.dataSourceCopy = JSON.parse(JSON.stringify(item.dataSource));
        }
      });
      // 联系人
      const res2 = await getLinkmanAccordingCustomerId(id);
      this.add.configurationUpper.map((item) => {
        if (item.fieldName == "linkman") {
          item.dataSource = res2.data.content ? res2.data.content : [];
          item.dataSourceCopy = JSON.parse(JSON.stringify(item.dataSource));
        }
      });
    },
    /**
     * 获取ERP设置数据
     */
    getErpSettingData() {
      getErpSettingData()
        .then((res) => {
          if (res.success) {
            this.showLog(res.data.content);
          }
        })
        .catch((error) => {});
    },
    /**
     * taxRate数据反显
     */
    showLog(arr) {
      arr.map((item) => {
        this.taxRate = item.sysKey == "TAX_RATE" ? item.sysValue : "";
        return;
      });
      this.$refs["addForm_lower_material_" + this.activeName][0].copyFromData({
        taxRate: this.taxRate,
      });
    },
    /**
     *变更后，格式化表单
     */
    formatChange() {
      this.$nextTick(() => {
        setTimeout(() => {
          this.mirrorData(this.reviewData);
          if (
            this.reviewData.state == "SAVED" &&
            this.reviewData.submitPeople
          ) {
            // 变更状态
            this.addDisabledAttr_change(this.add.configurationUpper);
            this.addDisabledAttrForTabList_change(this.tabList);
          }
        }, 0);
      });
    },
    // 库存查询
    queryProduct() {
      //获取全部表单数据
      let materialIds = [];
      this.tabList.map((item, index) => {
            const formData =
              this.$refs[`addForm_lower_material_${index}`][0].returnFormData();
        materialIds.push(formData.materialId);
              });
      if (materialIds.length == 0) {
        return false;
      }
      const params = { dataId: materialIds.join(",") };
      this.$layer.iframe({
        content: {
          content: ProductQuery,
          parent: this,
          data: params,
        },
        area: defaultWindowSize(),
        title: "库存查询",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
        resize: true,
      });
    },
    reception([val]) {
      // 对选中物料的数据进行处理
      const valCopy = JSON.parse(JSON.stringify(val));
      val.id = "";
      val.materialName = valCopy.name;
      val.materialId = valCopy.id ? valCopy.id : val.materialId;
      val.materialCode = valCopy.code || "";
      val.specificationModel = valCopy.specificationModel || "";
      val.customerMaterialCode = valCopy.customerMaterialCode || "";
      val.unit = valCopy.unit || "";
      val.price = valCopy.unitPrice;
      this.form[Number(this.activeName)].otherCostDtoList.content.forEach(
        (item) => {
          item.materialName = valCopy.name;
        }
      );

      const valid = this.$refs[`addForm_lower_material_${this.activeName}`];
      if (valid.length > 0) {
        const currentIndexFormData =
          this.$refs[
            "addForm_lower_material_" + this.activeName
          ][0].returnFormData();
        val.id = currentIndexFormData.id;
        const params = Object.assign({}, currentIndexFormData, val);
        // 成品填写完内容后再更改成品名称，下方信息清空
        // const params = Object.assign({}, val)
        this.$refs[`addForm_lower_material_${this.activeName}`][0].copyFromData(
          params
        );
      }
      this.formatLowerForm(this.tabList[this.activeName], val.materialName);
      // this.formatTabName(val.materialName);
      this.calcMaterialSum();
    },
  },
};
</script>
<style lang="scss" scoped>
.margintop {
  margin-top: 6px;
}

.tops {
  margin-top: 6px;
}

.buttons-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #e2e0e1;
  border-radius: 3px;
  margin-bottom: 10px;
}

.buttons {
  display: flex;
  justify-content: flex-start;
}

.ordercode {
  margin-right: 10px;
  font-size: 14px;
  font-weight: 700;
  // width: 280px;
}

.material {
  position: absolute;
  right: 0;
  z-index: 10;
}

.footer {
  display: flex;
  justify-content: space-around;
  font-size: 12px;
  // position: absolute;
  // bottom: 0;
  // left: 0;
  border-top: 1px solid #ccc;
  width: 100%;
  padding: 10px;
  // z-index: -1;
}

::v-deep .el-tabs__header {
  width: calc(100% - 500px);
}

// 弹窗类工单处理

::v-deep .el-button {
  color: #909399;
  background: #f4f4f5;
}

::v-deep .el-button:hover {
  color: #fff;
  background: #909399;
  border-color: #606266;
}

::v-deep .el-tabs__item.is-active {
  color: #fff;
  background-color: #909399;
}

::v-deep .el-tabs__item {
  border-radius: 5px;
  color: #909399;
  background: #f4f4f5;
  border-color: #d3d4d6;
  margin-right: 5px;
  padding-left: 20px !important;
  padding-right: 20px !important;
  line-height: 30px;
  height: 30px;
}

::v-deep .el-tabs__item:hover {
  color: #fff;
  background-color: #909399;
}

::v-deep .el-tabs__nav-scroll {
  margin-top: 5px;
}

::v-deep .el-tabs__nav-wrap {
  width: 100% !important;
}

::v-deep .el-tabs__active-bar {
  background-color: transparent;
}

::v-deep .el-button--primary {
  border-color: transparent;
}

::v-deep .el-tabs {
  margin-bottom: 0px;
}
</style>
