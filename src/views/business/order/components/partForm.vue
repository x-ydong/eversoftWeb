<template>
  <div style="padding: 10px; width: 100%">
    <div id="part_tabs_box" class="part_tabs_box">
      <el-tabs
        v-model="activeTabVal"
        closable
        type="card"
        @tab-remove="removeTab"
        @tab-click="clickTab"
      >
        <el-tab-pane
          v-for="(item, index) in parts"
          :key="index"
          :label="item.name"
          :name="item.id"
        />
      </el-tabs>
      <div class="tabs_option">
        <!-- 按钮新增 -->
        <el-popover
          style="margin-right: 10px"
          v-model="popoverVisible"
          placement="bottom"
          width="auto"
          trigger="click"
          @show="showAddPart"
        >
          <ul class="add_popper">
            <li
              v-for="(item, index) in prodModel.parts"
              :key="index"
              :class="{ part_checked: item.selected }"
              @click="partCheck(item)"
            >
              {{ item.name }}
            </li>
          </ul>
          <div class="add_popper_btn_box">
            <el-button size="mini" class="add_popper_btn" @click="sureAddPart">
              确定
            </el-button>
          </div>
          <el-button
            style="line-height: normal"
            slot="reference"
            type="success"
            size="mini"
            icon="el-icon-plus"
            >添加</el-button
          >
        </el-popover>
        <!-- <el-button
          type="success"
          size="mini"
          icon="el-icon-plus"
          @click="addNewPart"
          >添加</el-button
        > -->
        <el-button
          type="primary"
          size="mini"
          icon="el-icon-copy-document"
          @click="partCopy"
          >复制
        </el-button>
        <el-button
          type="primary"
          size="mini"
          icon="el-icon-circle-check"
          :disabled="!postData.canSave || parts.length == 0"
          @click="save"
          :loading="loading"
          >保存
        </el-button>

        <el-button
          type="primary"
          size="mini"
          icon="el-icon-edit"
          @click="columnConfig"
          >编辑列
        </el-button>

        <el-button
          type="primary"
          size="mini"
          icon="el-icon-upload"
          @click="uploadFile"
          >上传
        </el-button>
        <el-dropdown
          placement="bottom-start"
          style="margin: 0 0 0 10px"
          @command="handleCommand"
        >
          <el-button type="primary" size="mini" style="height: 31px">
            新增
            <i class="el-icon-arrow-down el-icon--right" />
          </el-button>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item
              v-for="(item, index) in headButtonList"
              :key="index"
              :command="item"
              v-text="item.label"
              >生产领料出库</el-dropdown-item
            >
          </el-dropdown-menu>
        </el-dropdown>

        <uploadForm ref="fileform" :work-sheet="workSheet" />
      </div>
    </div>

    <div>
      <el-form
        ref="form"
        :model="currentPart"
        label-width="83px"
        inline
        :rules="rules"
        style="width: 96%; margin: 15px auto 0"
      >
        <el-form-item label="部件名称">
          <el-autocomplete
            v-model="currentPart.name"
            clearable
            style="width: 160px"
            size="mini"
            :fetch-suggestions="initDatas"
            @select="partNameSelectChange"
          />
        </el-form-item>
        <el-form-item label="拼版策略">
          <el-select
            v-model="currentPart.pasteupType"
            placeholder="请选择"
            size="mini"
            clearable
            style="width: 160px"
            @visible-change="queryPasteupType"
            @clear="pasteupTypeClear"
            @change="strategy(currentPart.pasteupType)"
          >
            <el-option
              v-for="item in pasteupTypes"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="数量" label-width="55px">
          <el-input
            v-model="currentPart.number"
            type="number"
            size="mini"
            style="width: 140px"
          />
        </el-form-item>
        <el-form-item label="印机" label-width="50px">
          <el-select
            v-model="currentPart.machineItem"
            clearable
            placeholder="请选择"
            size="mini"
            value-key="name"
            style="width: 160px"
            @visible-change="queryMachine"
          >
            <el-option
              v-for="(ele, idxs) in currentMachines"
              :key="idxs"
              :label="ele.name"
              :value="ele"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="制版方式">
          <el-select
            v-model="currentPart.plateItem"
            placeholder="请选择"
            size="mini"
            clearable
            value-key="name"
            style="width: 160px"
            @visible-change="queryPlateType"
          >
            <el-option
              v-for="item in plateType"
              :key="item.id"
              :label="item.name"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="部件用纸">
          <el-select
            v-model="currentPart.paperItem"
            placeholder="请选择"
            size="mini"
            filterable
            clearable
            value-key="label"
            style="width: 160px"
            @visible-change="queryCutPaperType"
            @change="paperChange"
          >
            <el-option
              v-for="(item, index) in currentPartPapers"
              :key="index"
              :label="item.label"
              :value="item"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="部件尺寸" label-width="80px">
          <div style="display: flex">
            <el-input
              v-model="currentPart.length"
              type="number"
              size="mini"
              style="width: 160px"
            >
              <span slot="suffix"> mm </span>
            </el-input>
            <span style="width: 20px; text-align: center"> × </span>
            <el-input
              v-model="currentPart.width"
              type="number"
              size="mini"
              style="width: 160px"
            >
              <span slot="suffix"> mm </span>
            </el-input>
          </div>
        </el-form-item>

        <el-form-item label="开数">
          <el-input
            v-model="currentPart.openNumber"
            type="number"
            size="mini"
            style="width: 160px"
            @dblclick.native="openSelect = true"
          />
        </el-form-item>

        <el-form-item label="开料尺寸" label-width="80px">
          <div style="display: flex">
            <el-input
              v-model="currentPart.materialLength"
              type="number"
              size="mini"
              style="width: 160px"
            >
              <span slot="suffix"> mm </span>
            </el-input>
            <span style="width: 20px; text-align: center"> × </span>
            <el-input
              v-model="currentPart.materialWidth"
              type="number"
              size="mini"
              style="width: 160px"
            >
              <span slot="suffix"> mm </span>
            </el-input>
          </div>
        </el-form-item>
        <el-form-item label="联拼数">
          <el-input
            v-model="currentPart.comboNumber"
            type="number"
            size="mini"
            style="width: 160px"
          />
        </el-form-item>
        <el-form-item v-if="pageNumDisable" label="页数" prop="page">
          <el-input
            v-model="currentPart.page"
            type="number"
            onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
            onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
            oninput="if(value.length>9)value=value.slice(0,9)"
            size="mini"
            style="width: 160px"
          />
        </el-form-item>
        <el-form-item label="刀模名称">
          <el-input
            v-model="currentPart.dieName"
            size="mini"
            style="width: 160px"
            @click.native="openDieSelector"
          />
        </el-form-item>
        <el-form-item label="刀模编号">
          <el-input
            v-model="currentPart.dieCode"
            size="mini"
            style="width: 160px"
            readonly
          />
        </el-form-item>
        <el-form-item label="拉规" label-width="52px">
          <el-select
            v-model="currentPart.pullGauge"
            placeholder="请选择"
            multiple
            style="width: 160px"
          >
            <el-option
              v-for="item in pullGaugeList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="正版号">
          <el-input
            v-model="currentPart.frontArchiveCodes"
            readonly
            size="mini"
            style="width: 380px"
          >
            <span slot="suffix">
              <i
                style="color: #666; line-height: 22px"
                class="el-icon-edit el-input__icon"
                @click="addArchiveDialog(2, 1)"
              />
              <i
                class="el-icon-search"
                style="cursor: pointer; line-height: 22px; padding-left: 5px"
                @click="openArchiveDialog({ type: 1 }, 2)"
              />
              <i
                class="el-icon-close"
                style="cursor: pointer; line-height: 22px; padding-left: 5px"
                @click="clearFrontArchiveCodes"
              />
            </span>
          </el-input>
        </el-form-item>
        <el-form-item label="背版号">
          <el-input
            v-model="currentPart.backArchiveCodes"
            readonly
            size="mini"
            style="width: 380px"
          >
            <span slot="suffix">
              <i
                style="color: #666; line-height: 22px"
                class="el-icon-edit el-input__icon"
                @click="addArchiveDialog(3, 1)"
              />
              <i
                class="el-icon-search"
                style="cursor: pointer; line-height: 22px; padding-left: 5px"
                @click="openArchiveDialog({ type: 1 }, 3)"
              />
              <i
                class="el-icon-close"
                style="cursor: pointer; line-height: 22px; padding-left: 5px"
                @click="clearBackArchiveCodes"
              />
            </span>
          </el-input>
        </el-form-item>

        <el-row type="flex">
          <el-form-item label="正面印色">
            <div id="color_Select">
              <el-select
                v-model="currentPart.frontC"
                multiple
                placeholder="请选择"
                size="mini"
                clearable
                style="width: 220px"
                :disabled="noPrint"
                @change="colorSelect($event, currentPart)"
              >
                <span
                  class="print_color_slt"
                  @click="frontCselectAll(currentPart)"
                  >全选
                </span>
                <el-option
                  v-for="item in colours"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>

              <el-tooltip
                effect="dark"
                :content="
                  currentPart.frontSc ? currentPart.frontSc.join(',') : ''
                "
                placement="top"
              >
                <el-select
                  v-model="currentPart.frontSc"
                  placeholder="请选择"
                  size="mini"
                  multiple
                  clearable
                  default-first-option
                  style="width: 500px"
                  :disabled="noPrint"
                  @visible-change="initAfterFilterSpcColors"
                  @change="colorSelect($event, currentPart)"
                >
                  <!-- @visible-change="getSpecialColor" -->
                  <div>
                    <el-input
                      v-model.trim="newSpcColor"
                      size="mini"
                      type="text"
                      style="margin: 0 20px; width: 82%"
                      @keyup.enter.native="addOption(currentPart, 'frontSc')"
                      @input="spcColorQuery"
                    >
                      <i
                        slot="suffix"
                        class="el-icon-check select_input_icon"
                        @click="addOption(currentPart, 'frontSc')"
                      />
                    </el-input>
                  </div>
                  <el-option
                    :label="colorPointTxt"
                    value="none"
                    disabled
                    :class="{ color_repeat: colorRepeat }"
                  />
                  <el-option
                    v-for="ele in spcColors"
                    :key="ele.id"
                    :label="ele.name"
                    :value="ele.name"
                  />
                </el-select>
              </el-tooltip>
            </div>
          </el-form-item>
        </el-row>
        <el-row>
          <el-form-item label="反面印色">
            <div id="color_Select">
              <el-select
                v-model="currentPart.backC"
                multiple
                clearable
                placeholder="请选择"
                size="mini"
                style="width: 220px"
                :disabled="onePrint"
                @change="colorSelect($event, currentPart)"
              >
                <span
                  class="print_color_slt"
                  @click="backCselectAll(currentPart)"
                  >全选
                </span>
                <el-option
                  v-for="item in colours"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>

              <el-tooltip
                effect="dark"
                :content="
                  currentPart.backSc ? currentPart.backSc.join(',') : ''
                "
                placement="top"
              >
                <el-select
                  v-model="currentPart.backSc"
                  placeholder="请选择"
                  multiple
                  clearable
                  size="mini"
                  style="width: 500px"
                  :disabled="onePrint"
                  @visible-change="initAfterFilterSpcColors"
                  @change="colorSelect($event, currentPart)"
                >
                  <div>
                    <el-input
                      v-model.trim="newSpcColor"
                      size="mini"
                      type="text"
                      style="margin: 0 20px; width: 82%"
                      @keyup.enter.native="addOption(currentPart, 'backSc')"
                      @input="spcColorQuery"
                    >
                      <i
                        slot="suffix"
                        class="el-icon-check select_input_icon"
                        @click="addOption(currentPart, 'backSc')"
                      />
                    </el-input>
                  </div>
                  <el-option
                    :label="colorPointTxt"
                    value="none"
                    disabled
                    :class="{ color_repeat: colorRepeat }"
                  />
                  <el-option
                    v-for="ele in spcColors"
                    :key="ele.id"
                    :label="ele.name"
                    :value="ele.name"
                  />
                </el-select>
              </el-tooltip>
            </div>
          </el-form-item>
        </el-row>
        <el-row type="flex">
          <el-form-item label="印前工艺">
            <div
              class="procs_box"
              @click="openProcessDialog(currentPart.workPrepress, 'PREPRESS')"
            >
              {{
                currentPart.workPrepress
                  ? currentPart.workPrepress
                      .map((item) => item.processName)
                      .join(" --> ")
                  : "暂无工艺,单击选择"
              }}
            </div>
          </el-form-item>
        </el-row>
        <el-row type="flex">
          <el-form-item label="印后工艺">
            <div
              class="procs_box"
              @click="openProcessDialog(currentPart.workAfter, 'POSTPRINT')"
            >
              {{
                currentPart.workAfter
                  ? currentPart.workAfter
                      .map((item) => item.processName)
                      .join(" --> ")
                  : "暂无工艺,单击选择"
              }}
            </div>
          </el-form-item>
        </el-row>
        <el-row type="flex">
          <el-form-item label="成型工艺">
            <div
              class="procs_box"
              @click="openProcessDialog(currentPart.workForming, 'FORMING')"
            >
              {{
                currentPart.workForming
                  ? currentPart.workForming
                      .map((item) => item.processName)
                      .join(" --> ")
                  : "暂无工艺,单击选择"
              }}
            </div>
          </el-form-item>
        </el-row>
        <el-row type="flex">
          <el-form-item label="部件备注">
            <el-input
              v-model="currentPart.partRemark"
              type="textarea"
              size="mini"
              style="width: 857px"
            />
          </el-form-item>
        </el-row>
        <el-row type="flex">
          <!-- 用料框 -->
          <div
            class="materials_box process_box"
            style="height: 180px; margin-bottom: 70px"
          >
            <div class="left_option">
              <label>用料</label>
              <i
                class="el-icon-circle-plus-outline option"
                @click="addMatrialItem"
              />
              <i
                class="el-icon-remove-outline option"
                @click="delMatrialItem"
              />
            </div>
            <div id="proc_table" class="process_table">
              <el-table
                id="table"
                ref="matTable"
                size="mini"
                stripe
                :data="currentPart.saleOrderMaterialDtoList"
                style="width: 100%"
                max-height="170px"
                height="170px"
                highlight-current-row
                @current-change="handleCurrentChange"
                @cell-click="cellClickMaterials"
              >
                <template v-for="(item, index) in materialsColumn">
                  <el-table-column
                    v-if="item.visible"
                    :key="index"
                    :prop="item.fieldName"
                    :label="item.label"
                    :width="item.width"
                    align="center"
                  >
                    <template slot-scope="scope">
                      <!-- 项目下拉 -->
                      <div v-if="item.fieldName === 'workMatrial'">
                        <el-select
                          v-model="scope.row.workMaterial"
                          clearable
                          size="mini"
                          placeholder=""
                        >
                          <el-option
                            v-for="ele in matType"
                            :key="ele.value"
                            :label="ele.label"
                            :value="ele.value"
                          />
                        </el-select>
                      </div>
                      <!-- 物料名称选择 -->
                      <div v-else-if="item.fieldName === 'materialName'">
                        <el-input
                          v-model="scope.row.materialName"
                          readonly
                          size="mini"
                          placeholder=""
                          @click.native="
                            openMaterialDialog(scope.row, scope.$index)
                          "
                        />
                      </div>
                      <!-- 备注 -->
                      <div
                        v-else-if="item.fieldName === 'remark'"
                        id="none_bg_bor_sel"
                      >
                        <el-input v-model="scope.row.remark" size="mini" />
                      </div>
                      <!-- 规格和单位考虑直接用div+span显示 -->
                      <div v-else id="none_bg_bor_sel">
                        <span>{{ scope.row[scope.column.property] }}</span>
                      </div>

                      <!-- 普通输入框 -->
                      <!-- <div v-else id="none_bg_bor_sel">
                        <el-input
                          v-model="scope.row[scope.column.property]"
                          :readonly="
                            (item.field === 'materialUnit' ||
                              item.field === 'materialSize' ||
                              item.filed === 'conversionUnit'
                            )
                          "
                          size="mini"
                        />
                      </div> -->
                    </template>
                  </el-table-column>
                </template>
              </el-table>
            </div>
          </div>
        </el-row>
      </el-form>
    </div>
    <dieSelector ref="dieser" />
    <el-dialog
      class="opensize-dialog"
      title="开法选择"
      append-to-body
      :visible.sync="openSelect"
      width="50%"
    >
      <openSize @receiveSize="receiveSize" />
    </el-dialog>
    <processSelector ref="prcstr" :mach-process-list="currentProcess" />
    <archiveSelect
      ref="archser"
      :customer-id="null"
      :isSelection="archiveIsSelect"
      :tableHeaderTtile="recordLocation"
    />
    <!-- 添加档案 -->
    <eForm
      :visible.sync="addArchiveDiag"
      @submit="getAddArchiveDialog"
      :eFormType="eFormType"
      :customerId="reviewDataEdit.customerId"
      :customers="dieCustomers"
      v-if="addArchiveDiag"
    />
    <!-- 底部按钮 -->
    <div
      class="buttons"
      v-if="
        parts.length > 0 &&
        parts.filter((item) => item.isNew || item.save == 'no').length < 1
      "
    >
      <el-button
        style="height: 50%; margin-top: 5px"
        type="primary"
        size="mini"
        :loading="sendEsokLoading"
        @click="sendEsko"
      >
        发送ESKO
      </el-button>
      <!-- 打印 -->
      <template-print
        :module-name="'ORDER_PART'"
        :print-template="printTemplate"
        :isChangeSub="true"
      />
      <!-- 发送 -->
      <!-- <el-button type="primary" @click="send">发送ESKO</el-button> -->
    </div>
    <el-dialog
      append-to-body
      :close-on-click-modal="false"
      :visible="matDialogVisible"
      width="1280px"
      :before-close="closeMatDialog"
      v-if="matDialogVisible"
    >
      <matDialog
        :multiple="false"
        :material-type="[workMaterial]"
        :work-type="'pricing'"
        @reception="reception"
      />
    </el-dialog>
  </div>
