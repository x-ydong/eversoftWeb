<template>
  <!-- 外协单详情 -->
  <div class="detail" v-loading="receiptLoading">
    <!-- 单据打印  -->
    <div class="buttons">
      <template>
        <el-button
          v-permission="['admin', 'out:add']"
          type="info"
          size="mini"
          v-if="mainform.state === 'EDIT'"
          plain
          @click="openDialog"
        >
          {{ `导入单据(${taskCount})` }}
        </el-button>
        <el-button
          type="info"
          size="mini"
          plain
          v-if="mainform.state === 'EDIT'"
          @click="showMaterialMultipel"
        >
          导入物料
        </el-button>
        <el-button
          v-permission="['admin', 'out:add']"
          v-if="mainform.state == 'SAVED'"
          type="info"
          size="mini"
          plain
          @click="outEdit"
        >
          编辑
        </el-button>
        <el-button
          v-permission="['admin', 'out:add']"
          v-if="mainform.state == 'EDIT'"
          type="info"
          size="mini"
          plain
          :loading="saveLoading"
          @click="outSave"
        >
          保存
        </el-button>
        <el-button
          v-permission="['admin', 'out:review']"
          v-if="mainform.state == 'SAVED'"
          type="info"
          size="mini"
          :loading="reviewLoading"
          plain
          @click="review"
        >
          审核
        </el-button>
        <el-button
          v-permission="['admin', 'out:unreview']"
          v-if="mainform.state === 'REVIEWED'"
          type="info"
          size="mini"
          plain
          @click="outUnReview"
        >
          反审核
        </el-button>
        <el-button
          type="info"
          size="mini"
          plain
          v-if="mainform.state == 'REVIEWED' || mainform.state == 'APPROVED'"
          @click="sendErp"
        >
          发送erp
        </el-button>
        <el-button
          v-show="showExamine"
          v-permission="['admin', 'out:unreview']"
          v-if="mainform.state === 'REVIEWED'"
          type="info"
          size="mini"
          plain
          @click="outExamine"
        >
          审批
        </el-button>
        <el-button type="info" size="mini" plain @click="outClose">
          关闭
        </el-button>
      </template>
      <template-print
        v-if="
          mainform.state == 'REVIEWED' ||
          mainform.state == 'APPROVED' ||
          mainform.state == 'SAVED' ||
          mainform.state == 'FINISHED'
        "
        :module-name="'OUT'"
        :print-template="printTemplate"
        style="margin-bottom: 3px"
      />
    </div>
    <!-- <div style="display: flex; align-items: center; padding-left: 10px">
      <div class="bts-box" style="margin: 6px 0">
      </div>
    </div> -->
    <!-- 主单信息 -->
    <div class="main">
      <el-form
        ref="mainform"
        class="mainform"
        inline
        :model="mainform"
        size="small"
        label-width="105px"
        :rules="mainRules"
        style="padding-bottom: 5px"
      >
        <el-row>
          <el-col :span="4">
            <el-form-item prop="companyName" label="外协单位:">
              <el-input
                v-model="mainform.companyName"
                placeholder="外协单位"
                readonly
                :disabled="mainform.state !== 'EDIT'"
                suffix-icon="el-icon-arrow-right"
                @click.native="handle('company')"
              />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item prop="companyLinkMan" label="联系人:">
              <el-input
                v-model.trim="mainform.companyLinkMan"
                clearable
                readonly
              />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item prop="tel" label="电话:">
              <el-input v-model.trim="mainform.tel" clearable readonly />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item prop="address" label="地址:">
              <el-input v-model.trim="mainform.address" clearable readonly />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="外协编号:">
              <el-input v-model="mainform.code" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item prop="deliveryId" label="交货方式:">
              <el-select
                v-model="mainform.deliveryId"
                :disabled="mainform.state !== 'EDIT'"
                placeholder="交货方式"
                style="width: 100%"
              >
                <el-option
                  v-for="item in options.delivery"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="4">
            <el-form-item prop="amount" label="总金额:">
              <el-input v-model.trim="mainform.amount" readonly clearable />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item prop="billTime" label="开单日期:" class="creat-time">
              <el-date-picker
                v-model="mainform.billTime"
                :disabled="mainform.state !== 'EDIT'"
                :clearable="false"
                type="datetime"
                placeholder="开单日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item prop="mainPrice" label="总单价:">
              <el-input v-model="mainform.mainPrice" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item prop="attritionRate" label="损耗率:">
              <el-input
                v-model="mainform.attritionRate"
                :disabled="mainform.state !== 'EDIT'"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item prop="mainRemark" label="总备注:">
              <el-input
                type="textarea"
                v-model="mainform.mainRemark"
                :disabled="mainform.state !== 'EDIT'"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <!-- 子单信息 -->
      <div class="minor">
        <!-- 标签栏 -->
        <div class="items">
          <div ref="button-box" class="button-box">
            <div
              v-for="(item, index) in mainform.detailDtos"
              :key="index"
              class="block"
            >
              <el-button
                :ref="index"
                :class="{ active: index === taskIdx }"
                type="info"
                size="mini"
                plain
                @click="taskChange(item, index)"
              >
                {{
                  item.workCode
                    ? item.workCode
                    : item.processName
                    ? item.processName
                    : "请选择工单工艺"
                }}
              </el-button>
            </div>
          </div>
          <div class="right_buttons">
            <div class="btns">
              <el-button
                v-for="(item, index) in lowerBtns"
                :disabled="mainform.state !== 'EDIT'"
                :key="index"
                style="margin: 5px"
                size="mini"
                @click="handleBtnClick(item.type)"
                :loading="item.loadingState"
              >
                {{ item.text }}
              </el-button>
            </div>
          </div>
        </div>
        <el-form
          v-for="(item, index) in mainform.detailDtos"
          v-show="index === taskIdx"
          :key="index"
          :ref="`form${index}`"
          class="minorform"
          inline
          :model="item"
          :rules="minorRules"
          size="small"
          label-width="105px"
        >
          <el-row>
            <el-col :span="4">
              <el-form-item label="工单号:" prop="workCode">
                <el-input
                  v-model="item.workCode"
                  readonly
                  :disabled="mainform.state !== 'EDIT'"
                  @click.native="handle('workCode')"
                >
                  <i slot="suffix" class="el-input__icon el-icon-arrow-right" />
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="产品名称:" prop="prodName">
                <el-input v-model="item.prodName" readonly />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="档案编号:">
                <el-input v-model="item.archiveCode" readonly />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="刀模编号:">
                <el-input v-model="item.dieCode" readonly />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="烫金版编号:">
                <el-input v-model="item.golds" readonly />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="部件名称:">
                <el-input v-model="item.partName" readonly />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="4">
              <el-form-item label="部件编号:">
                <el-input v-model="item.workPartCode" readonly />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="成品尺寸:">
                <el-input v-model="item.prodSize" readonly />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="小料尺寸:">
                <el-input v-model="item.materialSpec" readonly />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="小料开数:">
                <el-input v-model="item.openSize" readonly />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="纸张名称:">
                <el-input v-model="item.paperWeightName" readonly />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="印色:">
                <el-input v-model="item.color" readonly />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="4">
              <el-form-item label="物料采购数:">
                <el-input v-model="item.materialPurchaseNumber" readonly />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="工艺名称:">
                <el-input v-model="item.processName" readonly />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="交货时间:">
                <el-input v-model="item.reqTime" readonly />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="联拼数:">
                <el-input v-model="item.comboNumber" readonly />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item prop="number" label="数量:">
                <el-input
                  v-model="item.number"
                  :disabled="mainform.state !== 'EDIT'"
                  clearable
                  @blur="handleMinorAmount('price')"
                />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item prop="lossNumber" label="耗损：">
                <el-input v-model="item.lossNumber" clearable />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="4">
              <el-form-item prop="price" label="单价:">
                <el-input
                  v-model="item.price"
                  clearable
                  :disabled="mainform.state !== 'EDIT'"
                  @blur="handleMinorAmount('price')"
                />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item prop="otherPrice" label="其他金额:">
                <el-input
                  v-model="item.otherPrice"
                  clearable
                  :disabled="mainform.state !== 'EDIT'"
                  @blur="handleMinorAmount('price')"
                />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item prop="amount" label="金额:">
                <el-input v-model="item.amount" clearable readonly />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item class="gmt" prop="gmtReqFinish" label="完工日期:">
                <el-date-picker
                  v-model="item.gmtReqFinish"
                  type="datetime"
                  placeholder="完工日期"
                  :disabled="mainform.state !== 'EDIT'"
                  :clearable="false"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="外协物料:" prop="wareMaterialName">
                <el-input
                  v-model="item.wareMaterialName"
                  clearable
                  :disabled="mainform.state !== 'EDIT'"
                  @click.native="openMaterialDialog"
                />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="外协物料名称:">
                <div>
                  <el-tooltip
                    class="item materialNameItem"
                    effect="dark"
                    :content="item.wareMaterialName"
                    :disabled="!item.wareMaterialName"
                    placement="top"
                  >
                    <el-input
                      v-model="item.wareMaterialName"
                      style=""
                      readonly
                    />
                  </el-tooltip>
                  <el-tooltip
                    v-if="!item.wareMaterialId"
                    class="item"
                    effect="dark"
                    content="是否自动取名"
                    placement="right-end"
                  >
                    <el-checkbox
                      v-model="item.isCheckWare"
                      :disabled="mainform.state !== 'EDIT'"
                      @change="autoName"
                    />
                  </el-tooltip>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="4">
              <el-form-item label="出库数量:">
                <el-input
                  v-model="item.outStorageNumber"
                  :disabled="mainform.state !== 'EDIT'"
                  clearable
                />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="托盘数量:">
                <el-input
                  v-model="item.trayNumber"
                  :disabled="mainform.state !== 'EDIT'"
                  clearable
                />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="平方价:">
                <el-input
                  v-model="item.squarePrice"
                  clearable
                  :disabled="mainform.state !== 'EDIT'"
                  @blur="handleMinorAmount('squarePrice')"
                />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="正版号编号:">
                <el-input readonly v-model="item.frontArchiveCodes" />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="背版号编号:">
                <el-input readonly v-model="item.backArchiveCodes" />
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label="质检:" style="margin-right: 0">
                <el-checkbox
                  v-model="item.qc"
                  :disabled="mainform.state !== 'EDIT'"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="12">
              <el-form-item prop="mainRemark" label="工艺备注:">
                <el-input
                  type="textarea"
                  v-model="item.workPartRemark"
                  :disabled="mainform.state !== 'EDIT'"
                  clearable
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item prop="workRemark" label="工单备注:">
                <el-input
                  type="textarea"
                  v-model="item.workRemark"
                  :disabled="mainform.state !== 'EDIT'"
                  clearable
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="24">
              <el-form-item prop="remark" label="备注:">
                <el-input
                  type="textarea"
                  @dblclick.native="dblRemark = true"
                  :disabled="mainform.state !== 'EDIT'"
                  v-model="item.remark"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <!-- 物料 -->
      <div class="material">
        <div class="material-title">
          <div class="txt">外协发料</div>
        </div>
        <el-table
          v-for="(item, index) in mainform.detailDtos"
          v-show="index === taskIdx"
          :key="index"
          :header-cell-style="{
            backgroundColor: '#ececec',
            color: 'black',
            borderRight: '1px solid #ccc',
          }"
          :header-row-style="{ backgroundColor: '#ececec' }"
          stripe
          style="width: 100%"
          height="250"
          :data="item.materialDtos"
        >
          <el-table-column label="序号" align="right" type="index" width="50" />
          <el-table-column prop="code" label="编号" width="180" />
          <el-table-column prop="name" label="物料名称" width="180" />
          <el-table-column prop="size" label="规格" align="right" />
          <el-table-column prop="number" label="数量" align="right">
            <template slot-scope="scope">
              <el-input
                v-model="scope.row.number"
                :disabled="mainform.state !== 'EDIT'"
                @blur="tableInput"
                oninput='value = (value.match(/^[0-9]+(\.[0-9]{0,2})?/g) ?? [""])[0]'
              />
            </template>
          </el-table-column>
          <el-table-column prop="purNumber" label="采购数量" align="right">
            <template slot-scope="scope">
              <el-input
                v-model="scope.row.purNumber"
                :disabled="mainform.state !== 'EDIT'"
                oninput='value = (value.match(/^[0-9]+(\.[0-9]{0,2})?/g) ?? [""])[0]'
              />
            </template>
          </el-table-column>
          <el-table-column prop="unit" label="单位" />
          <el-table-column prop="remark" label="备注">
            <template slot-scope="scope">
              <el-input
                v-model="scope.row.remark"
                :disabled="mainform.state !== 'EDIT'"
                clearable
                type="textarea"
                resize="none"
                size="mini"
              />
            </template>
          </el-table-column>
          <el-table-column
            v-permission="['admin']"
            label="操作"
            width="100px"
            align="center"
            fixed="right"
            v-if="mainform.state == 'EDIT'"
          >
            <template slot-scope="scope">
              <el-button
                type="info"
                size="mini"
                plain
                @click="delMaterial(scope)"
              >
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    <!-- 多选物料 -->
    <el-dialog
      class="material-dialog multiple-material"
      title="选择物料"
      v-if="showMultiple"
      :modal-append-to-body="false"
      :visible.sync="showMultiple"
      width="60%"
      top="8vh"
      lock-scroll
    >
      <!-- :father-material="materialDtos"  -->
      <material
        @reception="reception"
        :father-material="[]"
        :multiple="multiple"
      />
    </el-dialog>
    <!-- 外协单位 -->
    <el-dialog
      class="outcompany-dialog"
      title="外协单位"
      append-to-body
      :visible.sync="showCompany"
      width="60%"
      lock-scroll
    >
      <outCompany @change="companyChange" />
    </el-dialog>
    <!-- 工单工艺选择 -->
    <el-dialog
      class="process-dialog"
      title="工单工艺选择"
      append-to-body
      :visible.sync="showProcessSelector"
      width="60%"
      lock-scroll
    >
      <processSelector3 @processChange="processChange" />
    </el-dialog>
    <!-- 备注双击选择 -->
    <el-dialog
      class="process-dialog"
      title="外协工单选择"
      append-to-body
      :visible.sync="dblRemark"
      width="60%"
      lock-scroll
    >
      <processSelector4 @dblprocessChanges="dblprocessChanges" />
    </el-dialog>
    <!-- 任务列表 -->
    <el-dialog
      class="task-dialog"
      :modal="true"
      append-to-body
      :visible.sync="showTask"
      width="70%"
    >
      <task v-if="showTask" ref="taskList" @taskToDetail="taskToDetail" />
    </el-dialog>
  </div>
