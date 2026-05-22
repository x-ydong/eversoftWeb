<template>
  <div class="app-container">
    <div class="dynamicForm">
      <!-- 顶部搜索栏 -->
      <AdvancedForm
        ref="searchForm"
        form-name="'searchForm'"
        :configuration="configuration"
        :configuration-arr="configurationArr"
        :delivery-button-data="buttonData"
        :fun-type="funType"
        @doSearch="doSearch"
        @doReset="doReset"
        @selectChange="searchSelectChange"
        @layout_refresh="hanleLayoutData"
        @handleSelectClear="handleSelectClear"
      />
      <!-- 按钮 -->
      <div class="buttons">
        <!-- 新增 -->
        <el-popover
          v-permission="['admin', 'work:add']"
          placement="bottom"
          slot="right"
          width="140"
          trigger="click"
          style="margin-right: 9px"
        >
          <ul>
            <li
              v-for="(item, index) in sheetList"
              :key="index"
              class="curd_type_list_item flex_column"
              @click="addSheet(item)"
            >
              {{ item.label }}
            </li>
          </ul>
          <el-button
            slot="reference"
            size="mini"
            type="primary"
            icon="el-icon-plus"
            >新增</el-button
          >
        </el-popover>
        <!-- 新增合版 -->
        <el-button
          v-permission="['admin', 'work:add']"
          slot="right"
          size="mini"
          type="primary"
          icon="el-icon-circle-plus-outline"
          @click="addNewCombined"
          >新增合版</el-button
        >
        <!-- 同步ERP -->
        <el-button
          v-if="ediGetArr.length > 0"
          slot="right"
          :loading="synLoading"
          size="mini"
          type="primary"
          style="margin-left: 10px !important"
          @click="synErpPort"
          >同步ERP{{ synTxt ? synTxt : "" }}</el-button
        >
        <!-- 导出 -->
        <el-button
          slot="right"
          :loading="downLoading"
          size="mini"
          type="primary"
          style="margin-left: 10px !important"
          @click="handleDownload"
          icon="el-icon-upload2"
          >导出</el-button
        >
        <!-- 变更 -->
        <el-dropdown
          slot="right"
          @command="handleCommandChange"
          style="margin-left: 10px !important"
          size="mini"
        >
          <el-button type="primary" size="mini">
            变更<i class="el-icon-arrow-down el-icon--right"></i>
          </el-button>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item v-permission="['admin', 'work:workMaterial']" command="materialName">物料变更</el-dropdown-item>
            <el-dropdown-item v-permission="['admin', 'work:workMaterial']" command="processName">工艺变更</el-dropdown-item>
            <el-dropdown-item v-permission="['admin', 'work:changeRemark']" command="remark">备注变更</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
        <!-- 添加备注 -->
        <el-button
          v-permission="['admin', 'work:addRemark']"
          slot="right"
          size="mini"
          type="primary"
          style="margin-left: 10px !important"
          @click="handlRemark"
          icon="el-icon-circle-plus-outline"
        >
          添加备注
        </el-button>
        <!-- 批量完工入库 -->
        <el-button
          v-permission="['admin', 'work:finish']"
          slot="right"
          size="mini"
          type="primary"
          style="margin-left: 10px !important"
          :disabled="handlBatchFinishDisabled()"
          @click="handlBatchFinish"
          icon="el-icon-folder-checked"
        >
          批量完工入库
        </el-button>

        <!-- 拆分 -->
        <el-dropdown
          @command="handleCommand($event, printLists[0])"
          style="margin-left: 10px !important"
        >
          <el-button
            :disabled="
              printLists.length !== 1 ||
              printLists[0].state !== 'SAVED' ||
              printLists[0].state === 'DELETED' ||
              printLists[0].state === 'FINISHED'
            "
            icon="el-icon-scissors"
            v-permission="['admin', 'work:split']"
            type="success"
            size="mini"
          >
            拆分
          </el-button>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item command="数量拆分">数量拆分</el-dropdown-item>
            <el-dropdown-item command="主子拆分">主子拆分</el-dropdown-item>
            <el-dropdown-item command="分批发货">分批发货</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>

        <!-- 外协  -->
        <el-button
          style="margin-left: 10px !important"
          v-permission="['admin', 'work:out']"
          icon="el-icon-connection"
          type="success"
          size="mini"
          :disabled="
            printLists.length !== 1 ||
            printLists[0].state === 'OUT' ||
            printLists[0].state === 'SUBMITTED' ||
            printLists[0].state === 'DELETED' ||
            printLists[0].state === 'FINISHED'
          "
          @click="getOutDetail(printLists[0].id)"
        >
          外协
        </el-button>
        <!-- 导入工单 -->
        <el-upload
          class="file_upload"
          style="margin-left: 10px; display: inline-block;"
          :action="baseUrl + '/mes/work/import'"
          :show-file-list="false"
          :http-request="importWorkUpload"
          :before-upload="beforeImportUpload"
          :on-error="importUploadError"
          accept=".xlsx"
        >
          <el-button
            :loading="importLoading"
            size="mini"
            type="primary"
            icon="el-icon-download"
          >导入工单</el-button>
        </el-upload>
      </div>
      <!-- table -->
      <AdvancedForm
        ref="AdvancedTable"
        v-loading="loading"
        :configuration="tableConfiguration"
        :table-data="tableData"
        :pager.sync="pager"
        fun-type="search"
        :status-show-btn="false"
        :showIndex="true"
        :minHeight="460"
        :showSelect="true"
        :selectData="printLists"
        @tableBtnClick="tableBtnClick"
        @queryTableData="getTableData"
        @selection_change="tableSelectedChange"
        @select-all="selectAll"
        @select="selectedR"
        @toFullView="clickIcon"
      >
        <template v-slot:operate="slotProps">
          <!-- 附件 -->
          <el-button
            style="margin-right: -9px"
            icon="el-icon-folder-opened"
            size="mini"
            type="info"
            :disabled="!slotProps.row.orderId"
            @click="accessory(slotProps.row)"
          >
            附件
          </el-button>
          <!-- 编辑 -->
          <el-button
            v-if="
              slotProps.row.state === 'SAVED' ||
              slotProps.row.state === 'REVIEWED' ||
              slotProps.row.state === 'OVER' ||
              slotProps.row.state === 'OUT'
            "
            v-permission="['admin', 'work:edit']"
            icon="el-icon-view"
            size="mini"
            type="primary"
            :disabled="slotProps.row.state === 'DELETED'"
            @click="edit(slotProps.row)"
          >
            查看
          </el-button>
          <!-- 查看 -->
          <el-button
            v-if="
              slotProps.row.state === 'DELETED' ||
              slotProps.row.state === 'FINISHED' ||
              slotProps.row.state === 'SUBMITTED'
            "
            v-permission="['admin', 'work:edit']"
            icon="el-icon-view"
            size="mini"
            type="primary"
            :disabled="slotProps.row.state === 'DELETED'"
            @click="edit(slotProps.row)"
          >
            查看
          </el-button>
          <!-- 提交 -->
          <el-button
            v-if="slotProps.row.state === 'REVIEWED'"
            v-permission="['admin', 'work:submit']"
            style="margin-left: 0"
            icon="el-icon-circle-check"
            type="success"
            size="mini"
            :disabled="slotProps.row.submitLoading"
            :loading="slotProps.row.submitLoading"
            @click="submitSheet(slotProps.row.id, slotProps.row)"
          >
            提交
          </el-button>
          <!-- 完成 -->
          <el-button
            style="margin-left: 0"
            v-if="
              slotProps.row.state === 'SUBMITTED' ||
              slotProps.row.state === 'FINISHED' ||
              slotProps.row.state === 'OUT'
            "
            icon="el-icon-circle-check"
            v-permission="['admin', 'work:finish']"
            :disabled="slotProps.row.state === 'FINISHED'"
            type="warning"
            size="mini"
            @click="getFinishSheetDetail(slotProps.row)"
          >
            完成
          </el-button>

          <delBtn
            style="display: inline-block; margin-left: -10px"
            v-if="
              slotProps.row.state === 'SAVED' ||
              slotProps.row.state === 'DELETED'
            "
            :disabled-dle="slotProps.row.state === 'DELETED'"
            :data="slotProps.row"
            :permission="permission"
          />
          <!-- 驳回 -->
          <el-button
            style="margin-left: 0"
            icon="el-icon-document-remove"
            size="mini"
            type="danger"
            :disabled="
              !(slotProps.row.state == 'SAVED' && slotProps.row.orderId)
            "
            v-permission="['admin', 'work:reject']"
            @click="rejectReason(slotProps.row.id)"
          >
            驳回
          </el-button>
        </template>
        <template v-slot:codeQrCode="slotProps">
          <div>
            <el-popover
              placement="right-start"
              width="200"
              trigger="click"
              @show="
                generateQRCode(
                  slotProps.row,
                  $refs['qrcode-' + slotProps.row.id]
                )
              "
            >
              <el-button slot="reference" type="text">进程二维码</el-button>
              <div
                v-if="slotProps.row.code"
                :ref="'qrcode-' + slotProps.row.id"
              ></div>
            </el-popover>
          </div>
        </template>
      </AdvancedForm>
    </div>

    <el-dialog
      title="工单完成"
      append-to-body
      :close-on-click-modal="false"
      :visible.sync="sheetFinishCaseVisible"
      width="420px"
      :before-close="sheetClose"
    >
      <el-form
        ref="dialogForm"
        :model="sheetForm"
        label-width="120px"
        :rules="rules"
      >
        <el-form-item label="工单号:">
          <span>
            {{ sheetForm.workCode }}
          </span>
        </el-form-item>
        <el-form-item label="成品名称:">
          <span>
            {{ sheetForm.prodName }}
          </span>
        </el-form-item>
        <el-form-item label="成品尺寸:">
          <span>
            {{ sheetForm.prodSpec }}
          </span>
        </el-form-item>
        <el-form-item label="生产数:">
          <span>
            {{ sheetForm.prodNumber }}
          </span>
        </el-form-item>

        <el-form-item label="已完成数:">
          <span>
            {{ sheetForm.finishedNum }}
          </span>
        </el-form-item>
        <el-form-item label="本次完成数:">
          <el-input
            v-model="sheetForm.theFinishNum"
            style="width: 200px"
            size="mini"
            onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
            onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
            oninput="if(value.length>9)value=value.slice(0,9)"
            type="number"
          />
        </el-form-item>
        <el-form-item v-if="expire" label="延期原因:">
          <el-input
            v-model="sheetForm.expireReason"
            style="width: 200px"
            type="text"
          />
        </el-form-item>
        <el-form-item label="仓库名:" prop="warehouseId">
          <el-select
            v-model="sheetForm.warehouseId"
            clearable
            placeholder="请选择"
          >
            <el-option
              v-for="item in warehouse"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="物料库位:">
          <el-select
            v-model="sheetForm.locationId"
            clearable
            placeholder="请选择"
          >
            <el-option
              v-for="item in location"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button
          :loading="completeLoading"
          type="primary"
          @click="finishSheet"
          >完工</el-button
        >
        <el-button
          type="danger"
          v-permission="['admin', 'work:end']"
          :loading="stopLoading"
          @click="shutDown(sheetForm)"
          >终止
        </el-button>
      </span>
    </el-dialog>

    <el-dialog
      title="合版工单完成"
      append-to-body
      :close-on-click-modal="false"
      :visible.sync="unionSheetFinishCaseVisible"
      width="800px"
      :before-close="unionSheetClose"
    >
      <div style="height: 36px; color: #666">
        <span>合版单号:{{ unionForm.workUnionCode }}</span>
      </div>
      <div class="table">
        <el-table :data="unionForm.details" border>
          <el-table-column prop="workCode" label="子工单号" width="180" />
          <el-table-column prop="prodName" label="成品名称" />
          <el-table-column prop="prodSpec" label="成品尺寸" width="120" />

          <el-table-column prop="theFinishNum" label="仓库名" width="100">
            <template slot-scope="scope">
              <el-select
                v-model="scope.row.warehouseId"
                clearable
                placeholder="请选择"
              >
                <el-option
                  v-for="item in warehouse"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </template>
          </el-table-column>

          <el-table-column prop="theFinishNum" label="物料库位" width="100">
            <template slot-scope="scope">
              <el-select
                v-model="scope.row.locationId"
                clearable
                placeholder="请选择"
              >
                <el-option
                  v-for="item in location"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </template>
          </el-table-column>

          <el-table-column prop="prodNumber" label="生产数" width="110" />
          <el-table-column prop="finishedNum" label="已完成数" width="100" />
          <el-table-column prop="theFinishNum" label="本次完成数" width="100">
            <template slot-scope="scope">
              <el-input v-model="scope.row.theFinishNum" size="mini" />
            </template>
          </el-table-column>
          <el-table-column v-if="expire" label="延期原因" width="120">
            <template slot-scope="scope">
              <el-input
                v-model="scope.row.expireReason"
                style="width: 200px"
                type="text"
              />
            </template>
          </el-table-column>
        </el-table>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="finishUnionSheet">确 定</el-button>
        <el-button @click="shutDown(unionForm)">终结</el-button>
      </span>
    </el-dialog>
    <!-- 添加备注 -->
    <el-dialog
      title="添加备注"
      append-to-body
      :close-on-click-modal="false"
      :visible.sync="remarkCaseVisible"
      :before-close="remarkClose"
      width="420px"
    >
      <el-form>
        <el-form-item>
          <el-input
            v-model="finishRemark"
            type="textarea"
            :autosize="{ minRows: 4 }"
            style="font-size: 15px; font-weight: bolde"
          />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button
          v-loading="completeLoading"
          type="primary"
          @click="handleFinshRemark"
          >确定</el-button
        >
        <el-button @click="remarkClose">取消</el-button>
      </span>
    </el-dialog>
    <!-- 工单拆分 -->
    <split-form
      :show-split-form.sync="showSplitForm"
      :split-form-data.sync="splitFormData"
      @splitSheet="splitSheet"
    />
    <!-- 分批发货 -->
    <workDeliver
      :show-deliver-form.sync="showDeliverForm"
      :deliver-form-data.sync="deliverFormData"
      @deliverClick="deliverClick"
    />
    <!-- 新增外协 -->
    <template v-if="showOutDetail">
      <out-detail
        :temporary="true"
        :show-out-detail.sync="showOutDetail"
        :detailmainform="outDetail"
        title="新增外协单"
        :importFlag="false"
        @refresh="crud.refresh"
      />
    </template>
    <!-- 同步erp后显示 -->
    <el-dialog title="提示" :visible.sync="showErpMsg" width="50%">
      <div>
        {{ erpMsg }}
      </div>
    </el-dialog>

    <costForm ref="costForm" />
    <!-- 拆分工单类型 -->
    <workType
      :show-work-type.sync="showWorkType"
      :work-types="workTypes"
      @workTypeSelect="workTypeSelect"
    />
    <div class="form_list_con">
      <div
        v-for="(item, index) in currentFormList"
        :id="index"
        :key="index"
        class="float_box flex"
      >
        <div class="tit">{{ item.code }}</div>
        <div class="btn flex">
          <i class="el-icon-copy-document" @click="formRestore(item)" />
          <i class="el-icon-circle-close" @click="formClose(item)" />
        </div>
      </div>
    </div>
    <batchFinish
      :workData="printLists"
      :warehouse="warehouse"
      ref="batchFinish"
      @getTableData="getTableData"
    />
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { initData, download } from "@/api/data";
import { downloadFile } from "@/utils/index";
import AdvancedForm from "@/components/AdvancedForm";
import { buttonDataPermission } from "@/utils/permission";
import { getToken } from "@/utils/auth";
import request from "@/utils/request";
import EnumInterface from "@/api/enum";
import { warehouseCombo, locationCombo } from "@/api/logistics/manage";
import workType from "./module/workType";
import { queryBusinessType } from "@/api/enum";
import { EnumToArray } from "@/utils/common-function";
import workOption from "@/api/production/workSheet";
import cForm from "./module/CombinedForm";
import columnEditor from "@/components/ColumnEditor";
import columnEditor2 from "@/components/ColumnEditor";
import crudWork from "@/api/production/work";
import eHeader from "./module/header";
import eForm from "./module/form";
import CRUD, { presenter, crud } from "@crud/crud";
import crudOperation from "@crud/CRUD.operation";
import pagination from "@crud/Pagination";
import udOperation from "@crud/UD.operation";
import delBtn from "./module/delBtn";
import plmForm from "./module/plmForm";
import splitForm from "./module/splitForm";
import workDeliver from "./module/workDeliver";
import extractBOM from "./module/extractBOM";
import batchFinish from "./module/batchFinish";
import OutDetail from "@/components/OutDetail";
import Sortable from "sortablejs";
import bForm from "../bom/module/form";
import costForm from "./module/costForm";
import { print, defaultWindowSize, iframeLocation } from "@/utils/index";
import { isAdmin } from "@/utils/permission";
import {
  orderCacheDeleteCache,
  orderCacheAdminDeleteCache,
} from "@/api/product/wordshopPicking";
import AccessoryUpload from "@/components/AccessoryUpload";
import QRCode from "qrcodejs2";
import bus from "@/utils/bus";
import { truncateText } from "echarts-gl";
let expandDataTimer = null;
export default {
  name: "WorkSheet",
  components: {
    costForm,
    cForm,
    columnEditor,
    columnEditor2,
    eHeader,
    eForm,
    crudOperation,
    pagination,
    udOperation,
    delBtn,
    plmForm,
    splitForm,
    workDeliver,
    OutDetail,
    extractBOM,
    bForm,
    workType,
    batchFinish,
    AccessoryUpload,
    AdvancedForm,
  },
  cruds() {
    return CRUD({
      title: "工单",
      url: "mes/work",
      sort: ["id,desc"],
      crudMethod: { ...crudWork },
      props: {
        businessType: null,
      },
      query: {
        states: ["SAVED", "REVIEWED", "SUBMITTED"],
        // orderBySort: true
        orderBy: "0",
        produceStates: ["START", "NO", "HALF"],
      },
    });
  },
  mixins: [presenter(), crud()],
  data() {
    return {
      baseUrl:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      url: "mes/work",
      title: "工单",
      fileList: [],
      importLoading: false,
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        type: "work",
        width: 340,
        visible: true,
        buttonData: [],
      },
      activeOperate: {
        dataSource: "",
        fieldName: "成本核算",
        gmtCreate: "2021-04-13 16:08:02",
        gmtModified: "2021-04-27 16:40:03",
        id: "111002001",
        inputType: "button",
        label: "成本核算",
        layoutId: "",
        layoutType: "table",
        readonly: false,
        sort: 1,
        userId: "1",
        validateRules: null,
        visible: true,
        width: 200,
        fixed: "left",
      },
      // 自定义按钮
      // buttonList: [
      //   {
      //     col: "primary",
      //     type: "add",
      //     text: "新增",
      //     btnPermissionSingle: "work:add",
      //     btnLoading: false,
      //     icon: 'el-icon-plus'
      //   },
      //   {
      //     col: "primary",
      //     type: "download",
      //     text: "导出",
      //     btnPermissionSingle: "work:download",
      //     btnLoading: false,
      //     icon: 'el-icon-download',
      //   },
      // ],
      configurationArr: [],
      buttonData: [],
      pager: {
        current: 1,
        size: 10,
      },
      loading: true,
      loadingRequest: false, // 修复3: 防止并发请求的标志
      emptyColumn: {
        visible: true,
      },
      tableData: {},
      funType: "search",
      multipleSelection: [],
      formData: {
        states: ["SAVED", "REVIEWED", "SUBMITTED"],
        // orderBySort: true
        orderBy: "0",
        produceStates: ["START", "NO", "HALF"],
        dateType: "制单日期",
      },
      showPopover: true,
      // 工单类型
      sheetList: [],
      workSplitDesc: "",
      expands: [], // 只展开一行放入当前行id
      rowData: "",
      expandedRowsData: [],
      getRowKeys(row) {
        // 设置row-key只展示一行
        return row.id;
      },
      expandData: [],
      form: null,
      pasteupType: [],
      printRule: [],
      printLists: [], // 打印的数据
      screenWidth: "",
      synTxt: "",
      datalist: [],
      unionForm: {},
      sheetForm: {},
      sheetFinishCaseVisible: false,
      unionSheetFinishCaseVisible: false,
      tableColumn: [],
      permission: {
        add: ["admin", "work:add"],
        edit: ["admin", "work:edit"],
        del: ["admin", "work:del"],
      },
      // 工单拆分------------------------------
      showSplitForm: false, // 显隐拆分弹窗
      splitFormData: {}, // 拆分窗口数据
      // 分批发货------------------------------
      showDeliverForm: false, // 显隐拆分弹窗
      deliverFormData: {}, // 拆分窗口数据
      // 新增外协----------------------------------
      showOutDetail: false,
      outDetail: {},
      synLoading: false,
      // 表格勾选
      tableSelected: [],
      allSelectedIds: [],
      allSelectedItem: [],
      completeLoading: false,
      stopLoading: false,
      sort: 0,
      sortOptions: [
        {
          label: "默认排序",
          value: 0,
        },
        {
          label: "交货时间",
          value: 1,
        },
      ],
      // 顶部提交按钮转圈
      submitLoading: false,
      // 缓存按钮转圈
      cacheLoading: false,
      // 主子拆分
      showWorkType: false,
      showWorkTypeRow: "",
      workTypes: [],
      // BOM转成的工单数据
      BOMwork: {},
      showErpMsg: false,
      erpMsg: "",
      downLoading: false,
      currentFormList: [],
      tabForm: {},
      selectedRow: null, // 选中行
      showChangeProcess: false,
      showChangeWorkMaterial: false,
      showChangeRemark: false,
      // 对接接口数据
      ediGetArr: [],
      expire: false, // 是否延期输入框
      // 添加备注
      remarkCaseVisible: false,
      finishRemark: "",
      finishRemarkWorkId: "",
      warehouse: [], // 仓库
      location: "", // 仓位
      isJD: JSON.parse(localStorage.getItem("isJD")),
      rules: {
        key: [{ required: true, message: "请选仓库", trigger: "change" }],
        code: [{ required: true, message: "请选择仓位", trigger: "change" }],
      },
      // 展开子工单table列
      tableColumn2: [],
    };
  },
  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem("dbName"),
      };
    },
  },
  created() {
    this.getTableColumn();
    this.getTableColumn2();
    this.abutmentEdi();
    this.getWarehouse();
    this.getLocation();
    this.showSheetType();
    this.tableOperate.buttonData = buttonDataPermission(
      this.tableOperate.buttonData,
      "btnPermissionSingle"
    );
    // TagsView里发出
    bus.$on("closeSelectedTag", (val) => {
      if (val.path === "/product/worksheet") {
        this.clearnStorage();
      }
    });
  },
  mounted() {
    const businessMan = localStorage.getItem("workBusinessMan");
    if (businessMan) {
      this.formData = this.$refs["searchForm"].returnFormData();
      this.formData.businessMan = businessMan;
      this.$refs["searchForm"].copyFromData(this.formData);
    }
    const workSize = localStorage.getItem("workSize");
    if (workSize != undefined || !workSize) {
      this.pager.size = workSize * 1 || 10;
    }

    this.hanleLayoutData(true);
  },
  destroyed() {
    clearInterval(expandDataTimer);
    bus.$off("closeSelectedTag");
    // 修复2: 组件销毁时重置loading状态（但保留搜索条件缓存）
    this.loading = false;
    this.loadingRequest = false;
  },
  // 修复2: 页面被缓存后重新激活时的处理
  activated() {
    // 确保loading状态正常，但不影响数据缓存
    if (this.loadingRequest && !this.loading) {
      this.loading = false;
      this.loadingRequest = false;
    }
  },
  // 修复2: 页面被缓存时的处理
  deactivated() {
    // 页面离开时只重置loading状态，不清除缓存数据
    this.loading = false;
    this.loadingRequest = false;
  },
  methods: {
    handleSelectClear(val, index) {
      this.formData.businessMan = "";
      this.clearnStorage();
    },
    clearnStorage() {
      localStorage.removeItem("workBusinessMan");
      localStorage.removeItem("workSize");
    },
    /**
     * 重置为默认搜索条件（当缓存数据损坏时）
     * 复用现有的 doReset 方法逻辑
     */
    resetToDefaultFormData() {
      console.log('缓存损坏，重置搜索条件为默认值');
      
      // 复用 doReset 的逻辑，但不调用 getTableData 和 clearnStorage
      if (this.$refs["searchForm"]) {
        this.$refs["searchForm"].copyFromData({
          states: ["SAVED", "REVIEWED", "SUBMITTED"],
          orderBy: "0",
          produceStates: ["START", "NO", "HALF"],
          dateType: "制单日期",
        });
        this.$refs["searchForm"].clearCusId();
        this.searchSelectChange("制单日期", { fieldName: "dateType" });
        this.formData = this.$refs["searchForm"].returnFormData();
      } else {
        // 如果 searchForm 还没有初始化，直接设置 formData
        this.formData = {
          states: ["SAVED", "REVIEWED", "SUBMITTED"],
          orderBy: "0",
          produceStates: ["START", "NO", "HALF"],
          dateType: "制单日期",
        };
      }
      
      this.pager.current = 1;
      
      this.$message.warning('搜索条件损坏，已重置为默认值');
    },
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      this.formData = this.$refs["searchForm"].returnFormData();
      if (this.formData.businessMan) {
        localStorage.setItem("workBusinessMan", this.formData.businessMan);
      }
      this.getTableData(this.pager);
    },
    /**
     * doReset（重置表单）
     */
    doReset() {
      this.$refs["searchForm"].copyFromData({
        states: ["SAVED", "REVIEWED", "SUBMITTED"],
        // orderBySort: true
        orderBy: "0",
        produceStates: ["START", "NO", "HALF"],
        dateType: "制单日期",
      });
      this.$refs["searchForm"].clearCusId();
      this.searchSelectChange("制单日期", { fieldName: "dateType" });
      this.formData = this.$refs["searchForm"].returnFormData();
      this.pager.current = 1;
      this.getTableData({ current: 1, size: 10 });
      this.clearnStorage();
    },
    // 获取表格数据
    async getTableData(paper = this.paper, init) {
      // 修复1: 防止并发请求导致loading状态混乱
      if (this.loadingRequest) {
        console.warn('上一个请求还未完成，跳过本次请求');
        // 不中断执行，只是记何并发调用
        return;
      }
      
      this.loadingRequest = true;
      this.loading = true;
      
      try {
        let params = Object.assign({}, paper, this.formData);
        if (this.$refs["searchForm"]) {
          if (
            this.$refs["searchForm"].query.customerId ||
            this.$refs["searchForm"].query.cusName
          ) {
            params = Object.assign({}, params, this.$refs["searchForm"].query);
          }
        }
        params = this.removeEmptyValues(params);
        delete params.dateType;
        
        // 修复4: sessionStorage数据异常处理
        if (init) {
          try {
            if (sessionStorage.getItem("workSheetPager")) {
              console.log('正在恢复搜索条件...');
              params = JSON.parse(sessionStorage.getItem("workSheetQuery"));
              this.formData = JSON.parse(sessionStorage.getItem("workSheetFormData"));
              this.pager = JSON.parse(sessionStorage.getItem("workSheetPager"));
              setTimeout(() => {
                if (this.$refs["searchForm"]) {
                  try {
                    this.$refs["searchForm"].copyFromData(JSON.parse(sessionStorage.getItem("workSheetForm")));
                    console.log('搜索条件恢复成功');
                  } catch (err) {
                    console.error('恢复搜索表单数据失败:', err);
                  }
                }
              }, 500);
            }
          } catch (error) {
            console.error('读取sessionStorage数据失败:', error);
            // 清除异常的缓存数据
            sessionStorage.removeItem("workSheetQuery");
            sessionStorage.removeItem("workSheetFormData");
            sessionStorage.removeItem("workSheetPager");
            sessionStorage.removeItem("workSheetForm");
          }
        } else {
          // 缓存查询条件 - 分别保存，避免一个失败影响其他
          console.log('正在保存搜索条件...', { params: params, formData: this.formData, pager: paper });
          try {
            sessionStorage.setItem("workSheetQuery", JSON.stringify(params));
          } catch (error) {
            console.error('保存workSheetQuery失败:', error);
          }
          
          try {
            // 提高: 可以同时保存 paper 和 this.pager，以防止不同步
            const pagerToSave = paper || this.pager;
            sessionStorage.setItem("workSheetPager", JSON.stringify(pagerToSave));
            console.log('保存的分页信息:', pagerToSave);
          } catch (error) {
            console.error('保存workSheetPager失败:', error);
          }
          
          try {
            if (this.$refs["searchForm"]) {
              const formData = this.$refs["searchForm"].returnFormData();
              sessionStorage.setItem("workSheetForm", JSON.stringify(formData));
            }
          } catch (error) {
            console.error('保存workSheetForm失败:', error);
          }
          
          try {
            sessionStorage.setItem("workSheetFormData", JSON.stringify(this.formData));
            console.log('搜索条件保存成功');
          } catch (error) {
            console.error('保存workSheetFormData失败:', error);
          }
        }
        
        // 修复1: API请求异常处理
        const res = await initData(this.url, params);
        this.switchId = [];
        
        if (res.success) {
          localStorage.setItem("workSize", paper ? paper.size : 10);
          this.tableData = res.data;
          if (paper) {
            this.pager.size = paper.size;
            this.pager.current = paper.current;
          }

          this.$nextTick(() => {
            try {
              if (this.tableData && this.tableData.content) {
                for (let item of this.tableData.content) {
                  if (this.allSelectedIds.includes(item.id)) {
                    if (this.$refs["AdvancedTable"] && this.$refs["AdvancedTable"].$refs["report-table"]) {
                      this.$refs["AdvancedTable"].$refs["report-table"].toggleRowSelection(item, true);
                    }
                  }
                  if (!item.enabled) this.switchId.push(item.id);
                }
              }
            } catch (err) {
              console.error('处理表格选中状态失败:', err);
            }
          });
        } else {
          // API返回失败
          this.$message.error(res.message || '加载数据失败，请重试');
        }
      } catch (error) {
        // 修复1: 捕获所有异常，确保loading能正常关闭
        console.error('获取表格数据失败:', error);
        this.$message.error('加载数据失败，请重试');
      } finally {
        // 修复1: 无论如何都要关闭loading
        this.loading = false;
        this.loadingRequest = false;
      }
    },
    // 处理空数据
    removeEmptyValues(obj) {
      return Object.entries(obj).reduce((acc, [key, value]) => {
        if (value !== null && value !== undefined && value !== "") {
          acc[key] = value;
        }
        return acc;
      }, {});
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData(init) {
      // 原始数据
      const mockData = findConfig("1680");
      const mockData2 = findConfig("1681");
      
      // 检查配置是否存在
      if (!mockData || !mockData.layoutDetailsDtos) {
        console.error('找不到配置ID 1680');
        return;
      }
      if (!mockData2 || !mockData2.layoutDetailsDtos) {
        console.error('找不到配置ID 1681');
        return;
      }
      
      // 处理后数据(select数据+操作项添加)
      try {
        const data1 = JSON.parse(JSON.stringify(mockData));
        const data2 = JSON.parse(JSON.stringify(mockData2));

        // data2.layoutDetailsDtos.push(this.activeOperate);
        data2.layoutDetailsDtos.push(this.emptyColumn);
        data2.layoutDetailsDtos.push(this.tableOperate);
        this.configuration = data1.layoutDetailsDtos;
        this.tableConfiguration = data2.layoutDetailsDtos;
        this.configurationArr = [mockData, mockData2];
        //console.log(this.pager, "this.pager");
        if (init && sessionStorage.getItem("workSheetPager")) {
          try {
            const savedPager = sessionStorage.getItem("workSheetPager");
            // 检查是否为有效的JSON字符串
            if (savedPager && savedPager !== "undefined" && savedPager.trim() !== "") {
              const parsedPager = JSON.parse(savedPager);
              // 验证解析后的对象是否有效
              if (parsedPager && typeof parsedPager === "object") {
                this.pager = parsedPager;
                console.log('成功恢复了之前的分页设置:', this.pager);
              } else {
                console.warn('缓存的pager数据无效，使用默认分页:', this.pager);
              }
            } else {
              console.warn('workSheetPager数据无效，使用默认分页:', this.pager);
            }
          } catch (error) {
            console.error('解析workSheetPager失败，使用默认分页:', error, '默认值:', this.pager);
            // 解析失败，保持使用之前设置的 this.pager
          }
        } else if (init) {
          console.log('一一没有之前的分页设置，使用默认分页:', this.pager);
        }
        this.getTableData(this.pager, init);
        getSelectData(data1.layoutDetailsDtos);
        this.$nextTick(() => {
          if (this.$refs["searchForm"]) {
            this.$refs["searchForm"].copyFromData(this.formData);
            this.searchSelectChange("制单日期", { fieldName: "dateType" });
            this.formData = this.$refs["searchForm"].returnFormData();
          }
          // this.tableConfiguration.forEach(item => {
          //   if (item.fieldName == 'view') {
          //     item.fixed = 'left';
          //   }
          // })
        });
      } catch (error) {
        console.error('hanleLayoutData处理失败:', error);
        // 确保即使出错也能继续工作
        this.getTableData(this.pager, init);
      }
    },
    // 顶部搜索框选择变更
    searchSelectChange(val, item) {
      console.log(val, item);
      let params = {};
      // 日期类型
      if (item.fieldName == "dateType") {
        switch (val) {
          case "制单日期":
            this.formData = this.$refs["searchForm"].returnFormData();
            params = Object.assign(this.formData, {
              workCreateTime: [],
              deliveryTime: [],
              submitTime: [],
            });
            this.$refs["searchForm"].copyFromData(params);
            // 按创建日期查询
            this.configuration.forEach((item1) => {
              if (item1.fieldName == "gmtCreate") {
                item1.visible = true;
              }
              if (item1.fieldName == "workCreateTime") {
                item1.visible = false;
              }
              if (item1.fieldName == "deliveryTime") {
                item1.visible = false;
              }
              if (item1.fieldName == "submitTime") {
                item1.visible = false;
              }
            });
            break;
          case "开单日期":
            // 按近期使用时间查询
            this.formData = this.$refs["searchForm"].returnFormData();
            params = Object.assign(this.formData, {
              gmtCreate: [],
              deliveryTime: [],
              submitTime: [],
            });
            this.$refs["searchForm"].copyFromData(params);
            this.configuration.forEach((item1) => {
              if (item1.fieldName == "gmtCreate") {
                item1.visible = false;
              }
              if (item1.fieldName == "deliveryTime") {
                item1.visible = false;
              }
              if (item1.fieldName == "workCreateTime") {
                item1.visible = true;
              }
              if (item1.fieldName == "submitTime") {
                item1.visible = false;
              }
            });
            break;
          case "交货日期":
            // 按近期使用时间查询
            this.formData = this.$refs["searchForm"].returnFormData();
            params = Object.assign(this.formData, {
              gmtCreate: [],
              workCreateTime: [],
              submitTime: [],
            });
            this.$refs["searchForm"].copyFromData(params);
            this.configuration.forEach((item1) => {
              if (item1.fieldName == "gmtCreate") {
                item1.visible = false;
              }
              if (item1.fieldName == "deliveryTime") {
                item1.visible = true;
              }
              if (item1.fieldName == "workCreateTime") {
                item1.visible = false;
              }
              if (item1.fieldName == "submitTime") {
                item1.visible = false;
              }
            });
            break;
          case "提交日期":
            // 按近期使用时间查询
            this.formData = this.$refs["searchForm"].returnFormData();
            params = Object.assign(this.formData, {
              gmtCreate: [],
              workCreateTime: [],
              deliveryTime: [],
            });
            this.$refs["searchForm"].copyFromData(params);
            this.configuration.forEach((item1) => {
              if (item1.fieldName == "gmtCreate") {
                item1.visible = false;
              }
              if (item1.fieldName == "deliveryTime") {
                item1.visible = false;
              }
              if (item1.fieldName == "workCreateTime") {
                item1.visible = false;
              }
              if (item1.fieldName == "submitTime") {
                item1.visible = true;
              }
            });
            break;
          default:
            break;
        }
      }
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      console.log(row, handleType);
      switch (handleType) {
        case "review":
          // 接口获取信息 row替换为接口获取的信息
          let data = row;
          // 打开form弹窗
          this.crud.toEdit(data);
          break;
        default:
          break;
      }
    },
    // 图标点击
    clickIcon(row, fieldName, index) {
      switch (fieldName) {
        case "view":
          this.toFullView(row.id);
          break;
        default:
          break;
      }
    },
    /**
     * selectionChange
     */
    selectionChange(val) {
      // console.log(val)
      this.multipleSelection = val;
    },
    // 编辑
    edit(row) {
      if (row.businessTypeDesc === "报业") {
        // 报业
        this.openPressSheet(row.id);
      } else if (row.isUnion) {
        // 合版
        this.editUnion(row);
      } else {
        this.toWorkDetailEdit(row);
      }
    },
    // 新建工单
    addSheet(item) {
      if (item.value === "PRESS") {
        this.jumpRoute(
          "BomWorkOrderDetails",
          { id: null },
          {
            isBom: false,
          }
        );
      } else {
        this.jumpRoute("WorkOrderDetails", {
          id: null,
          businessType: item.value,
        });
      }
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

    initArray(data) {
      const e = data;
      const list = [];
      for (const key in e) {
        const obj = {};
        obj.value = key;
        obj.label = e[key] + "工单";
        list.push(obj);
      }
      return list;
    },
    showSheetType() {
      EnumInterface.queryBusinessType().then((res) => {
        if (res.success) {
          this.sheetList = this.initArray(res.data);
        }
      });
    },
    // 工单编辑
    toWorkDetailEdit(row) {
      this.jumpRoute("WorkOrderDetails", {
        id: row.id,
        businessType: row.businessType,
        state: row.state,
      });
    },

    [CRUD.HOOK.afterRefresh](crud) {
      crud.data.forEach((item) => {
        this.$set(item, "submitLoading", false);
      });
    },

    doDelete() {
      this.exChange(this.rowData, this.expandedRowsData);
    },
    workTypeSelect({ type }) {
      this.showWorkType = false;
      console.log(type, this.showWorkTypeRow);
      crudWork.workSplit(this.showWorkTypeRow, type).then((res) => {
        if (res.success) {
          this.$message.success("拆分成功！");
          this.showSplitForm = false;
          this.getTableData();
        }
      });
    },
    async handleCommand(command, row) {
      console.log(command);
      switch (command) {
        case "数量拆分":
          this.splitSheet(row, 1);
          return;
        case "分批发货":
          this.showDeliverForm = true;
          this.deliverClick(row, 1);
          return;
        case "主子拆分":
          this.showWorkType = true;
          const { data } = await queryBusinessType();
          this.workTypes = data;
          this.showWorkTypeRow = row.id;
          return;
      }
    },
    async closeRrderOccupy(item) {
      if (!isAdmin()) {
        this.$message({
          type: "warning",
          message: "此操作只有admin可操作!",
        });
        return;
      }

      const res = await orderCacheAdminDeleteCache(item.row.code);
      await this.exChange(this.rowData, this.expandedRowsData);
      if (res.success) {
        this.$message({
          type: "success",
          message: `操作成功！`,
        });
        this.getTableData();
      }
    },

    isPermission() {
      try {
        if (isAdmin()) {
          return true;
        }
        const permission = JSON.parse(sessionStorage.getItem("permission"));
        return permission.includes("work:costCount");
      } catch (error) {
        return false;
      }
    },
    // 添加备注
    async handlRemark() {
      if (this.printLists.length == 0) {
        this.$message.warning("请选择一条已完成或已提交的工单");
        return;
      }
      if (this.printLists.length > 1) {
        this.$message.warning("只能选中一条已完成或已提交的工单");
        return;
      }
      if (
        this.printLists[0].state === "FINISHED" ||
        this.printLists[0].state === "SUBMITTED"
      ) {
        const {
          data: { content },
        } = await crudWork.queryById(this.printLists[0].id);
        this.finishRemark = content.finishRemark ? content.finishRemark : "";
        this.remarkCaseVisible = true;
        this.finishRemarkWorkId = this.printLists[0].id;
      } else {
        this.$message.warning("请选择已完成或已提交的工单");
      }
    },
    // 变更用料
    changeWorkMaterial() {
      if (this.selectedRow) {
        if (this.selectedRow.length > 1) {
          this.showChangeWorkMaterial = false;
          this.$message.warning("只能选中一条已提交的工单");
          return;
        }

        if (this.selectedRow[0] && this.selectedRow[0].state == "SUBMITTED") {
          this.showChangeWorkMaterial = true;
          // 合版工单
          if (this.selectedRow[0].isUnion) {
            this.jumpRoute(
              "UWorkOrderDetails",
              {
                id: this.selectedRow[0].id,
                businessType: this.selectedRow[0].businessType,
              },
              {
                showChangeWorkMaterial: this.showChangeWorkMaterial,
              }
            );
          } else {
            // 专版工单
            this.jumpRoute(
              "WorkOrderDetails",
              {
                id: this.selectedRow[0].id,
                businessType: this.selectedRow[0].businessType,
              },
              {
                showChangeWorkMaterial: this.showChangeWorkMaterial,
              }
            );
          }
        } else {
          this.showChangeWorkMaterial = false;
          this.$message.warning("请选择已提交的工单");
        }
      } else {
        this.$message.warning("请选择一条已提交的工单");
        this.showChangeWorkMaterial = false;
      }
    },
    // 工艺变更
    changeProcessName() {
      if (this.selectedRow) {
        if (this.selectedRow.length > 1) {
          this.$message.warning("只能选中一条已提交的工单");
          return;
        }
        if (this.selectedRow[0] && this.selectedRow[0].state == "SUBMITTED") {
          this.showChangeProcess = true;
          // 合版工单
          if (this.selectedRow[0].isUnion) {
            this.jumpRoute(
              "UWorkOrderDetails",
              {
                businessType: this.selectedRow[0].businessType,
                id: this.selectedRow[0].id,
              },
              {
                showChangeProcess: this.showChangeProcess,
              }
            );
          } else {
            // 专版工单
            this.jumpRoute(
              "WorkOrderDetails",
              {
                id: this.selectedRow[0].id,
                businessType: this.selectedRow[0].businessType,
              },
              {
                showChangeProcess: this.showChangeProcess,
              }
            );
            // this.crud.toEdit(this.selectedRow[0]);
          }
        } else {
          this.showChangeProcess = false;
          this.$message.warning("请选择已提交的工单");
        }
      } else {
        this.showChangeProcess = false;
        this.$message.warning("请选择一条已提交的工单");
      }
    },
    handleCommandChange(command) {
      if (command === "materialName") {
        this.changeWorkMaterial();
      }
      if (command === "processName") {
        this.changeProcessName();
      }
      if (command === "remark") {
        this.changeRemark();
      }
    },
    // 变更备注
    changeRemark() {
      if (this.selectedRow) {
        if (this.selectedRow.length > 1) {
          this.showChangeRemark = false;
          this.$message.warning("只能选中一条已提交的工单");
          return;
        }

        if (this.selectedRow[0] && this.selectedRow[0].state == "SUBMITTED") {
          this.showChangeRemark = true;
          // 合版工单
          if (this.selectedRow[0].isUnion) {
            this.jumpRoute(
              "UWorkOrderDetails",
              {
                businessType: this.selectedRow[0].businessType,
                id: this.selectedRow[0].id,
              },
              {
                showChangeRemark: this.showChangeRemark,
              }
            );
          } else {
            // 专版工单
            this.jumpRoute(
              "WorkOrderDetails",
              {
                id: this.selectedRow[0].id,
                businessType: this.selectedRow[0].businessType,
              },
              {
                showChangeRemark: this.showChangeRemark,
              }
            );
            // this.crud.toEdit(this.selectedRow[0]);
          }
        } else {
          this.showChangeRemark = false;
          this.$message.warning("请选择已提交的工单");
        }
      } else {
        this.$message.warning("请选择一条已提交的工单");
        this.showChangeRemark = false;
      }
    },
    selectAll(selection) {
      const currentPageIds = this.tableData.content.map((row) => row.id);
      const selectedIds = selection.map((row) => row.id);
      currentPageIds.forEach((id) => {
        if (selectedIds.includes(id) && !this.allSelectedIds.includes(id)) {
          this.allSelectedIds.push(id);
          this.allSelectedItem.push(...selection);
        } else if (
          !selectedIds.includes(id) &&
          this.allSelectedIds.includes(id)
        ) {
          const index = this.allSelectedIds.indexOf(id);
          this.allSelectedIds.splice(index, 1);
          this.allSelectedItem.splice(index, 1);
        }
      });
    },
    // 选中行
    selectedR(selection, row) {
      this.selectedRow = selection;
      this.showChangeWorkMaterial = false;

      const currentPageIds = this.tableData.content.map((row) => row.id);
      const selectedIds = selection.map((row) => row.id);
      currentPageIds.forEach((id) => {
        if (selectedIds.includes(id) && !this.allSelectedIds.includes(id)) {
          this.allSelectedIds.push(id);
          this.allSelectedItem.push(...selection);
        } else if (
          !selectedIds.includes(id) &&
          this.allSelectedIds.includes(id)
        ) {
          const index = this.allSelectedIds.indexOf(id);
          this.allSelectedIds.splice(index, 1);
          this.allSelectedItem.splice(index, 1);
        }
      });
      console.log(this.allSelectedIds, "allSelectedIds");

      this.getPrintRule();
      this.queryPasteupType();
    },
    // 获取印刷标准
    getPrintRule() {
      workOption.getPrintRule().then((res) => {
        this.printRule = res.data.content;
      });
    },
    // 获取拼版策略
    queryPasteupType() {
      workOption.getPastUp().then((res) => {
        if (res.success) {
          this.pasteupType = EnumToArray(res.data);
        }
      });
    },
    async querySheet(id) {
      const res = await crudWork.queryById(id);
      if (res.success) {
        this.form = res.data.content;
        if (this.form.state === "SAVED" || this.form.state === "DELETED") {
          this.$message({
            message: "请先审核单据",
            type: "warning",
            duration: 1500,
          });
          return;
        }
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
        };
        const printDataObj = JSON.parse(JSON.stringify(this.form));
        printTemplate.formings = JSON.parse(JSON.stringify(this.form.formings)); // 成型
        if (printTemplate.formings.length == 0) {
          printTemplate.formings[0] = {};
          printTemplate.formings[0].index = "";
          printTemplate.formings[0].processName = "";
          printTemplate.formings[0].number = "";
          printTemplate.formings[0].loss = "";
        } else {
          printTemplate.formings.forEach((res, index) => {
            res.index = index + 1;
          });
        }

        // 工序
        this.form.processFlow.map((item) => {
          printTemplate.processFlow.push({ processFlow: item });
        });
        printTemplate.processFlow.push({
          processFlow: this.form.formProcessFlow,
        });
        this.form.materials.map((item) => {
          delete item.partObj;
        });
        printTemplate.materials = JSON.parse(
          JSON.stringify(this.form.materials)
        ); // 物料
        for (const i in printDataObj.parts) {
          const item = printDataObj.parts[i] || "";
          // 印前
          item.prepressDtos.map((it) => {
            it.partName = item.name || "";
            it.plateDesc = item.plateDesc || "";
            it.remark = item.prepressRemark || "";
            this.pasteupType.forEach((res) => {
              if (item.pasteupType === res.value) {
                it.pasteupType = res.label || "";
              }
            });
            printTemplate.prepress.push(it);
          });
          // 裁切
          printTemplate.cut.push({
            name: item.name || "",
            paper: item.paper || "",
            materialSpec: item.materialSpec || "",
            materialNumber: item.materialNumber || "",
            openNumber: item.openNumber || "",
            materialLength: item.materialLength || "",
            materialWidth: item.materialWidth || "",
            print_number: item.print_number || "",
            cuttingRemark: item.cuttingRemark || "",
            remark: item.cuttingRemark || "",
            printNumber: item.printNumber || "",
          });
          // 印刷
          item.printDtos.map((it) => {
            delete it.machineObj;
            delete it.unionProcess;
            delete it.upObjs;
            delete it.currentMachines;
            it.partName = item.name || "";
            it.remark = item.printRemark || "";
            it.backC = JSON.stringify([...it.backC]) || "";
            it.backSc = JSON.stringify([...it.backSc]) || "";
            it.frontC = JSON.stringify([...it.frontC]) || "";
            it.frontSc = JSON.stringify([...it.frontSc]) || "";
            printTemplate.print.push(it);
          });
          // 印后
          if (item.afterDtos.length == 0) {
            const it = {};
            it.partName = item.name || "";
            it.goldCodesList = item.goldCodesList || "";
            it.dieCode = item.dieCode || "";
            it.processName = item.processName || "";
            it.loss = item.loss || "";
            it.size = item.size || "";
            it.number = item.number || "";
            printTemplate.after.push(it);
          } else {
            item.afterDtos.map((it) => {
              it.partName = item.name || "";
              it.goldCodesList = item.goldCodesList || "";
              it.dieCode = item.dieCode || "";
              printTemplate.after.push(it);
            });
          }
          // 瓦楞
          if (item.corrugationDetails.length == 0) {
            const it = {};
            it.sort = item.sort || "";
            it.usedKg = item.usedKg || "";
            it.type = item.type || "";
            it.materialName = item.materialName || "";
            it.recipe = item.recipe || "";
            it.shrinkageThan = item.shrinkageThan || "";
            it.size = item.size || "";
            it.kg = item.kg || "";
            printTemplate.corrugationDetails.push(it);
          } else {
            item.corrugationDetails.map((it) => {
              const itt = JSON.parse(JSON.stringify(it));
              itt.kg = it.usedKg;
              printTemplate.corrugationDetails.push(itt);
            });
          }
          printDataObj.corrugationNumber = item.corrugationNumber || "";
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
        const templateId = "b126f428713c41d2819ccb767ddd22ce";
        const obj = [];
        obj.push(printTemplate.main);
        obj.push(printTemplate.prepress);
        obj.push(printTemplate.cut);
        obj.push(printTemplate.print);
        obj.push(printTemplate.after);
        obj.push(printTemplate.formings);
        obj.push(printTemplate.processFlow);
        obj.push(printTemplate.materials);
        obj.push(printTemplate.corrugationDetails);

        print(templateId, obj, "much");
        // const params = {
        //   templateId: templateId,
        //   json: JSON.stringify(obj),
        //   format: 'html',
        //   inline: true
        // }
        // previewForm(params)
        //   .then((res) => {
        //     const iframe = document.createElement('iframe')
        //     iframe.style.display = 'none'
        //     document.body.appendChild(iframe)
        //     const doc = iframe.contentWindow.document
        //     doc.write(res.data)
        //     doc.close()
        //     iframe.contentWindow.print()
        //   })
        //   .catch(() => { })
      }
    },
    // 打印
    printList() {
      if (this.tableSelected.length == 0) {
        this.$message.warning("未选择");
        return;
      }
      if (this.tableSelected.length !== 1) {
        this.$message.warning("只能选择一条数据");
        return;
      }
      this.querySheet(this.tableSelected[0]);
    },
    // 最大化
    // formRestore(data) {
    //   orderCacheAddCache(data.code);
    //   switch (data.formType) {
    //     case 0:
    //       this.crud.toEdit(data);
    //       break;
    //     case 1:
    //       this.$refs.cForm.openDialog(data.formData);
    //       break;
    //     default:
    //       this.$refs.bForm.openDialog(data.formData);
    //   }
    // },
    // 关闭
    async formClose(data) {
      orderCacheDeleteCache(data.code);
      this.currentFormList = this.currentFormList.filter(
        (item) => item.id !== data.id
      );
      this.getTableData();
      await this.exChange(this.rowData, this.expandedRowsData);
    },
    // 最小化
    async tinyFormId(data) {
      const findIndex = this.currentFormList.findIndex(
        (item) => item.id === data.id
      );
      if (findIndex < 0) {
        this.currentFormList.push(data);
      }
      this.editCube();
      await this.exChange(this.rowData, this.expandedRowsData);
      console.log("最小化", this.currentFormList);
    },

    editCube() {
      const mianW = document.querySelector(".app-main").clientWidth - 40;
      const rst = Math.ceil((this.currentFormList.length * 210) / mianW);
      const ele = document.querySelector(".form_list_con");
      ele.style.height = (28 + 5) * rst + "px";
    },

    rejectReason(id) {
      this.$prompt("请输入原因", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
      })
        .then((res) => {
          this.reject(id, res.value);
          this.exChange(this.rowData, this.expandedRowsData);
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "驳回取消",
          });
        });
    },

    reject(id, reason) {
      crudWork.reject(id, reason).then((res) => {
        if (res.success) {
          this.$message.success("操作成功！");
          this.getTableData();
        }
      });
    },

    // 获取未同步数量
    async getSyncWorkNumber() {
      const res = await crudWork.syncWorkNumber();
      if (res.success) this.synTxt = "：" + res.data.content;
    },

    // erp同步
    synErpPort() {
      this.synLoading = true;
      this.ediGetArr.forEach((item) => {
        // 代表立即调用
        if (item.triggerNode === "SYNC") {
          request({
            url: `${item.url}`,
            method: "get",
          })
            .then((res) => {
              if (res.success) {
                this.erpMsg = res.data.content;
                this.showErpMsg = true;
                this.getTableData();
                this.synLoading = false;
                this.ediGetArr.forEach((item) => {
                  // 代表立即调用
                  if (item.triggerNode === "SELECT") {
                    request({
                      url: `${item.url}`,
                      method: "get",
                    }).then((r) => {
                      if (r.success) {
                        this.synTxt = "：" + r.data.content;
                      }
                    });
                  }
                });
              } else {
                this.synLoading = false;
              }
            })
            .catch((err) => {
              console.log(err);
              this.synLoading = false;
            });
        }
      });
    },

    openCostForm(row) {
      console.log(row);
      // if (row.state !== "FINISHED") {
      //   this.$message({
      //     message: "工单全部完成后才能进行成本核算",
      //     type: "warning",
      //   });
      //   return;
      // }
      if (row.isUnion) {
        this.$message({
          message: "合版暂不支持成本核算",
          type: "warning",
        });
      } else {
        this.$refs.costForm.openDialog(row.id, row.state);
      }
    },

    async openPressSheet(id) {
      this.jumpRoute(
        "BomWorkOrderDetails",
        { id },
        {
          isBom: false,
        }
      );
    },
    // 表格勾选
    tableSelectedChange(selection) {
      console.log(selection);
      this.tableSelected = selection.map((ele) => ele.id);

      this.printLists = selection;
    },

    // 保存排序
    saveSort() {
      this.crud.data.forEach((item, idx) => (item.sort = idx));
      crudWork.saveSort({
        page: this.crud.page.current,
        works: this.crud.data,
      });
    },
    // 任务锁定
    async taskLock() {
      const res = await crudWork.lock(this.tableSelected);
      if (res.success) {
        this.$message({
          message: "操作成功",
          type: "success",
          duration: 1500,
        });
        this.getTableData();
      }
    },

    // 批量提交
    async submit() {
      this.submitLoading = true;
      const res = await crudWork.submits(this.tableSelected);
      if (res.success) {
        this.$message({
          message: "提交成功",
          type: "success",
          duration: 1500,
        });
        this.getTableData();
        this.submitLoading = false;
      } else {
        this.submitLoading = false;
      }
    },

    //  取消锁定
    async unTaskLock() {
      const res = await crudWork.unlock(this.tableSelected);
      if (res.success) {
        this.$message({
          message: "操作成功",
          type: "success",
          duration: 1500,
        });
        this.getTableData();
      }
    },

    sortChange(val) {
      if (val === 0) {
        this.crud.query.orderBySort = true;
        this.crud.query.orderByDeliveryTime = undefined;
      } else {
        this.crud.query.orderBySort = undefined;
        this.crud.query.orderByDeliveryTime = true;
      }
      this.crud.toQuery();
    },

    // 表格拖拽排序
    rowDrop() {
      const tbody = this.$refs.table.$el.querySelectorAll(
        ".el-table__body-wrapper > table > tbody"
      )[0];
      const _this = this;
      Sortable.create(tbody, {
        onEnd({ newIndex, oldIndex }) {
          const currRow = _this.crud.data.splice(oldIndex, 1)[0];
          _this.crud.data.splice(newIndex, 0, currRow);
          // 重新给索引
          _this.crud.data.forEach((ele, index) => {
            _this.$set(ele, "index", index);
          });
        },
      });
    },

    async exChange(row, expandedRows) {
      console.log(expandedRows, this.crud.query);
      this.expandData = [];
      if (expandedRows.length) {
        this.expands = [];
        if (row) {
          this.expands.push(row.id);
        }
      } else {
        this.expands = [];
      }
      this.rowData = row;
      this.expandedRowsData = expandedRows;
      this.getSplitChildren({
        workId: row.id,
        childStates: this.crud.query.childStates,
      });
      this.workSplitDesc = row.workSplitDesc;
    },

    async getSplitChildren(data) {
      if (!data.workId) return;
      const res = await crudWork.splitChildren(data);
      this.expandData = res.data.content;
    },

    shutDown(form) {
      this.stopLoading = true;
      crudWork.shut(form.workId || form.workUnionId).then((res) => {
        if (res.success) {
          this.stopLoading = false;
          this.$message.success("操作成功！");
          this.sheetFinishCaseVisible = false;
          this.unionSheetFinishCaseVisible = false;
          this.getTableData();
        }
      });
    },

    sheetClose() {
      this.sheetFinishCaseVisible = false;
    },
    unionSheetClose() {
      this.unionSheetFinishCaseVisible = false;
    },
    remarkClose() {
      this.remarkCaseVisible = false;
    },
    async handleFinshRemark() {
      if (!this.finishRemark) {
        this.$message.warning("请填写备注信息");
        return;
      }
      const result = await crudWork.saveFinishRemark(
        this.finishRemark,
        this.finishRemarkWorkId
      );
      if (result.success) {
        this.$message.success("操作成功！");
        this.finishRemark = "";
        this.finishRemarkWorkId = "";
        this.remarkCaseVisible = false;
      }
    },

    async finishSheet() {
      const validate = await this.$refs["dialogForm"].validate();
      if (!validate && this.isJD) {
        return;
      }
      this.completeLoading = true;
      const res = await crudWork.finish(this.sheetForm);
      if (res.success) {
        this.completeLoading = false;
        this.$message.success("操作成功！");
        this.sheetFinishCaseVisible = false;
        this.getTableData();
        this.ediGetArr.forEach((item) => {
          if (item.triggerNode === "FINISH") {
            const params = {
              warehouseCode: this.sheetForm.key,
              locationCode: this.sheetForm.code,
              num: this.sheetForm.theFinishNum,
              code: this.sheetForm.workCode,
            };
            request({
              url: `${item.url}`,
              method: "get",
              params,
            }).then((res) => {
              if (res.success) {
                console.log(res);
              }
            });
          }
        });
        this.exChange(this.rowData, this.expandedRowsData);
      } else {
        this.completeLoading = false;
      }
    },

    finishUnionSheet() {
      crudWork.unionFinish(this.unionForm).then((res) => {
        if (res.success) {
          this.$message.success("操作成功！");
          this.unionSheetFinishCaseVisible = false;
          this.getTableData();
        }
      });
    },

    // 编辑合版
    editUnion(row) {
      this.jumpRoute("UWorkOrderDetails", {
        id: row.id,
        businessType: row.businessType,
      });
    },

    // 新增合版
    addNewCombined() {
      if (this.allSelectedIds.length < 2) {
        this.$message.warning("请选择两个以上工单进行合版！");
        return;
      }
      this.jumpRoute(
        "UWorkOrderDetails",
        { id: null },
        {
          tableSelected: this.allSelectedIds,
        }
      );
    },

    // 跳转全景
    toFullView(id) {
      const text = this.$router.resolve({
        path: "/fullview",
        query: {
          id,
        },
      });
      // 打开一个新的页面
      window.open(text.href, "_blank");
    },

    // 完成
    getFinishSheetDetail(row) {
      crudWork.queryPrcState(row.id).then((res) => {
        if (res.success) {
          if (res.data.content) {
            this.$confirm(res.data.content, "提示", {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning",
            })
              .then(() => {
                this.exChange(this.rowData, this.expandedRowsData);
                if (row.isUnion) {
                  crudWork.finishUnionSheet(row.id).then((res) => {
                    if (res.success) {
                      console.log(1, res);
                      this.unionForm = res.data.content;
                      this.unionSheetFinishCaseVisible = true;
                      if (res.data.content.expire) {
                        this.expire = true;
                      }
                    }
                  });
                } else {
                  crudWork.finishSheet(row.id).then((res) => {
                    if (res.success) {
                      console.log(2, res);
                      this.sheetForm = res.data.content;
                      this.sheetFinishCaseVisible = true;
                      if (res.data.content.expire) {
                        this.expire = true;
                      }
                    }
                  });
                }
              })
              .catch(() => {
                this.$message({
                  type: "info",
                  message: "已取消",
                });
              });
          } else {
            if (row.isUnion) {
              crudWork.finishUnionSheet(row.id).then((res) => {
                if (res.success) {
                  console.log(3, res);
                  this.unionForm = res.data.content;
                  this.unionSheetFinishCaseVisible = true;
                  if (res.data.content.expire) {
                    this.expire = true;
                  }
                }
              });
            } else {
              crudWork.finishSheet(row.id).then((res) => {
                if (res.success) {
                  console.log(4, res);
                  if (res.data.content.expire) {
                    this.expire = true;
                  }
                  this.sheetForm = res.data.content;
                  this.sheetFinishCaseVisible = true;
                }
              });
            }
          }
        }
      });
    },

    // 提交
    async submitSheet(id, row) {
      if (row.submitLoading) return;
      row.submitLoading = true;
      try {
        const res = await crudWork.submitSheet(id);
        if (res.success) {
          this.$message.success("提交成功！");
          this.getTableData();
          this.exChange(this.rowData, this.expandedRowsData);
        }
      } finally {
        row.submitLoading = false;
      }
    },
    // 拆分
    splitSheet(row, flag) {
      if (flag) {
        this.splitFormData = row;
        this.showSplitForm = true;
      } else {
        crudWork.sheetSplit(row.tableData).then((res) => {
          if (res.success) {
            this.$message.success("拆分成功！");
            this.showSplitForm = false;
            this.getTableData();
          }
        });
      }
    },
    // 分批发货
    async deliverClick(row, flag) {
      if (flag) {
        const res = await crudWork.workDeliver(row.id);
        this.deliverFormData = res.data.content;
        this.showDeliverForm = true;
      } else {
        try {
          const res = await crudWork.partialShipment(row);
          if (res.success) {
            this.$message.success("分批发货成功！");
            this.getTableData();
            await this.exChange(this.rowData, this.expandedRowsData);
          }
        } catch (error) {
          console.log(error, "###3");
        }
      }
    },
    // 外协
    async getOutDetail(id) {
      console.log(id);
      const res = await crudWork.getOutDetail(id);
      if (res.success) {
        this.outDetail = res.data.content;
        this.showOutDetail = true;
      }
    },

    // 工单导入 - 自定义上传
    importWorkUpload(content) {
      const params = new FormData()
      params.append('file', content.file)
      request({
        url: '/mes/work/import',
        method: 'post',
        data: params,
      })
        .then((res) => {
          if (res.code === 20002) {
            // 部分失败，下载失败数据Excel
            request({
              url: '/mes/work/import/failExcel',
              method: 'post',
              responseType: 'blob'
            }).then((res2) => {
              downloadFile(res2, '工单导入失败数据', 'xlsx')
              this.importLoading = false
              this.getTableData(this.pager)
            })
          }
          if (res.code === 20000) {
            this.$message.success('导入成功！')
            this.fileList = []
            this.importLoading = false
            this.getTableData(this.pager)
          }
        })
        .catch((err) => {
          console.log(err, 'err')
          this.importLoading = false
        })
    },
    // 工单导入 - 上传前校验格式
    beforeImportUpload(file) {
      this.importLoading = true
      const ext = file.name.split('.')
      if (ext[ext.length - 1] === 'xls' || ext[ext.length - 1] === 'xlsx') {
        return file
      } else {
        this.$message.error('上传文件只能是 xls/xlsx 格式!')
        this.importLoading = false
        return false
      }
    },
    // 工单导入 - 上传失败
    importUploadError(error) {
      if (error) {
        setTimeout(() => {
          this.importLoading = false
          this.$message.error('导入发生未知错误，请稍后重试')
        }, 300)
      }
    },

    getTableColumn() {
      crudWork.tableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content; //.filter(item=>item.field !== 'a');
        }
      });
    },
    // 展开子工单table列
    getTableColumn2() {
      crudWork.tableColumn2().then((res) => {
        if (res.success) {
          this.tableColumn2 = res.data.content;
        }
      });
    },
    returnTableWidth(val) {
      const res = this.tableColumn.filter((item) => item.field === val)[0];
      if (res.width) {
        return res.width;
      } else {
        return 100;
      }
    },
    // 缓存
    async handleCache() {
      this.cacheLoading = true;
      const res = await crudWork.cacheWork();
      if (res.success) {
        this.$message({
          message: "缓存成功",
          type: "success",
        });
      } else {
        this.$message({
          message: "缓存失败",
          type: "warning",
        });
      }
      this.cacheLoading = false;
    },
    handleDownload() {
      // 导出（使用当前查询条件，忽略分页）
      this.downLoading = true;
      let params = Object.assign({}, this.formData);
      if (this.$refs["searchForm"]) {
        if (
          this.$refs["searchForm"].query.customerId ||
          this.$refs["searchForm"].query.cusName
        ) {
          params = Object.assign({}, params, this.$refs["searchForm"].query);
        }
      }
      params = this.removeEmptyValues(params);
      delete params.dateType;
      download("/mes/work/download", params)
        .then((result) => {
          downloadFile(result, "工单数据", "xlsx");
          this.downLoading = false;
        })
        .catch(() => {
          this.downLoading = false;
        });
    },
    // 对接 erp同步
    abutmentEdi() {
      crudWork.getApis().then((res) => {
        this.ediGetArr = res.data.content;
        console.log(this.ediGetArr);
        this.ediGetArr.forEach((item) => {
          // 代表立即调用
          if (item.triggerNode === "SELECT") {
            request({
              url: `${item.url}`,
              method: "get",
            }).then((res) => {
              if (res.success) {
                this.synTxt = "：" + res.data.content;
              }
            });
          }
        });
      });
    },
    // 仓库名
    getWarehouse() {
      warehouseCombo("成品").then((res) => {
        this.warehouse = res.data.content;
      });
    },
    // 物料库位
    getLocation() {
      locationCombo().then((res) => {
        this.location = res.data.content;
      });
    },
    handlBatchFinishDisabled() {
      //只有提交状态数据可操作   普通工单和合版工单不能一起操作
      let flag = false;
      if (this.printLists.length < 1) {
        flag = true;
      } else if (
        this.printLists.find((item) => item.state !== "SUBMITTED") !== undefined
      ) {
        flag = true;
      } else if (
        this.printLists.find((item) => item.isUnion) !== undefined &&
        this.printLists.find((item) => !item.isUnion) !== undefined
      ) {
        flag = true;
      }
      return flag;
    },
    handlBatchFinish() {
      console.log(this.printLists,'printLists')
      this.$refs.batchFinish.getTable();
    },
    accessory(row) {
      //查看订单附件  只读状态写死
      this.$layer.iframe({
        content: {
          content: AccessoryUpload,
          parent: this,
          data: {
            orderId: row.orderId,
            orderState: "REVIEWED",
            moduleType: "order",
          },
        },
        area: defaultWindowSize(),
        title: "附件管理",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: false,
        resize: true,
      });
    },
    // 根据工单号生产二维码
    generateQRCode(row, qrcodeRef) {
      if (qrcodeRef && row.code && row.id) {
        const dbName = window.sessionStorage.getItem("dbName");
        let url = `${window.productionSchedulePaht}pages/productionProcessDetails/index/?dbName=${dbName}&workId=${row.id}`;
        console.log(url, "url");
        // 清空之前的二维码
        qrcodeRef.innerHTML = "";
        //生产条码使用code|id 生产进程使用
        new QRCode(qrcodeRef, {
          text: url,
          width: 150,
          height: 150,
          colorDark: "#000000",
          colorLight: "#ffffff",
          correctLevel: QRCode.CorrectLevel.H,
        });
      }
    },
  },
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
</style>

<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
  align-items: center;
}
.unfoldColumn ::v-deep .comp_btn {
  top: -25px;
  border: none;
}
.btn_option {
  justify-content: space-between;
}

.form_list_con {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;

  .float_box {
    // position: absolute;
    height: 28px;
    flex-shrink: 0;
    line-height: 20px;
    // display: inline-flex;
    width: 200px;
    box-shadow: 3px 3px 5px #666;
    background: #f0fafe;
    bottom: 4px;
    border-radius: 2px;
    justify-content: space-between;
    margin-left: 10px;

    .tit {
      padding: 4px 6px;
      color: #666;
      font-size: 14px;
    }

    .btn {
      width: 40px;
      margin-right: 15px;
      justify-content: space-between;
      align-items: center;

      i {
        &:hover {
          color: rgb(39, 123, 233);
          cursor: pointer;
        }
      }
    }
  }
}

.curd_type_list_item {
  cursor: pointer;
  align-items: flex-start;
  height: 28px;
  line-height: 28px;
  &:hover {
    background-color: #f0f1f1;
  }
}
</style>