</template>

<script>
function isRepeat(arr) {
  var hash = {};
  for (var i in arr) {
    if (hash[arr[i]]) {
      return true;
    }
    // 不存在该元素，则赋值为true，可以赋任意值，相应的修改if判断条件即可
    hash[arr[i]] = true;
  }
  return false;
}
// 新部件
const newPart = {
  save: "no",
  id: "0",
  name: "新的部件",
  frontC: [],
  frontSc: [],
  backC: [],
  backSc: [],
};
import * as commonApi from "@/api/common";
import { Notification } from "element-ui";
import { numberToString } from "@/utils/index.js";
import matrialOption from "@/api/base/material";
import { savePlan, saleOrderMaterial } from "@/api/order";
import { queryById } from "@/api/base/workModel";
import dieSelector from "@/views/product/work/module/dieModelSelect";
import workOption from "@/api/production/workSheet";
import openSize from "@/components/OpenSize";
import crudWork from "@/api/production/work";
import { sendEsko } from "@/api/order";
import { queryAllMachine, deletepart } from "@/api/base/machine";
import processSelector from "@/components/processSelector";
import { EnumToArray, excuteResult } from "@/utils/common-function";
import TemplatePrint from "@/components/TemplatePrint";
import uploadForm from "./upload";
import axios from "axios";
import archiveSelect from "../../../product/work/module/archiveSelect.vue";
import eForm from "../../../product/work/module/eform.vue";
import { initData } from "@/api/data";
import { queryWorkMate } from "@/api/enum";
import materialSelect from "../../../product/work/module/materialSelect";
import columnEditor from "@/components/ColumnEditor2";
import { getProduct } from "@/api/system/sys";
import { findConfig } from "@/utils/configuration.js";
import ColumnConfig from "@/components/ColumnConfig";
import { iframeLocation } from "@/utils/index.js";
import matDialog from "@/components/material";
import bus from "@/utils/bus";
// 新部件
const newPartList = {
  id: "0",
  name: "新的部件",
};
// 用料
const material = {
  id: null,
  key: null,
  materialName: "",
  size: "",
  materialId: null,
  remark: "",
  unit: "",
  workMaterial: "",
};
export default {
  name: "PartDialog",
  components: {
    dieSelector,
    openSize,
    processSelector,
    uploadForm,
    archiveSelect,
    TemplatePrint,
    eForm,
    materialSelect,
    columnEditor,
    matDialog
  },
  props: {
    layerid: {
      // 自动注入的layerid
      type: String,
      default: "",
    },
    postData: {
      type: Object,
      default: () => {
        return {};
      },
    },
    reviewDataEdit: {
      type: Object,
      default: () => {
        return {};
      },
    },
    numbers: {
      type: String,
      default: 0,
    },
    activeName: {
      // 自动注入的layerid
      type: Number,
      default: "",
    },
  },
  data() {
    const pageCheck = (rule, value, callback) => {
      if (value % 2 === 1) {
        callback(new Error("请输入偶数!"));
      } else {
        callback();
      }
    };
    return {
      loading: false,
      // 新增专色
      newSpcColor: "",
      // 新增专色默认提示文字
      colorPointTxt: "输入添加新专色",
      colorRepeat: false,
      HYBRID_API: sessionStorage.getItem("HYBRID_API"),
      headButtonList: [
        {
          index: 1,
          title: "preflight",
          label: "预检文件",
        },
        {
          index: 2,
          title: "trap",
          label: "陷印完稿文件",
        },
        {
          index: 3,
          title: "report",
          label: "报告单文件",
        },
        {
          index: 4,
          title: "spell",
          label: "大版文件",
        },
      ],
      tabindex: 0,
      workSheet: {},
      rules: {
        page: [
          {
            validator: pageCheck,
            tigger: "blur",
          },
        ],
      },
      val: "",
      options: [],
      //   部件集合
      parts: [],
      //   当前激活的tab帮定值
      activeTabVal: "",
      //   当前激活的部件tab
      currentPart: {},
      tabIndex: 0,
      // 拼版集合
      pasteupTypes: [],
      // 当前部件印机类型集合
      currentMachines: [],
      // 制版集合
      plateType: [],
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
      // 专色
      spcColors: [],
      spcColorsCopy: [],
      customerId: "",
      // 成品数量
      number: "",
      // 开数选择
      openSelect: false,
      currentProcess: [],
      groupType: "",
      partNames: [],
      // 纸张
      currentPartPapers: [],
      modelId: null,
      pageNumDisable: true,
      sdId: null,
      modelParts: [],
      noPrint: true,
      onePrint: true,
      // 添加档案
      addArchiveDiag: false,
      archiveIsSelect: false,
      eFormType: 1,
      // 档案编号 1资料袋号 2正版号 3背版号
      recordLocation: "",
      dieCustomers: [],
      // 打印类型列表
      printList: [],
      // 拉规类型
      pullGaugeList: [
        {
          value: "0",
          label: "正拉规",
        },
        {
          value: "1",
          label: "反拉规",
        },
      ],
      // 打印数据
      printTemplate: {
        // 打印数据
        orderInfo: [],
        partsList: [],
        saleOrderMaterialDtoList: [],
        finishedProd: [],
      },
      sendEsokLoading: false,
      baseURL:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_PRINT_REPORT_API
          : window.PRINT_REPORT_API,
      // 物料项目类型
      matType: [],
      // 用料表格新增数据项自增id
      keys: null,
      // 传给子组件的项目类型--枚举
      workMaterial: null,
      // 用料中选择的部件纸张类型id
      materialTypeId: null,
      configurationArr: [],
      materialsColumn: [],
      // 用料--物料选择弹窗参数传输对象
      obj: {},
      // 存储删除的用料
      workMaterials: [],
      cellClickMaterialsId: "",
      material_sys_long: localStorage.getItem("原料尺寸生成规则长"),
      material_sys_width: localStorage.getItem("原料尺寸生成规则宽"),
      // 产品建模信息
      prodModel: {},
      // 是否显示产品建模列表
      popoverVisible: false,
      matDialogVisible: false,
      tableIndex: null
    };
  },
  watch: {
    postData: {
      handler: function (val) {
        console.log(val, "传入");
        if (val.list && val.list.length > 0) {
          if (val.list[this.tabindex].pasteupType === "NONE") {
            // 不印
            this.noPrint = true;
            this.onePrint = true;
          } else if (val.list[this.tabindex].pasteupType === "SINGLE") {
            // 单面印
            this.noPrint = false;
            this.onePrint = true;
          } else {
            this.noPrint = false;
            this.onePrint = false;
          }
        }
        this.parts = val.list;
        this.customerId = val.customerId;
        this.sdId = val.sdId;
        this.number =
          val.number; /*  保存时再把数量赋值到 每一个部件中。如果需求有变   */
        this.modelId = val.modelId;
        this.queryModel(val.modelId);
        this.activeDefaultTab();
        this.queryPasteupType();
        this.queryPlateType();
        this.queryMachine();
        this.queryCutPaperType();
      },
      deep: true,
      immediate: true,
    },
    colorRepeat: {
      handler(val) {
        val
          ? (this.colorPointTxt = "重复添加！")
          : (this.colorPointTxt = "输入添加专色");
      },
    },

    "currentPart.pasteupType": {
      handler(val) {
        if (val === "SINGLE") {
          this.currentPart.backC = [];
          this.currentPart.backSc = [];
        } else if (val === "UD_TURN" || val === "LR_TURN") {
          this.currentPart.backC = this.currentPart.frontC;
          this.currentPart.backSc = this.currentPart.frontSc;
        }
      },
    },

    "currentPart.frontC": {
      handler(val) {
        if (
          this.currentPart.pasteupType === "UD_TURN" ||
          this.currentPart.pasteupType === "LR_TURN"
        ) {
          this.currentPart.backC = val;
        }
      },
    },

    "currentPart.frontSc": {
      handler(val) {
        if (
          this.currentPart.pasteupType === "UD_TURN" ||
          this.currentPart.pasteupType === "LR_TURN"
        ) {
          this.currentPart.backSc = val;
        }
      },
    },

    "currentPart.backC": {
      handler(val) {
        if (
          this.currentPart.pasteupType === "UD_TURN" ||
          this.currentPart.pasteupType === "LR_TURN"
        ) {
          this.currentPart.frontC = val;
        }
      },
    },

    "currentPart.backSc": {
      handler(val) {
        if (
          this.currentPart.pasteupType === "UD_TURN" ||
          this.currentPart.pasteupType === "LR_TURN"
        ) {
          this.currentPart.frontSc = val;
        }
      },
    },
  },
  mounted() {
    this.currentPart.number = this.numbers;
    this.hanleLayoutData();
  },
  created() {
    bus.$on("refresh", this.hanleLayoutData);
    this.getCustomer();
    this.getPrintList();
    this.getSpecialColor();
    this.queryWorkMate();
    if (this.postData.list.length > 0) {
      // 对用料赋key值
      this.postKey();
      this.handlePrint();
    }
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("refresh");
  },
  methods: {
    columnConfig() {
      this.$layer.iframe({
        content: {
          content: ColumnConfig,
          parent: this,
          data: {
            formData: this.configurationArr,
          },
        },
        area: ["1000px", "650px"],
        title: "栏目设置",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(1000, 650),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
      });
    },
    hanleLayoutData() {
      // 原始数据
      const mockData2 = findConfig("1700");
      this.configurationArr = [mockData2];
      // 处理后数据(select数据+操作项添加)
      const data2 = JSON.parse(JSON.stringify(mockData2));
      this.materialsColumn = [];
      this.materialsColumn = data2.layoutDetailsDtos;
      console.log(this.materialsColumn, "  this.materialsColumn");
    },

    // 点击添加  获取部件列表
    showAddPart() {
      queryById(this.modelId).then((res) => {
        if (res.success) {
          // 这里直接存储查询获得的产品建模数据
          this.prodModel = res.data.content;
          // 添加“新的部件”对象--只加一遍
          this.prodModel.parts.unshift(newPartList);
          this.prodModel.processes.forEach((item) => {
            this.$set(item, "qc", false);
            this.$set(item, "out", false);
            this.$set(item, "prod", true);
          });
        }
      });
    },

    // 选中的显示‘√’符号
    partCheck(item) {
      item.selected
        ? (item.selected = !item.selected)
        : this.$set(item, "selected", true);
    },

    // 确定增加哪些部件通过selected标识筛选
    sureAddPart() {
      const list = this.prodModel.parts.filter((item) => {
        return item.selected;
      });
      const ids = [];
      list.forEach((item) => {
        ids.push(item.id);
      });
      // 获取接口转换部件数据
      workOption.orderModelToPart(ids).then((res) => {
        if (res.success) {
          const newParts = res.data.content;
          newParts.forEach((item) => {
            const index = ++this.tabIndex + "";
            item.id = index; // 临时id ，tab定位用,保存时要清空
            // 给新增的部件添加临时字段，用于清空id时做判断该部件是否为当前操作时新增的
            this.$set(item, "isNew", true);
            // 新增部件时  制版方式默认为制版列表的第一位
            if (this.plateType.length < 1) {
              workOption.getPlateType().then((res) => {
                if (res.success) {
                  this.plateType = res.data.content;
                  this.$set(item, "plateItem", this.plateType[0]);
                }
              });
            } else {
              this.$set(item, "plateItem", this.plateType[0]);
            }
            // 数量赋值
            this.$set(item, "number", this.numbers);
          });
          if (!this.parts) {
            this.$set(this, "parts", newParts);
          } else {
            this.parts = this.parts.concat(newParts);
          }
          this.activeTabVal = this.parts[this.parts.length - 1].id;
          const tabObj = this.parts.find((item) => {
            return item.id === this.activeTabVal;
          });
          this.currentPart = tabObj;
        }
      });
      this.popoverVisible = false;
    },
    // 打印
    printForm(templateId) {
      // 拼版策略转换
      this.printTemplate.partsList.forEach((item) => {
        let list = this.pasteupTypes.filter(
          (val) => val.value == item.pasteupType
        );
        item.pasteupType = list ? list.map((item) => item.label).join(",") : "";
      });
      this.printTemplate.orderInfo[0].factory = localStorage.getItem("factory");
      this.printTemplate.orderInfo[0].loginUsername =
        localStorage.getItem("username");
      this.printTemplate.orderInfo = numberToString(
        this.printTemplate.orderInfo
      );
      this.printTemplate.partsList = numberToString(
        this.printTemplate.partsList
      );
      this.printTemplate.saleOrderMaterialDtoList = numberToString(
        this.printTemplate.saleOrderMaterialDtoList
      );
      this.printTemplate.finishedProd = numberToString(
        this.printTemplate.finishedProd
      );
      let obj = [];
      obj.push(this.printTemplate.orderInfo);
      obj.push(this.printTemplate.partsList);
      obj.push(this.printTemplate.saleOrderMaterialDtoList);
      obj.push(this.printTemplate.finishedProd);
      let params = {
        templateId: templateId,
        json: JSON.stringify(obj),
        format: "pdf",
        inline: true,
      };
      commonApi
        .previewForm(params)
        .then((res) => {
          if (res.code == 0 && res.data) {
            window.open(`${this.baseURL}/pdf/${res.data}`);
          } else {
            Notification.error({
              title: res.msg,
            });
          }
        })
        .catch(() => {});
    },
    // 发送ESKO
    async sendEsko() {
      this.sendEsokLoading = true;
      const res = await sendEsko(this.sdId);
      if (res.success) {
        this.sendEsokLoading = false;
        this.$message.success("操作成功!");
      } else {
        this.sendEsokLoading = false;
      }
    },
    // 获取打印模版列表
    getPrintList() {
      crudWork.queryPeintModel("PRODUCTION").then((res) => {
        if (res.success) {
          this.printList = res.data.content;
        }
      });
    },
    // 打印
    handlePrint() {
      // 打印内容：订单信息 所有部件信息 对应成品信息
      // 对应字段：reviewDataEdit  activeName this.parts
      // mian放置成品名称 客户名称等
      // details放置部件明细
      this.printTemplate.orderInfo = [];
      this.printTemplate.partsList = [];
      this.printTemplate.saleOrderMaterialDtoList = [];
      this.printTemplate.finishedProd = [];
      // ------------打印数据start
      let printDataObj = JSON.parse(JSON.stringify(this.reviewDataEdit));
      let printDataObj1 = JSON.parse(
        JSON.stringify(
          this.reviewDataEdit.saleOrderDetailsDtoList[Number(this.activeName)]
        )
      );
      delete printDataObj.saleOrderDetailsDtoList;
      // 数据源中不允许存在obj和array
      delete printDataObj.delList;
      let parts = JSON.parse(JSON.stringify(this.parts));
      let list = [];
      let materialList = [];
      parts.forEach((item) => {
        item.frontArchiveIds = item.frontArchiveIds.join(",");
        item.backArchiveIds = item.backArchiveIds.join(",");
        item.frontC = item.frontC.join(",");
        item.frontSc = item.frontSc.join(",");
        item.backC = item.backC.join(",");
        item.backSc = item.backSc.join(",");
        // 为用料赋值部件名称
        item.saleOrderMaterialDtoList.forEach((it) => {
          it.partName = item.name;
        });
        // 用料列表
        materialList = materialList.concat(item.saleOrderMaterialDtoList || []);
        // 印前工艺
        item.workPrepress =
          item.workPrepress.length > 0
            ? item.workPrepress.map((item) => item.processName).join(" --> ")
            : "";
        item.workAfter =
          item.workAfter.length > 0
            ? item.workAfter.map((item) => item.processName).join(" --> ")
            : "";
        item.workForming =
          item.workForming.length > 0
            ? item.workForming.map((item) => item.processName).join(" --> ")
            : "";
        item.workPrint =
          item.workPrint.length > 0
            ? item.workPrint.map((item) => item.processName).join(" --> ")
            : "";
        // 拉规
        list = [];
        if (item.pullGauge.length > 0) {
          for (let i = 0; i < item.pullGauge.length; i++) {
            this.pullGaugeList.forEach((it) => {
              if (it.value == item.pullGauge[i]) {
                list.push(it);
              }
            });
          }
          item.pullGauge = list ? list.map((res) => res.label).join(",") : "";
        } else {
          item.pullGauge = "";
        }
        delete item.machineItem;
        delete item.paperItem;
        delete item.plateItem;
        delete item.saleOrderMaterialDtoList;
      });
      if (materialList.length == 0) {
        let it = {};
        it.id = "";
        it.gmtCreate = "";
        it.gmtModified = "";
        it.planningId = "";
        it.orderDetailsId = "";
        it.workMaterial = "";
        it.materialId = "";
        it.materialName = "";
        it.size = "";
        it.unit = "";
        it.remark = "";
        materialList.push(it);
      }
      delete printDataObj1.saleOrderBatchNoDtoList;
      delete printDataObj1.saleBatchNoDeleteList;
      delete printDataObj1.otherCostDtoList;
      delete printDataObj1.otherCostDtoDelList;
      this.printTemplate.partsList = parts;
      this.printTemplate.saleOrderMaterialDtoList = materialList;
      this.printTemplate.finishedProd.push(printDataObj1);
      this.printTemplate.orderInfo.push(printDataObj);
      // -----------------------------打印数据end
    },

    // 用料方法
    // 获取物料项目类型
    queryWorkMate() {
      queryWorkMate().then((res) => {
        if (res.success) {
          this.matType = EnumToArray(res.data);
        }
      });
    },
    // 刷新页面
    refreshColumn(tableType) {
      if (tableType === "materials") {
        const arr = [...this.currentPart.saleOrderMaterialDtoList];
        this.currentPart.saleOrderMaterialDtoList = [];
        this.currentPart.saleOrderMaterialDtoList = [...arr];
      }
    },
    // 单选表格--用于单行删除
    handleCurrentChange(row, index) {
      if (row) {
        this.currentMatKey = row.key;
      }
    },
    cellClickMaterials(row, index) {
      this.cellClickMaterialsId = row.id;
    },
    // rowStyleMaterials({ row }) {
    //   if (row.id == this.cellClickMaterialsId) {
    //     return {
    //       "background-color": "#c7e0f7"
    //     };
    //   }
    // },
    // 打开物料选择弹窗
    openMaterialDialog(row, index) {
      if (
        (!row.workMaterial || row.workMaterial === "") &&
        row.workMaterial !== "ACCESSORIES" &&
        row.workMaterial !== "配件"
      )
        return;
      this.workMaterial = row.workMaterial;
      this.tableIndex = index
      this.matDialogVisible = true;
    },
    closeMatDialog() {
      this.matDialogVisible = false;
    },
    reception(val) {
      this.getSelectMaterial(val,this.tableIndex,'',this.currentPart.saleOrderMaterialDtoList[this.tableIndex],'')
      this.closeMatDialog()
    },
    // 赋值key
    postKey() {
      this.postData.list.forEach((item) => {
        item.saleOrderMaterialDtoList.forEach((it, index) => {
          it.key = index;
        });
      });
    },
    // 用料新增项
    addMatrialItem() {
      if (!this.currentPart.name || this.currentPart.name == "") {
        this.$message.warning("请先添加部件!");
        return;
      }
      const obj = {
        ...material,
      };
      obj.key = ++this.keys;
      obj.orderDetailsId = this.sdId;
      obj.planningId = this.currentPart.id || "";
      this.$set(obj, "isNew", true);
      if (!this.currentPart.saleOrderMaterialDtoList) {
        const list = [];
        this.$set(this.currentPart, "saleOrderMaterialDtoList", list);
      }
      this.currentPart.saleOrderMaterialDtoList.push(obj);
    },
    // 删除用料项
    delMatrialItem() {
      this.$refs.matTable.setCurrentRow();
      console.log(
        "this.currentPart.saleOrderMaterialDtoList",
        this.currentPart.saleOrderMaterialDtoList
      );
      this.currentPart.saleOrderMaterialDtoList =
        this.currentPart.saleOrderMaterialDtoList.filter((item) => {
          if (this.currentMatKey && item.key === this.currentMatKey) {
            if (item.id) {
              this.workMaterials.push(item);
            }
            // this.workMaterials.push(item);
          }
          return item.key !== this.currentMatKey;
        });
      this.currentMatKey = null;
    },
    // 接收物料选择list
    async getSelectMaterial(
      data,
      index,
      tableName,
      row,
      type,
      partId,
      getSelectMaterial
    ) {
      console.log("111");
      let obj = this.currentPart.saleOrderMaterialDtoList[index];
      this.$set(obj, "unit", data.unit);
      this.$set(obj, "materialId", data.id);
      this.$set(obj, "materialName", data.name);
      // 尺寸处理
      if (row.workMaterial === "PAPER") {
        // 取系统设置 中 系统设置中工单原料自动生成长框
        if (this.material_sys_long != "" && this.material_sys_width != "") {
          let long =
            Number(this.currentPart.materialLength || 0) +
            Number(this.material_sys_long || 0);
          let width =
            Number(this.currentPart.materialWidth || 0) +
            Number(this.material_sys_width || 0);
          let materialSize = long + "*" + width;
          this.$set(obj, "size", materialSize);
        } else {
          this.$set(obj, "size", data.size);
        }
      } else if (row.workMaterial === "CORRUGATED") {
        const getProductRes = await getProduct();
        const getProductList = getProductRes.data.content;
        // 系统设置 中 瓦楞方向是否固定
        const dir = getProductList.find(
          (item) => item.key === "CORRUGATED_FIXED_DIRECTION"
        ).value;
        let rst = "";
        if (data.cutLength > 0 && data.cutWidth > 0) {
          const rl = excuteResult(
            this.currentPart.materialLength - Number(data.cutLength || 0)
          );
          const rw = excuteResult(
            this.currentPart.materialWidth - Number(data.cutWidth || 0)
          );
          if (Number(dir) === 1) {
            rst = rl + "*" + rw;
          } else {
            rst = rw + "*" + rl;
          }
        } else {
          // 系统项目 中 裱瓦裁剪尺寸长
          const length = getProductList.find(
            (item) => item.key === "CORRUGATED_LENGTH"
          ).value;
          // 系统项目 中 裱瓦裁剪尺寸宽
          const width = getProductList.find(
            (item) => item.key === "CORRUGATED_WIDTH"
          ).value;
          const rl = excuteResult(
            this.currentPart.materialLength - Number(length || 0)
          );
          const rw = excuteResult(
            this.currentPart.materialWidth - Number(width || 0)
          );
          if (dir === 1) {
            rst = rl + "*" + rw;
          } else {
            rst = rw + "*" + rl;
          }
        }
        this.$set(obj, "size", rst);
      } else {
        this.$set(obj, "size", data.size);
      }
    },

    // 请求客户数据
    getCustomer() {
      // const cusUrl = "/base/customer";
      const cusUrl = "/acl/combo/customerAll";
      initData(cusUrl).then((res) => {
        console.log("#$R#$$%^", res);
        if (res.success) {
          this.dieCustomers = JSON.parse(JSON.stringify(res.data.content));
        }
      });
    },
    // 正版号
    clearFrontArchiveCodes() {
      this.$set(this.currentPart, "frontArchiveIds", null);
      this.$set(this.currentPart, "frontArchiveCodes", null);
    },
    // 背版号
    clearBackArchiveCodes() {
      this.$set(this.currentPart, "backArchiveIds", null);
      this.$set(this.currentPart, "backArchiveCodes", null);
    },
    // 添加档案
    addArchiveDialog(recordLocation, eFormType) {
      this.recordLocation = Number(recordLocation);
      this.addArchiveDiag = true;
      this.eFormType = eFormType;
    },

    // 选择档案弹窗
    openArchiveDialog(val, recordLocation) {
      this.recordLocation = recordLocation;
      if (recordLocation !== 1) {
        this.archiveIsSelect = true;
      }
      this.$refs.archser.archQuery.type = val.type;
      if (recordLocation == 2) {
        if (this.currentPart.frontArchiveCodes) {
          this.$refs.archser.openDialog({
            blurry: this.currentPart.frontArchiveCodes.slice(1),
          });
        } else {
          this.$refs.archser.openDialog({ blurry: "" });
        }
      } else if (recordLocation == 3) {
        if (this.currentPart.backArchiveCodes) {
          this.$refs.archser.openDialog({
            blurry: this.currentPart.backArchiveCodes.slice(1),
          });
        } else {
          this.$refs.archser.openDialog({ blurry: "" });
        }
      }
    },
    // 获取选择的档案
    getSelectArchive(ids, code, selectedRow) {
      console.log(
        ids,
        code,
        "####",
        this.recordLocation,
        this.currentPart,
        this.currentPart.frontArchiveCodes
      );
      switch (this.recordLocation) {
        case 2:
          if (
            this.isObjectNull(this.currentPart.frontArchiveIds || null) ===
            "[object Null]"
          ) {
            this.$set(this.currentPart, "frontArchiveIds", [...ids]);
          } else {
            this.$set(this.currentPart, "frontArchiveIds", [
              ...this.currentPart.frontArchiveIds,
              ...ids,
            ]);
          }

          if (
            this.isObjectNull(this.currentPart.frontArchiveCodes || null) ===
            "[object Null]"
          ) {
            this.$set(
              this.currentPart,
              "frontArchiveCodes",
              [...code].toString()
            );
          } else {
            this.$set(
              this.currentPart,
              "frontArchiveCodes",
              [this.currentPart.frontArchiveCodes, ...code].toString()
            );
          }
          break;
        case 3:
          if (
            this.isObjectNull(this.currentPart.backArchiveIds || null) ===
            "[object Null]"
          ) {
            this.$set(this.currentPart, "backArchiveIds", [...ids]);
          } else {
            this.$set(this.currentPart, "backArchiveIds", [
              ...this.currentPart.backArchiveIds,
              ...ids,
            ]);
          }

          if (
            this.isObjectNull(this.currentPart.backArchiveCodes || null) ===
            "[object Null]"
          ) {
            this.$set(
              this.currentPart,
              "backArchiveCodes",
              [...code].toString()
            );
          } else {
            this.$set(
              this.currentPart,
              "backArchiveCodes",
              [this.currentPart.backArchiveCodes, ...code].toString()
            );
          }
          break;
      }
    },
    // 接收手动添加的档案信息
    getAddArchiveDialog({ id, code }) {
      let front = false;
      let back = false;
      switch (this.recordLocation) {
        case 2:
          if (
            this.isObjectNull(this.currentPart.frontArchiveCodes || null) ===
            "[object Null]"
          ) {
            this.$set(this.currentPart, "frontArchiveCodes", code);
          } else {
            this.$set(
              this.currentPart,
              "frontArchiveCodes",
              [this.currentPart.frontArchiveCodes, code].toString()
            );
          }
          if (
            this.isObjectNull(this.currentPart.frontArchiveIds || null) ===
            "[object Null]"
          ) {
            this.$set(this.currentPart, "frontArchiveIds", [id]);
          } else {
            this.$set(this.currentPart, "frontArchiveIds", [
              ...this.currentPart.frontArchiveIds,
              id,
            ]);
          }
          break;
        case 3:
          if (
            this.isObjectNull(this.currentPart.backArchiveCodes || null) ===
            "[object Null]"
          ) {
            this.$set(this.currentPart, "backArchiveCodes", code);
          } else {
            this.$set(
              this.currentPart,
              "backArchiveCodes",
              [this.currentPart.backArchiveCodes, code].toString()
            );
          }
          if (
            this.isObjectNull(this.currentPart.backArchiveIds || null) ===
            "[object Null]"
          ) {
            this.$set(this.currentPart, "backArchiveIds", [id]);
          } else {
            this.$set(this.currentPart, "backArchiveIds", [
              ...this.currentPart.backArchiveIds,
              id,
            ]);
          }
          break;
      }
    },
    isObjectNull(val) {
      return Object.prototype.toString.call(val);
    },
    pasteupTypeClear() {
      this.currentPart.pasteupType = null;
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
    },
    // 获取hybrid一系列文件
    async handleCommand(command) {
      /*  if (!this.form.id) {
				  return this.$message({
				    message: '请先保存工单',
				    type: 'warning'
				  })
				} */
      console.log(this.parts, this.currentPart, "this.currentPart");
      if (
        !this.parts ||
        !this.parts.find((item) => item.id === this.currentPart.id)
      ) {
        return this.$message({
          message: "请先保存部件",
          type: "warning",
        });
      }
      /* if (command === 'ppf') {
				  window.open('http://hybridsoftware.net.cn:9090/portal.cgi?asset=cloudflow%3A%2F%2FPP_FILE_STORE%2F2021%2F09%2F20210915-001%2F07_Others%2FCarton-S%2526R.ppf')
				  return false
				} */

      /* this.workSheet.workId = this.form.id
				this.workSheet.workCode = this.form.code
				this.workSheet.prodName = this.form.prodName
				this.workSheet.customerName = this.form.customerName
				this.workSheet.partName=this.currentTab.name
				const parts = []
				this.form.parts.forEach(part => {
				  const obj = {
				    id: part.id,
				    name: part.name
				  }
				  parts.push(obj)
				})
				this.$set(this.workSheet, 'parts', parts)
				console.log(this.currentTab,'currentTab');*/
      this.workSheet.resourceId = this.parts[this.tabindex].saleOrderDetailsId;
      this.workSheet.parts = this.parts;
      this.workSheet.code = this.reviewDataEdit.code;
      this.workSheet.prodName =
        this.reviewDataEdit.saleOrderDetailsDtoList[
          this.activeName
        ].materialName;
      this.workSheet.customerName = this.reviewDataEdit.customerName;
      this.workSheet.partName = this.currentPart.name;
      workOption.planFileList(this.workSheet.resourceId).then((r) => {
        if (r.success) {
          const gdFileList = r.data.content;
          if (gdFileList.length == 0) {
            this.$message.warning("请先上传文件！");
            return;
          }
          axios
            .get(this.HYBRID_API + "/Login", {
              params: {
                user_name: "yiyin1",
                user_pass: 1234,
              },
            })
            .then((res) => {
              axios
                .get(this.HYBRID_API + "/CreateViewFileUrl", {
                  params: {
                    factoryId: sessionStorage.getItem("factoryId"),
                    session: res.data.data.content.session,
                    type: command,
                    filename:
                      this.reviewDataEdit.code + "_" + this.currentPart.id,
                  },
                })
                .then((data) => {
                  if (data.data.success) {
                    window.open(data.data.data.content);
                  } else {
                    this.$notify({
                      title: "警告",
                      message: "失败",
                      type: "warning",
                    });
                  }
                })
                .catch((e) => {
                  this.$notify({
                    title: "警告",
                    message: "失败",
                    type: "warning",
                  });
                });
            })
            .catch((err) => {
              this.$notify({
                title: "警告",
                message: "失败",
                type: "warning",
              });
            });
        }
      });
    },
    // 拼版为左右翻、天地翻时，正反印色相同
    colorSelect(val, row) {
      if (row.pasteupType == "LR_TURN" || row.pasteupType == "UD_TURN") {
        row.backC = row.frontC;
        row.backSc = row.frontSc;
      }
    },

    initAfterFilterSpcColors() {
      this.newSpcColor = "";
      this.spcColorQuery("");
    },
    // 正反面印色专色搜索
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
    // 正面印色全选
    frontCselectAll(row) {
      if (row.frontC && row.frontC.length < this.colours.length) {
        row.frontC = [];
        this.colours.map((item) => {
          row.frontC.push(item.value);
        });
        this.$forceUpdate();
      } else {
        row.frontC = [];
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
    },
    paperChange(e) {
      this.$set(this.currentPart, "paperType", e.materialType);
      this.$set(this.currentPart, "paperTypeId", e.materialTypeId);
      this.$set(this.currentPart, "paperWeight", e.weight);
    },

    save() {
      if (this.parts.length == 0) {
        this.$message.warning("当前无部件！请添加后操作...");
        return false;
      }
      const arr_name = [];
      this.parts.forEach((item) => {
        arr_name.push(item.name);
      });
      if (isRepeat(arr_name)) {
        this.$message.warning("部件名称不可重复");
        return false;
      }
      this.$refs["form"].validate((valid) => {
        if (valid) {
          this.parts.forEach((item) => {
            // this.$set(item, "number", this.number);
            item.isNew ? (item.id = null) : "";
            this.$set(item, "saleOrderDetailsId", this.sdId);
            if (item.paperItem) {
              this.$set(item, "paperType", item.paperItem.label);
              this.$set(item, "paperTypeId", item.paperItem.materialTypeId);
            }
            if (item.plateItem) {
              this.$set(item, "plate", item.plateItem.name);
              this.$set(item, "plateId", item.plateItem.id);
            }
            if (item.machineItem) {
              this.$set(item, "machineId", item.machineItem.id);
              this.$set(item, "machine", item.machineItem.name);
            }
          });
          // this.loading = false;
          this.loading = true;
          savePlan(this.parts)
            .then((res) => {
              if (res.success) {
                this.$message.success("保存成功！");
                // 保存回显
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
                  ele.saleOrderMaterialDtoList.forEach((it, index) => {
                    it.key = index;
                  });
                });
                this.parts = [...dlist];
                this.handlePrint();
                this.activeDefaultTab();
                this.loading = false;
              }
            })
            .finally(() => {
              this.loading = false;
            });
        }
      });
    },

    // 选择部件名称
    partNameSelectChange(item) {
      if (this.parts.length > 0) {
        this.$set(this.currentPart, "modelPartId", item.id);
      } else {
        this.$message.warning("当前无部件！请添加后操作...");
      }

      // 根据装填建模中对应部件的印前、印后工艺
      const part = this.modelParts.find((ele) => ele.id === item.id);
      const after = part.processes.filter(
        (ele) => ele.workGroup === "POSTPRINT"
      );
      const pre = part.processes.filter((ele) => ele.workGroup === "PREPRESS");
      const forming = part.processes.filter(
        (ele) => ele.workGroup === "FORMING"
      );
      if (this.currentPart.isNew) {
        after.forEach((item) => {
          delete item.id;
          delete item.planningId;
        });
        pre.forEach((item) => {
          delete item.id;
          delete item.planningId;
        });
        forming.forEach((item) => {
          delete item.id;
          delete item.planningId;
        });
        part.forEach((item) => {
          delete item.id;
          delete item.planningId;
        });
        this.$set(this.currentPart, "workPrepress", [...pre]);
        this.$set(this.currentPart, "workAfter", [...after]);
        this.$set(this.currentPart, "workForming", [...forming]);
      } else {
        this.$set(this.currentPart, "workPrepress", [...pre]);
        this.$set(this.currentPart, "workAfter", [...after]);
        this.$set(this.currentPart, "workForming", [...forming]);
      }
    },

    initDatas(queryString, cb) {
      cb(this.partNames);
    },

    // 查询建模
    queryModel(id) {
      queryById(id).then((res) => {
        if (res.success) {
          this.modelParts = res.data.content.parts;
          if (res.data.content.businessType === "PACKING") {
            this.pageNumDisable = false;
          }
          this.partNames = res.data.content.parts.map((item) => {
            return {
              value: item.name,
              id: item.id,
            };
          });
        }
      });
    },

    // 打开工艺选择弹窗
    openProcessDialog(data, groupType) {
      if (data === null || data === undefined) {
        this.currentProcess = [];
      } else {
        this.currentProcess = [...data];
      }
      this.groupType = groupType;
      this.$nextTick(() => {
        this.$refs.prcstr.openProcessDialog();
        this.$refs.prcstr.getTypeByGroup(groupType);
      });
    },

    finishProcessSelect(list) {
      this.groupType === "PREPRESS"
        ? this.$set(this.currentPart, "workPrepress", [...list])
        : this.groupType === "POSTPRINT"
        ? this.$set(this.currentPart, "workAfter", [...list])
        : this.groupType === "FORMING"
        ? this.$set(this.currentPart, "workForming", [...list])
        : "";
      this.$forceUpdate();
    },

    // 获取选择的刀模对象
    getSelectDie(dieId, dieCodes) {
      if (dieId.length > 1) {
        this.$message.warning("请选择一条刀模数据");
      } else {
        this.$set(this.currentPart, "dieName", dieCodes[0].name);
        this.$set(this.currentPart, "dieCode", dieCodes[0].code);
        this.$set(this.currentPart, "dieId", dieId[0]);
        this.$set(this.currentPart, "dieSize", dieCodes[0].size);
      }
    },

    openDieSelector() {
      this.$refs.dieser.openDialog(this.customerId, 1);
    },

    //   默认激活第一个tab,显示第一个部件
    activeDefaultTab() {
      if (this.parts && this.parts.length > 0) {
        this.activeTabVal = this.parts[0].id;
        this.currentPart = this.parts[0];
      }
    },

    addNewPart() {
      const part = Object.assign({}, newPart);
      const index = ++this.tabIndex + "";
      part.id = index;
      this.$set(part, "isNew", true);
      this.$set(part, "number", this.numbers);

      this.parts.push(part);
      if (this.parts.length === 1) {
        this.activeTabVal = this.parts[0].id;
        this.currentPart = part;
      }
    },

    partCopy() {
      if (this.parts.length > 0) {
        const index = ++this.tabIndex + "";
        const copypart = JSON.stringify(this.currentPart);
        const copy = JSON.parse(copypart);
        copy.id = index;
        copy.workAfter.forEach((item) => {
          delete item.id;
          delete item.planningId;
        });
        copy.workForming.forEach((item) => {
          delete item.id;
          delete item.planningId;
        });
        copy.workPrepress.forEach((item) => {
          delete item.id;
          delete item.planningId;
        });
        copy.saleOrderMaterialDtoList.forEach((item) => {
          delete item.id;
          item.planningId = "";
        });
        this.$set(copy, "isNew", true);
        this.parts.push(copy);
        // debugger
      }
    },

    removeTab(targetName) {
      deletepart({
        id: targetName,
      }).then((res) => {
        if (res.success) this.$message.success("删除成功");
      });
      const tabList = this.parts;
      let activeTabVal = this.activeTabVal;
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
      this.parts = tabList.filter((tab) => tab.id !== targetName);
      this.currentPart = tabList.find((item) => {
        return item.id === activeTabVal;
      });
      if (this.parts.length === 0) {
        this.currentPart = {};
      }
    },

    clickTab(tab, index) {
      this.tabindex = tab.index;
      this.currentPart = this.parts.find((item) => {
        return item.id === tab.name;
      });
    },

    // 获取拼版策略
    queryPasteupType() {
      workOption.getPastUp().then((res) => {
        if (res.success) {
          this.pasteupTypes = EnumToArray(res.data);
        }
      });
    },
    // 获取值
    strategy(val) {
      if (val === "NONE") {
        // 不印
        this.noPrint = true;
        this.onePrint = true;
      } else if (val === "SINGLE") {
        // 单面印
        this.noPrint = false;
        this.onePrint = true;
      } else {
        this.noPrint = false;
        this.onePrint = false;
      }
    },
    // 上传
    uploadFile() {
      // console.log(this.reviewDataEdit,this.parts);
      // console.log(this.$refs.fileform.factoryId,this.$refs.fileform.fileId);
      if (this.parts.length > 0 && this.currentPart.save !== "no") {
        // this.workSheet.resourceId = this.parts[this.activeName].saleOrderDetailsId
        this.workSheet.resourceId = this.currentPart.id;
        // this.workSheet.resourceId = this.parts[this.activeName].id
        this.workSheet.parts = this.parts;
        this.workSheet.code = this.reviewDataEdit.code;
        this.workSheet.prodName =
          this.reviewDataEdit.saleOrderDetailsDtoList[
            this.activeName
          ].materialName;
        this.workSheet.customerName = this.reviewDataEdit.customerName;
        this.workSheet.modelPartId = this.postData.list[0].modelPartId;
        console.log(this.workSheet, "this.workSheet");
        this.$refs.fileform.openDialog({
          state: this.reviewDataEdit.state,
        });
      } else {
        this.$message.warning("请添加部件并保存后操作...");
        return;
      }
    },

    // 获取制版方式
    queryPlateType() {
      workOption.getPlateType().then((res) => {
        if (res.success) {
          this.plateType = res.data.content;
        }
      });
    },

    // 查询印机
    queryMachine() {
      queryAllMachine().then((res) => {
        if (res.success) {
          this.currentMachines = res.data.content;
        }
      });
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

    // 获取纸张
    async queryCutPaperType() {
      /*  let modelPartId = ''
				!this.currentPart.modelPartId
				  ? (modelPartId = 0)
				  : (modelPartId = this.currentPart.modelPartId) */
      const res = await matrialOption.getPartPaper(
        this.currentPart.modelPartId || 0
      );
      if (res.success) {
        const list = res.data.content;
        list.forEach((item) => {
          const label = item.weight + "g" + item.materialType;
          this.$set(item, "label", label);
        });
        this.currentPartPapers = list;
      }
    },

    // 接收小料开数
    receiveSize(data) {
      if (data) {
        this.$set(this.currentPart, "openNumber", data.open);
        this.$set(
          this.currentPart,
          "materialLength",
          data.size.match(/(\S*)\*/)[1]
        );
        this.$set(
          this.currentPart,
          "materialWidth",
          data.size.match(/\*(\S*)/)[1]
        );
        this.$set(this.currentPart, "openSizeImg", data.openSizeImg);
      }
      this.openSelect = false;
    },
  },
};
</script>
<style rel="stylesheet/scss" lang="scss">
#color_Select {
  .el-select__tags {
    flex-wrap: unset;
    overflow: hidden;
    max-width: calc(100% - 30px) !important;
  }
}