</template>

<script>
import TemplatePrint from "../TemplatePrint";
import { numberToUpper } from "@/utils/configuration.js";
import material from "@/components/material";
import outCompany from "@/components/OutCompany";
import processSelector3 from "@/components/processSelector3";
import processSelector4 from "@/components/processSelector4";
import task from "../taskList";
import {
  getDeliverTypes,
  outSave,
  outReview,
  outCheckPrice,
  outUnReview,
  outFinish,
  workProcessToDetail,
  outExamine,
} from "@/api/out/out/task.js";
import { getTaskCount, getOutDetail } from "@/api/out/out/index.js";
import { getErpSettingData } from "@/api/system/sys";
import { isJD } from "@/api/order";
import { getMaterialPlanNumber } from "@/api/base/material";
import { parseTime } from "@/utils/index.js";
import { buttJoinGet, buttJoinPost, getApis } from "@/api/buttJoin";
import bus from "@/utils/bus";
import { excuteResult } from "@/utils/common-function";
import crudWork from "@/api/production/work";

const defaultForm = {
  code: "",
  companyLinkMan: "",
  tel: "",
  address: "",
  companyName: "",
  deliveryId: "",
  amount: "",
  billTime: Date.now(),
  detailDtos: [],
  companyId: "",
  id: "",
  state: "EDIT",
  mainPrice: "",
  mainRemark: "",
};