#part_tabs_box {
  .el-tabs__item {
    transition: all 0.5s;
    height: 27px;
    line-height: 27px;
    font-size: 14px;
    font-family: MicrosoftYaHei;
    border-radius: 4px 4px 0 0;
    border: solid 1px rgba(153, 157, 165, 0.64);

    &:hover {
      color: rgb(138, 137, 137);
    }
  }

  .el-tabs__item.is-active {
    background-image: linear-gradient(0deg, #f58500 86%, #ff990e 100%),
      linear-gradient(#999da5, #999da5);
    color: white;
  }

  .el-tabs--card > .el-tabs__header .el-tabs__item.is-active {
    border-bottom: none;
  }

  .el-tabs--card > .el-tabs__header .el-tabs__nav {
    border-bottom: 1px solid #dfe4ed;
  }

  .el-tabs--card > .el-tabs__header {
    border-bottom: none;
  }

  .el-tabs {
    width: 62%;
    margin-bottom: 3px;
  }

  .el-tabs__header {
    margin: 0;
  }

  .el-tabs__nav-next,
  .el-tabs__nav-prev {
    line-height: 30px;
  }

  // 复写tab 操作按钮样式
  .el-button--success:active {
    background: #11b95c !important;
    border-color: #11b95c;
    color: #fff;
    outline: none;
  }

  .el-button--primary:active {
    background: #3a8ee6 !important;
  }
}
</style>

<style lang="scss" scoped>
.add_popper_btn_box {
  padding: 6px;
  text-align: center;
  width: 100%;
  border-top: 1px solid #ddd;
  margin: 6px auto -12px;
  overflow: hidden;
  .add_popper_btn {
    float: right;
  }
}

.add_popper {
  margin: -6px -12px 0;
  max-height: 175px;
  overflow: auto;
  li {
    cursor: pointer;
    font-size: 14px;
    line-height: 24px;
    height: 24px;
    padding: 0 16px;
    transition: all 0.3s;
    &:hover {
      background-color: #f6f6f6;
    }
  }
  .part_checked {
    vertical-align: baseline;
    &::after {
      font-family: element-icons !important;
      float: right;
      color: #c7c7c7;
      content: "\e6da";
    }
  }
}
.buttons {
  border-top: 1px solid #ccc;
  width: 100%;
  display: flex;
  justify-content: flex-start;
  padding: 5px 20px 10px;
  background-color: #e2e0e1;
  border-radius: 3px;
  margin-top: 5px;
  position: absolute;
  bottom: 0;
  left: 0;
  align-items: center;
}
// tabs标签页样式
.part_tabs_box {
  width: 100%;
  display: flex;

  .tabs_option {
    width: 45%;
    display: flex;
    justify-content: space-around;
    margin-right: 12px;

    .tab_btn {
      margin-left: 5px;
      border: solid 1px #d8dce5;
      line-height: 20px;
      padding: 0 0 2px 0;
      width: 28px;
      height: 26px;
      background-blend-mode: normal, normal;
    }

    .btn_add {
      font-weight: 900;
      font-size: large;
      background-image: linear-gradient(0deg, #97bc89 0%, #aee09b 100%),
        linear-gradient(#ffffff, #ffffff);
    }

    .btn_copy {
      font-size: larger;
      background-image: linear-gradient(0deg, #809fdf 0%, #b7d0ee 100%),
        linear-gradient(#ffffff, #ffffff);
    }
  }
}

.procs_box {
  padding: 0 15px;
  border: 1px solid #409eff;
  border-radius: 4px;
  width: 857px;
  overflow: auto;
  color: #666;
  height: 34px;
}

// 印色选择下拉全选
.print_color_slt {
  font-size: 12px;
  color: #666;
  display: block;
  padding: 5px 20px;
  cursor: pointer;
}

// 印色选择下拉全选
.print_color_slt {
  font-size: 12px;
  color: #666;
  display: block;
  padding: 5px 20px;
  cursor: pointer;
}

.select_input_icon {
  position: relative;
  top: 8px;
  right: 5px;

  &:hover {
    color: #409eff;
  }
}

.color_repeat {
  color: red !important;
}

.opensize-dialog {
  ::v-deep .el-dialog__body {
    padding: 0 20px 15px;
  }
}

.red_bottom_border {
  border-bottom: 1px solid #f90606d1;
}

.red_font {
  color: #030f21 !important;
  font-weight: bolder;
}
// 工艺框通用样式
.process_box {
  padding: 3px;
  margin-top: 3px;
  width: 100%;
  background-color: #999da5;
  border-radius: 4px;
  border: solid 1px #ffffff;
  display: flex;
  .left_option {
    height: 100%;
    color: #fff;
    text-align: center;
    display: flex;
    justify-content: space-around;
    flex-direction: column;
    width: 25px;
    label {
      font-size: 14px;
      // margin-top: 10px;
    }
    .option {
      color: #fff;
      font-size: 12px;
      margin: 10px 0;
      &:hover {
        color: turquoise;
      }
      &:active {
        color: dodgerblue;
      }
    }
    .trans {
      margin-right: 2px;
      transform: rotate(90deg);
    }
  }
  .process_table {
    width: calc(100% - 25px);
    .mach_box {
      display: flex;
      align-items: center;
      position: relative;
      top: -1px;
    }
  }
}
</style>