export default {
  name: "Detail",
  components: {
    material,
    outCompany,
    processSelector3,
    processSelector4,
    TemplatePrint,
    task,
  },
  data() {
    const validRate = (rule, val, callback) => {
      const reg = /(^0(\.[0-9]{1,2})?$)|(^[1-9]\d*(\.[0-9]{1,2})?$)/;
      if (val === "" || val === null || val === undefined) {
        callback();
      } else if (!reg.test(Number(val))) {
        callback(new Error("格式不对"));
      } else {
        this.mainform.attritionRate = Number(val);
        callback();
      }
    };
    return {
      id: null,
      receiptLoading: false,
      isJDFlag: true,
      // 是否显示审批按钮
      showExamine: false,
      printTemplate: {
        // 打印数据
        main: [],
        details: [],
        material: [],
      },
      // 主单信息
      mainform: {
        code: "",
        companyLinkMan: "",
        tel: "",
        address: "",
        companyName: "",
        deliveryId: "",
        amount: "",
        billTime: Date.now(),
        detailDtos: [],
        mainRemark: "",
        state: "EDIT",
        attritionRate: null,
        mainPrice: null,
      },
      mainRules: {
        companyName: [
          {
            required: true,
            message: "外协单位不能为空",
            trigger: "change",
          },
        ],
        deliveryDesc: [
          {
            required: true,
            message: "交货方式不能为空",
            trigger: "change",
          },
        ],
        billTime: [
          {
            required: true,
            message: "开单日期不能为空",
            trigger: "change",
          },
        ],
        attritionRate: [
          {
            validator: validRate,
            trigger: "blur",
          },
        ],
      },

      // 子单校验规则
      minorRules: {
        workCode: [
          { required: true, message: "工单不能为空", trigger: "change" },
        ],
        gmtReqFinish: [
          { required: true, message: "完工日期不能为空", trigger: "change" },
        ],
      },
      // 子单下标
      taskIdx: 0,
      // 所有下拉选项
      options: {
        // 交货方式
        delivery: [],
      },
      showMultiple: false,
      // 当前任务的物料
      materialDtos: [],
      showCompany: false,
      showProcessSelector: false,
      dblRemark: false,
      showTask: false,
      taskCount: "",
      numberDecimal: localStorage.getItem("numberDecimal"),
      priceDecimal: localStorage.getItem("priceDecimal"),
      amountDecimal: localStorage.getItem("amountDecimal"),
      multiple: true,
      saveLoading: false,
      reviewLoading: false,
      buttJointArr: [],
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
          type: "delete",
          text: "删除",
          loadingState: false,
        },
      ],
    };
  },
  created() {
    if(this.$route.query.id){
      this.id = this.$route.query.id
    }else{
      setTimeout(()=>{
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: '外协单编辑' })
        );
      },0)
    }
    this.getDetails();
    this.getApis();
  },
  mounted() {
    this.getDeliverTypes();
    this.getTaskCount();
    this.getErpSettingData();
    isJD().then((res) => {
      if (res.data.content) {
        this.isJDFlag = false;
      } else {
        this.isJDFlag = true;
      }
    });
  },
  methods: {
    // 打开dialog
    openDialog() {
      this.showTask = !this.showTask;
    },
    /**
     *子单-按钮click事件
     */
    handleBtnClick(val) {
      switch (val) {
        case "new":
          this.handle("plus");
          break;
        case "delete":
          this.btnDel();
          break;
      }
    },
    getDetails() {
      //有id代表编辑查看
      if (this.id) {
        this.receiptLoading = true;
        getOutDetail(this.id)
          .then((res) => {
            if (res.success) {
              this.mainform = res.data.content;
              this.receiptLoading = false;
            } else {
              this.receiptLoading = false;
            }
          })
          .catch(() => {
            this.receiptLoading = false;
          });
      } else {
        //新增
        this.plusTask();
      }
    },
    /**
     * 获取ERP设置数据
     */
    getErpSettingData() {
      getErpSettingData()
        .then((res) => {
          if (res.success) {
            res.data.content.forEach((item) => {
              if (item.sysKey === "外协审批" && item.sysValue === "true") {
                this.showExamine = true;
                // console.log(this.showExamine)
                // console.log("showExamine", this.showExamine);
              }
            });
          }
        })
        .catch((error) => {});
    },

    async outExamine() {
      const res = await outExamine(this.mainform.id);
      if (res.success) {
        this.mainform.state = res.data.content;
        this.$message({
          message: "审批成功",
          type: "success",
        });
      }
    },
    outClose() {
      if (this.mainform.state == "EDIT") {
        this.$confirm("单据编辑中,确认关闭？").then((_) => {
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
        });
      } else {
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
      }
    },
    // 获取所有交货方式
    async getDeliverTypes() {
      const res = await getDeliverTypes();
      if (res.success) {
        this.options.delivery = res.data.content;
      }
    },
    // 外协单位改变
    companyChange(val) {
      const { address, linkman, name, mainPrice, tel, id } = val;
      this.mainform.address = address;
      this.mainform.companyLinkMan = linkman;
      this.mainform.companyId = id;
      this.mainform.companyName = name;
      this.mainform.tel = tel;
      this.mainform.mainPrice = mainPrice;
      this.showCompany = false;
    },
    // 点击标签栏
    // taskChange(task, idx) {
    //   this.taskIdx = idx;
    //   this.workPrint(this.mainform.detailDtos[idx].workId);
    // },
    // 点击标签栏
    async taskChange(task, idx) {
      this.taskIdx = idx;
      this.routing = false;
      this.workPrint(
        this.mainform.detailDtos[idx].workId,
        this.mainform.detailDtos[idx]
      );
    },
    async workPrint(workId, detail) {
      if (!workId) return;
      const res = await crudWork.queryById(workId);
      let materials = res.data.content.materials;
      let parts = res.data.content.parts;
      let arr = [];
      // 外协物料
      detail.materialDtos.forEach((outMaterial) => {
        // 工单物料
        materials.forEach((materials) => {
          if (outMaterial.name == materials.materialName) {
            const activePart = parts.filter(
              (p) => p.name === materials.partName
            );
            if (activePart.length) {
              arr.push({
                material: outMaterial.name || "",
                partOpen: activePart[0].partOpen || 0,
                znumber: activePart[0].znumber || 0,
                printLoss: activePart[0].printDtos[0].printLoss || 0, // 印损
                postprintLoss: activePart[0].printDtos[0].postprintLoss || 0, // 装损
                backCLength: activePart[0].printDtos[0].backC.length || 0,
                backScLength: activePart[0].printDtos[0].backSc.length || 0,
                frontCLength: activePart[0].printDtos[0].frontC.length || 0,
                frontScLength: activePart[0].printDtos[0].frontSc.length || 0,
              });
            }
          }
        });
      });
      if (!arr.length) {
        arr.push({
          material: "",
          partOpen: "",
          znumber: 0,
          printLoss: 0, // 印损
          postprintLoss: 0, // 装损
          backCLength: 0,
          backScLength: 0,
          frontCLength: 0,
          frontScLength: 0,
        });
        return;
      }
      this.printTemplate.material = arr;
      console.log(materials, parts, detail.materialDtos, "dddddddddd");
    },
    openMaterialDialog() {
      this.showMultiple = true;
      this.multiple = false;
    },
    // 点击❌删除btn
    btnDel() {
      if (this.mainform.detailDtos.length === 1) {
        this.$message.error("只剩最后一条任务了！");
        return;
      }
      this.mainform.detailDtos.splice(this.taskIdx, 1);
      if (this.taskIdx === 0) {
        this.taskIdx = 0;
      } else {
        this.taskIdx = this.taskIdx - 1;
      }
    },
    // 新增部件
    plusTask() {
      this.mainform.detailDtos.push({
        workCode: "",
        prodName: "",
        materialSpec: "",
        partName: "",
        processName: "",
        reqTime: "",
        number: "",
        price: "",
        amount: "",
        gmtReqFinish: "",
        wareMaterialName: "",
        wareMaterialId: "",
        qc: false,
        remark: "",
        prodSize: "",
        openSize: "",
        comboNumber: "",
        otherPrice: "",
        isCheckWare: false,
        workPartRemark: "",
        workRemark: "",
      });
    },
    // 接收选中的物料
    reception(val) {
      if (!val) return (this.showMultiple = false);
      if (val.length && val.length > 0) {
        const arr2 = [];
        val.forEach(async (item) => {
          const res = await getMaterialPlanNumber(
            this.mainform.detailDtos[this.taskIdx].workId,
            item.materialId
          );
          arr2.push({
            code: item.code,
            materialId: item.materialId,
            name: item.name,
            number: res.data.content || 0,
            remark: item.remark || "",
            unit: item.unit,
            size: item.size,
            weight: item.weight,
            purNumber: 0,
          });
        });
        this.mainform.detailDtos[this.taskIdx].materialDtos = arr2;
        this.showMultiple = false;
      } else {
        this.mainform.detailDtos[this.taskIdx].wareMaterialId = val.materialId;
        this.mainform.detailDtos[this.taskIdx].wareMaterialName = val.name;
        this.showMultiple = false;
      }
    },
    // 删除物料
    delMaterial({ $index }) {
      // eslint-disable-next-line no-empty
      this.mainform.detailDtos[this.taskIdx].materialDtos.splice($index, 1);
    },
    outEdit() {
      this.mainform.state = "EDIT";
      this.$store.dispatch(
        "tagsView/updateVisitedView",
        Object.assign({}, this.$route, { title: '外协单编辑' })
      );
    },
    // 保存外协单
    outSave() {
      // 总金额等于任务金额总和
      let totalAmount = 0;
      this.mainform.detailDtos.forEach(
        (item) => (totalAmount += Number(item.amount))
      );
      if (this.mainform.amount < totalAmount) {
        this.mainform.amount = totalAmount;
      }

      this.$refs["mainform"].validate(async (valid) => {
        if (valid) {
          // 格式化开单日期
          this.mainform.billTime = parseTime(this.mainform.billTime);
          try {
            this.mainform.detailDtos.forEach((item, index) => {
              item.number = Number(item.number);
              // 格式化完工日期
              if (item.gmtReqFinish) {
                item.gmtReqFinish = parseTime(item.gmtReqFinish);
              }
              // 校验任务
              this.$refs[`form${index}`][0].validate((valid) => {
                if (!valid) {
                  // 突出显示校验失败的
                  this.findWrong(item);
                  throw new Error("报错了");
                }
              });
            });

            // 校验物料
            this.mainform.detailDtos.forEach((item, index) => {
              if (item.isCheckWare === null) item.isCheckWare = false;
              if (item.materialDtos && item.materialDtos.length > 0) {
                try {
                  item.materialDtos.forEach((it) => {
                    this.validateTask1(it.number);
                  });
                } catch (err) {
                  this.findWrong(item);
                  this.$message.error("物料数量格式不对！请重新输入");
                  throw new Error("报错了");
                }
              }
            });
            this.receiptLoading = true;
            // 校验全部通过
            outSave(this.mainform)
              .then((res) => {
                if (res.success) {
                  this.receiptLoading = false;
                  this.$message.success("保存成功！");
                  this.saveBut = true;
                  this.$store.dispatch(
                    "tagsView/updateVisitedView",
                    Object.assign({}, this.$route, { title: '外协单查看' })
                  );
                  this.mainform = res.data.content;
                  this.taskIdx = 0;
                  this.getTaskCount();
                  this.printParams();
                } else {
                  this.receiptLoading = false;
                }
              })
              .catch(() => {
                this.receiptLoading = false;
              });
          } catch (err) {}
        } else {
          return;
        }
      });
    },
    // 审核外协单
    async review() {
      if (this.mainform.companyName) {
        const response = await outCheckPrice(this.mainform);
        if (response.code == 20000) {
          this.reviewSuccess();
        } else if (response.code == 20001) {
          this.reviewFalse(response);
        } else {
        }
        // 调用对接接口
        if (this.buttJointArr.length > 0) {
          const params = { id: this.mainform.id };
          this.buttJointArr.forEach((item) => {
            if (item.triggerNode == "REVIEW") {
              buttJoinGet(item, params).then((r) => {
                console.log(r);
              });
            }
          });
        }
      } else {
        this.$message({
          message: "外协单位不能为空",
          type: "warning",
        });
        return false;
      }
    },
    // 200001--审核
    reviewFalse(response) {
      this.$confirm(response.message, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.reviewSuccess();
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "审核失败！",
          });
        });
    },
    // 20000-审核
    reviewSuccess() {
      this.receiptLoading = true;
      outReview(this.mainform.id)
        .then((res) => {
          if (res.success) {
            this.$message.success("审核成功！");
            this.receiptLoading = false;
            this.mainform.state = res.data.content;
            this.printParams();
          } else {
            this.receiptLoading = false;
          }
        })
        .catch(() => {
          this.receiptLoading = false;
        });
    },
    // 反审核外协单
    outUnReview() {
      this.receiptLoading = true;
      outUnReview(this.mainform.id)
        .then((res) => {
          if (res.success) {
            this.receiptLoading = false;
            this.$message.success("反审核成功！");
            this.mainform.state = res.data.content;
          } else {
            this.receiptLoading = false;
          }
        })
        .catch(() => {
          this.receiptLoading = false;
        });
    },
    // 发送到erp
    sendErp() {
      // 调用对接接口
      if (this.buttJointArr.length > 0) {
        const params = { id: this.mainform.id };
        this.buttJointArr.forEach((item) => {
          if (item.triggerNode == "START") {
            buttJoinGet(item, params).then((r) => {
              console.log(r);
            });
          }
        });
      }
    },
    // 处理任务金额 数量 单价
    handleMinorAmount(val) {
      let { price, number, amount, otherPrice, materialSpec, squarePrice } =
        this.mainform.detailDtos[this.taskIdx];
      if (
        price == null ||
        price === "" ||
        price === undefined ||
        Number(price) === 0
      ) {
        price = 0;
        amount = 0;
        otherPrice = 0;
        this.mainform.detailDtos[this.taskIdx].amount = 0;
      }
      if (materialSpec && val == "squarePrice") {
        const splitSize = materialSpec.split("*");
        let size = 0;
        if (splitSize.length) {
          size = Number(splitSize[0]) * Number(splitSize[1]);
        }
        const price = excuteResult(
          ((size / 1000000) * Number(squarePrice)).toFixed(this.priceDecimal)
        ); // 单价
        this.mainform.detailDtos[this.taskIdx].price = price;
        this.mainform.detailDtos[this.taskIdx].amount = (
          price * Number(number)
        ).toFixed(this.amountDecimal); // 金额
      }
      if (Number(price) > 0 && Number(number) > 0 && val === "price") {
        this.mainform.detailDtos[this.taskIdx].amount = (
          price * number
        ).toFixed(this.amountDecimal);
      }
      if (Number(amount) > 0 && Number(number) > 0 && val === "amount") {
        this.mainform.detailDtos[this.taskIdx].price = (
          (amount - Number(otherPrice)) /
          number
        ).toFixed(this.priceDecimal);
      }
      this.handleTotalPrice();
      // 处理总金额
      let totalAmount = 0;
      this.mainform.detailDtos.forEach((item) => {
        totalAmount += Number(item.amount) + Number(item.otherPrice);
      });
      this.mainform.amount = totalAmount;
    },
    // 校验
    validateTask1(value, msg = "数量") {
      const reg = /(^0\.\d{1,2}$)|(^[1-9]([0-9]+)?(\.\d{1,2})?$)/;
      if (!reg.test(value)) {
        throw new Error(`${msg}格式不对`);
      } else {
        return true;
      }
    },
    // 找到校验不通过的任务显示出来
    findWrong(data) {
      this.taskIdx = this.mainform.detailDtos.findIndex(
        (item) => item === data
      );
      // 把子盒子挪到可视区
      // 获取2个关键元素
      // 父盒子
      const container = this.$refs["button-box"];
      // 子盒子
      const btn = this.$refs[this.taskIdx][0].$el;
      // 在可视区的位置：父盒子的一半
      const containerHalf = Math.floor(container.offsetWidth / 2);
      // 滚动条移动的距离
      const target =
        Math.floor(this.taskIdx * btn.offsetWidth) +
        Math.floor(btn.offsetWidth / 2) -
        containerHalf;
      // 滚动条移动的最大距离
      const scrollMax = container.scrollWidth - container.offsetWidth;
      if (target <= 0) {
        container.scrollLeft = 0;
        return;
      }
      if (target >= scrollMax) {
        container.scrollLeft = scrollMax;
        return;
      }
      this.moveScroll(container, target, 10, 16);
    },
    // 滚动条移动
    moveScroll(container, target, val, interval) {
      let id = "";
      clearInterval(id);
      id = setInterval(() => {
        if (Math.floor(container.scrollLeft) === target) {
          clearInterval(id);
        } else {
          if (Math.abs(container.scrollLeft - target) < val) {
            val = 1;
          }
          if (target > container.scrollLeft) {
            container.scrollLeft += val;
          }
          if (target < container.scrollLeft) {
            container.scrollLeft -= val;
          }
        }
      }, interval);
    },
    // 接收备注
    async dblprocessChanges(val) {
      this.dblRemark = false;
      this.mainform.detailDtos[0].remark = val.remark;
    },
    // 接收工单工艺转任务
    async processChange(val) {
      this.showProcessSelector = false;
      const res = await workProcessToDetail(val);
      if (res.success) {
        const {
          materialSpec,
          backArchiveCodes,
          frontArchiveCodes,
          number,
          partId,
          partName,
          processId,
          processName,
          prodName,
          reqTime,
          workCode,
          workGroup,
          workId,
          workProcessId,
          prodSize,
          openSize,
          comboNumber,
          taskNumber,
          otherPrice,
          workRemark,
          workPartRemark,
        } = res.data.content;
        const obj = {
          materialSpec,
          backArchiveCodes,
          frontArchiveCodes,
          number,
          partId,
          partName,
          processId,
          processName,
          prodName,
          reqTime,
          workCode,
          workGroup,
          workId,
          workProcessId,
          prodSize,
          openSize,
          comboNumber,
          taskNumber,
          otherPrice,
          workRemark,
          workPartRemark,
        };
        const arr = ["模切版生产", "烫金版生产", "压纹版生产", "起鼓版生产"];
        if (arr.includes(obj.processName)) {
          obj.number = 1;
        }
        Object.assign(this.mainform.detailDtos[this.taskIdx], obj);
        this.handleMinorAmount("price");
      }
    },
    // 失焦校验表格中的表单
    tableInput(val) {
      try {
        this.validateTask1(val.target.value);
      } catch (err) {
        this.$message.error("物料数量格式不对！请重新输入");
      }
    },
    // 点击显示物料弹窗
    showMaterialMultipel() {
      this.multiple = true;
      if (this.mainform.detailDtos[this.taskIdx].materialDtos) {
        // 交替延时赋值 触发子组件的watch
        // this.materialDtos = []
        // setTimeout(() => {
        this.materialDtos = this.mainform.detailDtos[this.taskIdx].materialDtos;
        // }, 50)
      } else {
        this.materialDtos = [];
      }

      this.showMultiple = true;
    },
    /**
     * 打印数据
     */
    printParams() {
      this.printTemplate.main = [];
      this.printTemplate.details = [];
      this.printTemplate.material = [];
      // ------------打印数据start

      const printDataObj = JSON.parse(JSON.stringify(this.mainform));

      for (const i in printDataObj.detailDtos) {
        if (
          printDataObj.detailDtos[i].materialDtos !== undefined &&
          printDataObj.detailDtos[i].materialDtos !== null
        ) {
          let dtos = "";
          printDataObj.detailDtos[i].materialDtos.forEach((item) => {
            if (dtos === "") {
              dtos = " 数量：" + item.number;
            } else {
              dtos = dtos + "/" + " 数量：" + item.number;
            }
          });
          printDataObj.detailDtos[i].materialDtos = dtos;
        }
      }

      this.printTemplate.details = JSON.parse(
        JSON.stringify(printDataObj.detailDtos)
      );
      // console.log("aaaaa",this.printTemplate.details)
      this.printTemplate.details.map((item) => {
        // item.manuscript=''
        if (item.materialSpec) {
          const arr = item.materialSpec.split("*");
          item.specL = arr[0] || 0;
          item.specW = arr[1] || 0;
        } else {
          item.specL = 0;
          item.specW = 0;
        }
      });
      delete printDataObj.detailDtos;
      // 插入人民币大写
      printDataObj.amountUppercase = numberToUpper(printDataObj.amount);
      printDataObj.factory = this.$store.getters.user.factory;
      // console.log(printDataObj);
      this.printTemplate.main.push(printDataObj);
      // console.log("aaaaa",this.printTemplate.details)
      // -----------------------------打印数据end
    },
    // 获取任务条数
    async getTaskCount() {
      const res = await getTaskCount();
      if (res.success) {
        this.taskCount = res.data.content;
      }
    },
    // 获取任务转详情
    taskToDetail(detail) {
      detail.forEach((res) => {
        if (!res.qc) {
          res.qc = false;
        }
        const arr = ["模切版生产", "烫金版生产", "压纹版生产", "起鼓版生产"];
        if (arr.includes(res.processName)) {
          res.number = 1;
        }
      });
      this.mainform.detailDtos = [...this.mainform.detailDtos, ...detail];
      this.showTask = false;

      // 导入数据的时候 如果有空的任务 就删除掉
      let count = true;
      while (count) {
        const idx = this.mainform.detailDtos.findIndex(
          (item) => !item.workCode
        );
        if (idx !== -1) {
          this.mainform.detailDtos.splice(idx, 1);
        } else {
          count = false;
        }
      }
    },
    // 计算总单价
    handleTotalPrice() {
      // 计算总单价
      let mainPrice = 0;
      this.mainform.detailDtos.forEach(
        (item) => (mainPrice += Number(item.price) || 0)
      );
      this.mainform.mainPrice = mainPrice;
    },
    // 自动取名
    autoName(val) {
      if (!val) {
        this.mainform.detailDtos[this.taskIdx].wareMaterialName = "";
      } else {
        if (this.mainform.detailDtos[this.taskIdx].processId === "整单外协") {
          this.mainform.detailDtos[this.taskIdx].wareMaterialName =
            this.mainform.detailDtos[this.taskIdx].prodName;
        } else {
          this.mainform.detailDtos[this.taskIdx].wareMaterialName =
            this.mainform.detailDtos[this.taskIdx].prodName +
            this.mainform.detailDtos[this.taskIdx].partName +
            this.mainform.detailDtos[this.taskIdx].processName;
        }
      }
    },
    handle(val) {
      // 禁用
      if (this.mainform.state !== "EDIT") {
        return true;
      } else {
        if (val === "company") {
          this.showCompany = !this.showCompany;
        } else if (val === "plus") {
          this.plusTask();
        } else if (val === "workCode") {
          this.showProcessSelector = true;
        }
      }
    },
    // 获取对接接口
    async getApis() {
      const res = await getApis("OUT");
      if (res.success) {
        this.buttJointArr = res.data.content;
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  // margin-bottom: 10px;
  // padding-bottom: 20px;
  background-color: #e2e0e1;
  border-radius: 3px;
  // margin-top: 5px;
  padding: 5px 5px 5px 12px;
  position: sticky;
  width: 100%;
  top: 0px;
  left: 0;
  z-index: 4;
}
.el-table {
  ::v-deep thead {
    th {
      height: 29px !important;
      padding: 0 !important;
      background-color: #999da5 !important;
      color: #fff !important;
    }

    th:first-child {
      border-top-left-radius: 5px;
      border-bottom: 5px;
    }
  }

  ::v-deep tbody {
    tr {
      height: 23px !important;

      td {
        padding: 0 !important;

        .el-input__inner {
          height: 23px !important;
        }

        .el-textarea__inner {
          padding: 0 !important;
          height: 23px !important;
          min-height: 23px !important;
        }

        .el-button {
          padding: 2px;
          border: none;
        }
      }
    }
  }
}

.task-dialog {
  ::v-deep .el-dialog__header {
    padding: 0;

    ::v-deep .el-dialog__headerbtn {
      top: 9px;
    }
  }

  ::v-deep .el-dialog__body {
    padding: 5px 20px;
    height: 115%;
  }
}

.material-dialog {
  ::v-deep .el-dialog__body {
    padding: 0 20px 10px;
    height: 115%;
  }
}

.outcompany-dialog {
  ::v-deep .el-dialog__body {
    padding: 0 20px 5px;
    height: 115%;
  }
}

.process-dialog {
  ::v-deep .el-dialog__body {
    padding: 0 20px 5px;
    height: 115%;
  }
}

.detail {
  overflow: hidden;
  height: 100%;
  padding: 20px;
  padding-bottom: 0px;
  display: flex;
  flex-direction: column;
  ::v-deep.v-modal {
    z-index: 400 !important;
  }
  ::v-deep.el-dialog__wrapper {
    z-index: 401 !important;
  }
  ::v-deep.el-input.is-disabled .el-input__inner {
    background-color: #fff;
    border-color: #dfe4ed;
    color: #000;
    cursor: not-allowed;
  }
  ::v-deep.el-textarea.is-disabled .el-textarea__inner {
    background-color: #fff;
    border-color: #dfe4ed;
    color: #000;
    cursor: not-allowed;
  }
  .header {
    display: flex;
    width: 100%;
    align-items: center;
    height: 34px;
    background-color: #e2e0e1;
    padding: 6px 0;
    border-top-left-radius: 5px;
    border-top-right-radius: 5px;

    .txt {
      margin: 0 10px;
      font-size: 14px;
      font-weight: bold;
    }

    .el-button {
      padding: 4px 10px;
    }
  }
  .main {
    overflow: scroll;
    flex: 1;
    margin-top: 10px;
  }

  // 主单
  .el-form {
    background-color: #e2e0e1;
    .prodNameInput {
      ::v-deep .el-input__inner {
        width: 100%;
      }
    }
    ::v-deep .el-input__inner {
      height: 24px;
      padding: 0 4px;
    }

    .el-form-item {
      margin-bottom: 8px;

      ::v-deep .el-form-item__error {
        top: 82%;
      }
    }

    .creat-time {
      ::v-deep .el-input__prefix {
        display: none;
      }
    }
  }

  .mainform {
    border-bottom-left-radius: 5px;
    border-bottom-right-radius: 5px;
    ::v-deep.el-form-item {
      display: flex;
      .el-form-item__content {
        flex-grow: 1;
      }
    }
  }

  // 子单
  .minor {
    padding-top: 5px;

    .el-form.minorform {
      ::v-deep.el-form-item {
        display: flex;
        .el-form-item__content {
          flex-grow: 1;
        }
      }
      .gmt {
        ::v-deep .el-input__prefix {
          display: none;
        }
      }
      .materialNameItem {
        width: calc(100% - 20px);
      }

      ::v-deep .el-switch__core:after {
        background-color: #a8a8a8;
      }
    }

    .items {
      position: relative;
      left: 0;
      top: 0;
      background-color: #fafafa;
      display: flex;
      justify-content: space-around;
      align-items: center;

      .button-box {
        width: 80%;
        display: flex;
        overflow: scroll;
        background-color: #fafafa;

        .block {
          position: relative;

          .el-button {
            border-radius: 5px;
            margin-left: 0;

            &.active {
              background-color: #909399;
              color: #fff;
            }
          }

          .btn-del {
            position: absolute;
            right: 3px;
            top: -4px;
            text-align: center;
            font-size: 20px;
            color: #f4f4f5;
            cursor: pointer;
          }

          &:hover .el-button {
            color: #ffffff;
            background-color: #909399;
          }
        }
      }
      .right_buttons {
        width: 20%;
        text-align: end;
        margin-bottom: 3px;
        .btns {
          ::v-deep .el-button {
            color: #909399;
            background: rgb(243.9, 244.2, 244.8);
            border-color: rgb(210.6, 211.8, 214.2);
          }
          ::v-deep .el-button:hover,
          ::v-deep .el-button:focus {
            background: #909399;
            border-color: #909399;
            color: #fff;
          }
        }
      }

      // .plus {
      //   position: absolute;
      //   right: 0;
      //   top: 50%;
      //   transform: translateY(-50%);
      //   font-size: 26px;
      //   padding: 0 10px;
      //   background-color: #ececec;
      //   color: #cccccc;
      //   font-weight: bold;
      //   cursor: pointer;
      // }
    }
  }

  // 物料
  .material {
    background-color: #e2e0e1;

    .material-title {
      display: flex;
      align-items: center;
      margin-bottom: 5px;

      .txt {
        padding: 4px;
        font-size: 14px;
        font-weight: bold;
      }

      .el-button {
        padding: 5px 12px;
      }
    }

    .el-table {
      ::v-deep .gutter {
        background-color: #ececec;
      }

      ::v-deep .el-textarea__inner {
        height: 32px;
      }

      ::v-deep .el-input__inner {
        text-align: right;
      }
    }
  }
}
</style>
