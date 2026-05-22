<template>
  <div class="create-task">
    <!-- 头部 -->
    <div class="dialog-title">
      <div>{{ title }}</div>
      <div class="detail-code">
        <span class="label">质检单号：</span>
        <span>{{ selfTask.code }}</span>
      </div>
    </div>

    <div class="task-header">
      <el-form ref="taskform" :inline="true" :model="selfTask" :rules="rules">
        <div class="el-form-top">
          <el-form-item size="mini" label="工单号" prop="workCode">
            <el-tooltip
              :disabled="!selfTask.workCode"
              class="item"
              effect="dark"
              :content="selfTask.workCode + ''"
              placement="top-start"
            >
              <el-input
                v-model="selfTask.workCode"
                readonly
                style="width: 80px"
              />
            </el-tooltip>
          </el-form-item>
          <el-button
            type="info"
            size="mini"
            icon="el-icon-edit"
            class="iconSpan"
            :disabled="selfTask.state !== 'SAVED' && selfTask.state !== ''"
            @click="dbllook = true"
          />
          <el-form-item size="medium" label="成品名称" prop="prodName">
            <el-tooltip
              :disabled="!selfTask.prodName"
              class="item"
              effect="dark"
              :content="selfTask.prodName + ''"
              placement="top-start"
            >
              <el-input
                v-model="selfTask.prodName"
                style="width: 80px"
                readonly
              />
            </el-tooltip>
          </el-form-item>
          <el-form-item size="mini" label="本次质检数量" prop="number">
            <el-tooltip
              :disabled="!selfTask.number"
              class="item"
              effect="dark"
              :content="selfTask.number + ''"
              placement="top-start"
            >
              <el-input
                v-model="selfTask.number"
                :readonly="selfTask.state !== 'SAVED' && selfTask.state !== ''"
                style="width: 80px"
              />
            </el-tooltip>
          </el-form-item>
          <el-form-item size="mini" label="合格数量" prop="passNumber">
            <el-input
              v-model="selfTask.passNumber"
              :readonly="selfTask.state !== 'SAVED' && selfTask.state !== ''"
              style="width: 80px"
              @blur="selfTaskPassNum"
            />
          </el-form-item>
          <el-form-item
            class="delivery"
            size="mini"
            label="交货时间"
            prop="deliveryTime"
          >
            <el-input
              v-model="selfTask.deliveryTime"
              style="width: 80px"
              readonly
            />
          </el-form-item>
          <el-form-item size="mini" label="受检产品名" prop="prodName">
            <el-tooltip
              :disabled="!selfTask.prodName"
              class="item"
              effect="dark"
              :content="selfTask.prodName + ''"
              placement="top-start"
            >
              <el-input
                v-model="selfTask.prodName"
                style="width: 80px"
                readonly
              />
            </el-tooltip>
          </el-form-item>
          <el-form-item size="mini" label="实际成品尺寸" prop="actualProdSize">
            <el-input
              v-model="selfTask.actualProdSize"
              :readonly="selfTask.state !== 'SAVED' && selfTask.state !== ''"
              style="width: 80px"
            />
          </el-form-item>
          <el-form-item size="mini" label="客户名称" prop="company">
            <el-tooltip
              :disabled="!selfTask.company"
              class="item"
              effect="dark"
              :content="selfTask.company + ''"
              placement="top-start"
            >
              <el-input
                v-model="selfTask.company"
                style="width: 56px"
                readonly
              />
            </el-tooltip>
          </el-form-item>
          <el-form-item size="mini" label="产品尺寸" prop="prodSize">
            <el-input
              v-model="selfTask.prodSize"
              style="width: 80px"
              readonly
            />
          </el-form-item>
          <el-form-item size="mini" label="质检工序" prop="processName">
            <el-input
              v-model="selfTask.processName"
              style="width: 80px"
              readonly
            />
          </el-form-item>
          <el-form-item size="mini" label="检验类别" prop="type">
            <el-select
              v-model="selfTask.type"
              class="types"
              :disabled="selfTask.state !== 'SAVED' && selfTask.state !== ''"
              style="width: 96px"
              placeholder="检验类别"
              @visible-change="$forceUpdate()"
            >
              <el-option
                v-for="item in selectOptions.typeOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item size="mini" label="检验结果" prop="result">
            <el-select
              v-model="selfTask.result"
              class="result"
              style="width: 96px"
              placeholder="检验结果"
              :disabled="selfTask.state !== 'SAVED' && selfTask.state !== ''"
              @visible-change="$forceUpdate()"
            >
              <el-option
                v-for="item in selectOptions.rerultOptions"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
          <!-- <el-form-item size="mini" label="完工时间" prop="finishTime">
            <el-input v-model="selfTask.finishTime" style="width:80px" readonly />
          </el-form-item>
          <el-form-item size="mini" label="完工人" prop="finishPeople">
            <el-input v-model="selfTask.finishPeople" style="width:80px" readonly />
          </el-form-item>-->
          <el-form-item size="mini" label="质检方案" prop="qcPlanId">
            <el-select
              v-model="selfTask.qcPlanId"
              class="plan"
              :disabled="selfTask.state !== 'SAVED' && selfTask.state !== ''"
              style="width: 96px"
              placeholder="质检方案"
              @visible-change="$forceUpdate()"
              @change="qcclocks"
            >
              <el-option
                v-for="item in selectOptions.planList"
                :key="item.value"
                :label="item.label.name"
                :value="item.label.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item size="mini" label="生产数量" prop="prodNum">
            <el-input v-model="selfTask.prodNum" style="width: 80px" />
          </el-form-item>
          <el-form-item
            style="width: 260px"
            size="mini"
            label="生产日期"
            prop="prodDate"
          >
            <el-date-picker
              v-model="selfTask.prodDate"
              class="prodDatetime"
              format="yyyy 年 MM 月 dd 日"
              value-format="yyyy-MM-dd HH:mm:ss"
              style="width: 100%"
              :clearable="false"
              type="date"
            />
          </el-form-item>
          <el-form-item size="mini" label="出货数量" prop="exportNum">
            <el-input v-model="selfTask.exportNum" style="width: 80px" />
          </el-form-item>
          <el-form-item v-if="showBook" size="mini" label="版序">
            <el-input v-model="selfTask.editionOrder" style="width: 80px" />
          </el-form-item>
          <el-form-item v-if="showBook" size="mini" label="开数">
            <el-input v-model="selfTask.openNumber" style="width: 80px" />
          </el-form-item>
          <el-form-item v-if="showBook" size="mini" label="令数">
            <el-input v-model="selfTask.causeNumber" style="width: 80px" />
          </el-form-item>
        </div>
      </el-form>
    </div>
    <!-- 主体 -->
    <div class="main">
      <div class="prod-remark">
        <div class="remark-label">产品备注：</div>
        <el-input
          v-model="selfTask.prodRemark"
          readonly
          size="mini"
          type="textarea"
        />
      </div>
      <el-table
        highlight-current-row
        :header-cell-style="{ 'text-align': 'center' }"
        :data="selfTask.details"
        :cell-class-name="cellClass"
        style="width: 100%"
      >
        <el-table-column align="center" label="序号" type="index" width="50" />
        <template v-for="(item, index) in columnData">
          <el-table-column
            v-if="item.display"
            :key="index"
            :prop="item.field"
            :label="item.title"
            :width="item.width"
            align="center"
            :fixed="item.field === 'enabled' ? 'right' : false"
            :show-overflow-tooltip="false"
          >
            <template slot-scope="scope">
              <el-select
                v-if="handleColumn(scope.column.property)"
                v-model="scope.row[scope.column.property]"
                size="mini"
                :disabled="selfTask.state !== 'SAVED' && selfTask.state !== ''"
                multiple
                collapse-tags
                :placeholder="handlePlaceholder(scope.column.property)"
                @visible-change="$forceUpdate()"
              >
                <el-option
                  v-for="ele in handleSelectOptions(scope.column.property)"
                  :key="ele.id"
                  :label="ele.username ? ele.username : ele.name"
                  :value="ele.id"
                />
              </el-select>
              <el-select
                v-else-if="scope.column.property === 'projectIds'"
                v-model="scope.row.projectIds[0]"
                size="mini"
                :disabled="selfTask.state !== 'SAVED' && selfTask.state !== ''"
                collapse-tags
                :placeholder="handlePlaceholder(scope.column.property)"
                @visible-change="$forceUpdate()"
              >
                <el-option
                  v-for="ele in handleSelectOptions(scope.column.property)"
                  :key="ele.id"
                  :label="ele.username ? ele.username : ele.name"
                  :value="ele.id"
                />
              </el-select>
              <!-- 受检数量 -->
              <el-input-number
                v-else-if="scope.column.property === 'number'"
                v-model="scope.row[scope.column.property]"
                size="mini"
                :step="1"
                :disabled="selfTask.state !== 'SAVED' && selfTask.state !== ''"
                :max="Number(selfTask.number) || 1"
                :min="Number(scope.row['passNumber']) || 1"
                @change="detailsNum(scope.row)"
              />
              <!-- 合格数量 selfTask.number -->
              <el-input-number
                v-else-if="scope.column.property === 'passNumber'"
                v-model="scope.row[scope.column.property]"
                size="mini"
                :step="1"
                :min="0"
                :disabled="selfTask.state !== 'SAVED' && selfTask.state !== ''"
                :max="Number(scope.row['number']) || 0"
                @change="detailsPassNum(scope.row)"
              />
              <el-input
                v-else-if="scope.column.property === 'problem'"
                v-model="scope.row[scope.column.property]"
                :readonly="selfTask.state !== 'SAVED' && selfTask.state !== ''"
                size="mini"
              />
              <span v-else-if="scope.column.property === 'passRate'">
                {{
                  (scope.row["passNumber"] / scope.row["number"]) | rateFilter
                }}
                %
              </span>

              <el-input
                v-else-if="
                  scope.column.property === 'result' ||
                    scope.column.property === 'remark'
                "
                v-model="scope.row[scope.column.property]"
                size="mini"
                :readonly="selfTask.state !== 'SAVED' && selfTask.state !== ''"
              />
            </template>
          </el-table-column>
        </template>
        <el-table-column min-width="10" />
        <el-table-column label="操作" align="center" width="60" fixed="right">
          <template slot-scope="scope">
            <el-button
              icon="el-icon-delete"
              size="mini"
              type="danger"
              :disabled="selfTask.state !== 'SAVED' && selfTask.state !== ''"
              class="delOld"
              @click="delOld(scope)"
            />
          </template>
        </el-table-column>

        <el-table-column width="100" fixed="right">
          <template slot="header">
            <div class="plus">
              <el-button
                size="mini"
                :disabled="selfTask.state !== 'SAVED' && selfTask.state !== ''"
                icon="el-icon-plus"
                @click="addNew"
              />
              <columnEditor :table-column="columnData" />
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <!-- 底部 -->
    <div class="footer">
      <div class="remark">
        <div style="padding: 5px">备注：</div>
        <textarea v-model="selfTask.remark" class="remark-input" />
      </div>
      <div class="order-number">
        <div class="bottom-btns-left">
          <!-- 任务条数 -->
          <el-button
            class="filter-item"
            size="mini"
            :disabled="selfTask.state !== 'SAVED' && selfTask.state !== ''"
            @click="showTaskList = !showTaskList"
          >导入单据: {{ taskNum }}</el-button>
          <el-button
            v-permission="['admin', 'qc:add']"
            class="save"
            :disabled="
              selfTask.state
                ? selfTask.state === 'SAVED'
                  ? false
                  : true
                : false
            "
            icon="el-icon-folder-opened"
            @click="handleSubmit('SAVED')"
          >保存</el-button>
          <el-button
            v-permission="['admin', 'qc:review']"
            icon="el-icon-search"
            class="review"
            :disabled="!(selfTask.state === 'SAVED')"
            @click="handleSubmit('REVIEWED')"
          >审核</el-button>

          <el-button
            v-permission="['admin', 'qc:unreview']"
            icon="el-icon-zoom-in"
            :disabled="!(selfTask.state === 'REVIEWED')"
            class="unreview"
            @click="handleSubmit('UNREVIEWED')"
          >反审核</el-button>
          <el-button
            v-permission="['admin', 'qc:finish']"
            icon="el-icon-circle-check"
            :disabled="
              selfTask.state === 'FINISHED' ||
                !selfTask.state ||
                selfTask.state === 'SAVED'
            "
            class="completed"
            @click="handleSubmit('FINISHED')"
          >完成</el-button>
          <template-print
            v-if="
              selfTask.state == 'REVIEWED' ||
                selfTask.state === 'FINISHED' ||
                selfTask.state === 'SAVED'
            "
            :module-name="'QC'"
            :print-template="printTemplate"
            style="margin-bottom: 5px; display: inline-block"
          />
        </div>
        <div class="bottom-btns-right">
          <div class="right" style="margin-right: 100px">
            审核时间：
            <div>{{ selfTask.reviewTime }}</div>
          </div>
          <div class="right">
            生成日期：
            <div>{{ selfTask.gmtCreate }}</div>
          </div>
        </div>
      </div>
    </div>
    <el-dialog
      v-if="isShowProcess"
      class="process-dialog"
      title="工单工艺选择"
      append-to-body
      :visible.sync="isShowProcess"
      width="70%"
    >
      <processSelector3 @processChange="receiveProcess" />
    </el-dialog>
    <!-- 任务列 -->
    <el-dialog append-to-body :visible.sync="showTaskList" width="70%">
      <span slot="title">质检任务列表</span>
      <taskList
        ref="taskList"
        :type-options="selectOptions.typeOptions"
        @taskToDetail="taskToDetail"
      />
    </el-dialog>

    <!-- 备注双击选择 -->
    <el-dialog
      class="process-dialog"
      title="工单选择"
      append-to-body
      :visible.sync="dbllook"
      width="60%"
      lock-scroll
    >
      <WorkQuery @dblprocessChanges="dblprocessChanges" />
    </el-dialog>
  </div>
</template>

<script>
import {
  getQcType,
  getQcProjects,
  getQcStandards,
  getQcMethods,
  qcOperating,
  qcFinish,
  unReview,
  qcReview,
  getTaskNum,
  qcSave,
  getQcResult,
  getplanList,
  getEditCulomn,
  qcclock
} from '@/api/qc/quality/index.js'
import { parseArr, rateFilter } from '@/utils/parsearr'
import columnEditor from '@/components/ColumnEditor'
import processSelector3 from '@/components/processSelector3'
import bus from '@/utils/bus'
import taskList from '../module/taskList'
import WorkQuery from './workQuery.vue'
import TemplatePrint from '@/components/TemplatePrint'
// 任务详情
const defaultForm = {
  actualProdSize: '',
  code: '',
  gmtCreate: '',
  reviewTime: '',
  workCode: '',
  number: '',
  passNumber: null,
  deliveryTime: '',
  prodName: '',
  company: '',
  prodSize: '',
  processId: '',
  processName: '',
  type: '',
  typeDesc: '',
  result: null,
  resultDesc: '',
  plan: null,
  planDesc: '',
  finishTime: '',
  finishPeople: '',
  workGroup: null,
  workId: '',
  workProcessId: '',
  details: [],
  remark: '',
  prodRemark: '',
  state: '',
  qcPlanId: '',
  prodDate: '',
  prodNum: '',
  exportNum: '',
  editionOrder: '',
  openNumber: '',
  causeNumber: ''
}

export default {
  name: 'Tasksheet',

  components: {
    columnEditor,
    taskList,
    processSelector3,
    WorkQuery,
    TemplatePrint
  },

  filters: {
    rateFilter
  },
  props: {
    // eslint-disable-next-line vue/require-default-prop
    tasksheet: {
      type: Object
    },
    title: {
      type: String,
      required: true
    },
    // 禁用工艺弹窗
    processDisabled: {
      type: Boolean,
      default: false
    },
    showDetail: {
      type: Boolean
    }
  },
  data() {
    // 校验合格数量
    const validatorPassNumber = (rule, value, callback) => {
      const r = /^(\d|([1-9]\d+))(\.\d{1,2})?$/
      value = Number(value)
      if (!r.test(value)) {
        callback(new Error('合格数量无效'))
      } else if (value > Number(this.selfTask.number)) {
        callback(new Error('大于质检数量'))
      } else {
        callback()
      }
    }
    // 校验质检数量
    const validatorNumber = (rule, value, callback) => {
      const r = /^(\d|([1-9]\d+))(\.\d{1,2})?$/
      value = Number(value)
      if (!r.test(value) || value === 0) {
        callback(new Error('质检数量无效'))
      } else if (value < Number(this.selfTask.passNumber)) {
        callback(new Error('小于合格数量'))
      } else {
        callback()
      }
    }
    // 校验工单号
    const validateWorkCode = (rule, value, callback) => {
      if (!value) {
        callback(new Error('不能为空'))
      } else {
        callback()
      }
    }
    // 校验检验类别
    const validateType = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请选择检验结果'))
      } else {
        callback()
      }
    }

    return {
      showBook: false,
      dbllook: false,
      // 下拉选项
      selectOptions: {
        // 检验结果
        rerultOptions: [],

        planList: [],
        // 质检类别
        typeOptions: [],
        // 质检项目
        projects: [],
        // 检验标准
        standards: [],
        // 检验方式
        qcMethods: [],
        // 质检人
        qcPeople: []
      },
      // 任务详情
      selfTask: {
        actualProdSize: '',
        code: '',
        gmtCreate: '',
        reviewTime: '',
        workCode: '',
        number: '',
        passNumber: null,
        deliveryTime: '',
        prodName: '',
        company: '',
        prodSize: '',
        processId: '',
        processName: '',
        type: '',
        typeDesc: '',
        result: null,
        resultDesc: '',
        plan: null,
        planDesc: '',
        finishTime: '',
        finishPeople: '',
        workGroup: null,
        workId: '',
        workProcessId: '',
        details: [],
        remark: '',
        prodRemark: '',
        state: '',
        qcPlanId: '',
        prodDate: '',
        prodNum: '',
        exportNum: '',
        editionOrder: '',
        openNumber: '',
        causeNumber: ''
      },
      // 显示工序弹窗
      isShowProcess: false,
      // 列配置
      columnData: [],
      // 表单校验
      rules: {
        number: [{ validator: validatorNumber, trigger: 'change' }],
        passNumber: [
          { required: true, message: '不能为空', trigger: 'blur' },
          { validator: validatorPassNumber, trigger: 'change' }
        ],
        // workCode: [
        //   { required: true, message: '工单号不能为空', trigger: 'blur' },
        //   { validator: validateWorkCode, trigger: 'change' }
        // ],
        type: [{ required: true, validator: validateType, trigger: 'change' }],
        // qcPlanId: [
        //   { required: true, message: '不能为空', trigger: 'change' }
        // ],
        result: [
          { required: true, message: '请选择检验结果', trigger: 'change' }
        ]
      },
      // 显示任务列
      showTaskList: false,
      // 质检类别
      typeOptions: [],
      // 任务条数
      taskNum: '',
      printTemplate: {
        // 打印数据
        main: [],
        details: []
      }
    }
  },
  watch: {
    tasksheet: {
      handler(val) {
        if (val) {
          val.prodNames = val.prodName + val.partName
          if (val.businessType === 'BOOK' || val.businessType === 'PRESS') {
            this.showBook = true
          }
          Object.assign(this.selfTask, JSON.parse(JSON.stringify(val)))
          if (this.selfTask.state === 'REVIEWED') {
            this.printParams()
          }
        }

        if (this.selfTask.details) {
          this.selfTask.details = []
          this.addNew()
        } else if (
          Array.isArray(this.selfTask.details) &&
          this.selfTask.details.length === 0
        ) {
          this.addNew()
        }
      },
      deep: true
    },
    showDetail(val) {
      if (!val) {
        Object.assign(this.selfTask, defaultForm)
      } else {
        this.$refs.taskform.clearValidate()
      }
    }
  },
  mounted() {
    this.getTaskNum()
    if (this.tasksheet) {
      // console.log(this.tasksheet,1);
      this.tasksheet.prodNames =
        this.tasksheet.prodName + this.tasksheet.partName
      if (
        this.tasksheet.businessType === 'BOOK' ||
        this.tasksheet.businessType === 'PRESS'
      ) {
        this.showBook = true
      }
      Object.assign(this.selfTask, JSON.parse(JSON.stringify(this.tasksheet)))
      this.$nextTick(() => {
        this.selfTask.details = [...this.tasksheet.details]
      })
    }

    if (this.selfTask.details === null || this.selfTask.details === undefined) {
      this.selfTask.details = []
      this.addNew()
    } else if (
      Array.isArray(this.selfTask.details) &&
      this.selfTask.details.length === 0
    ) {
      this.addNew()
    }

    this.getQcType()
    this.getQcProjects()
    this.getQcStandards()
    this.getQcMethods()
    this.qcOperating()
    this.getQcResult()
    this.getplanList()
    this.getEditCulomn()
    this.printParams()
  },
  methods: {
    qcclocks(a) {
      console.log(a, 'qcclocks')
      qcclock(a)
        .then((res) => {
          if (res.success) {
            this.selfTask.details = []
            if (
              this.selfTask.details.length !== 0 &&
              (this.selfTask.details[0].methodIds.length == 0 ||
                this.selfTask.details[0].projectIds.length == 0 ||
                this.selfTask.details[0].standardIds.length == 0)
            ) {
              for (let i = 0; i < res.data.content.slaves.length; i++) {
                this.selfTask.details.push({
                  methodIds: res.data.content.slaves[i].methodIds,
                  number: this.selfTask.number,
                  passNumber: this.selfTask.number,
                  passRate: '',
                  problem: '',
                  projectIds: res.data.content.slaves[i].projectIds,
                  qcId: '',
                  qcPeople: [],
                  standardIds: res.data.content.slaves[i].standardIds,
                  remark: res.data.content.slaves[i].remark,
                  prodRemark: res.data.content.slaves[i].prodRemark,
                  result: res.data.content.slaves[i].result
                })
              }
            } else {
              for (let i = 0; i < res.data.content.slaves.length; i++) {
                this.selfTask.details.push({
                  methodIds: res.data.content.slaves[i].methodIds,
                  number: this.selfTask.number,
                  passNumber: this.selfTask.number,
                  passRate: '',
                  problem: '',
                  projectIds: res.data.content.slaves[i].projectIds,
                  qcId: '',
                  qcPeople: [],
                  standardIds: res.data.content.slaves[i].standardIds,
                  remark: res.data.content.slaves[i].remark,
                  prodRemark: res.data.content.slaves[i].prodRemark
                })
              }
            }
          }
        })
        .catch(() => {})
        .finally(() => {
          this.loading = false
        })

      // console.log(this.selectOptions.planList[a].label.id);
    },
    // 接收数据
    async dblprocessChanges(val) {
      // console.log(val,4)
      if (val.businessType === 'BOOK' || val.businessType === 'PRESS') {
        this.showBook = true
      }
      this.dbllook = false
      this.selfTask.workCode = val.code // 工单号
      this.selfTask.prodName = val.prodName // 成品名称
      // 成品名称加部件名称
      this.selfTask.prodNames = val.prodName
      this.selfTask.deliveryTime = val.deliveryTime // 交货时间
      // this.selfTask.number//本次质检数量
      // 合格数量
      this.selfTask.actualProdSize = val.actualProdSize // 实际成品尺寸
      this.selfTask.company = val.customerName // 客户名称
      this.selfTask.prodSize = val.prodSpec // 产品尺寸
      this.selfTask.processName = val.processName // 质检工序
      this.selfTask.finishTime = val.finishTime // 完工时间
      this.selfTask.finishPeople = val.finishManName // 完工人
      this.selfTask.prodNum = val.prodNum // 生产数量
      
      this.selfTask.workId = val.id
    },
    // 质检项目
    async getQcProjects() {
      const res = await getQcProjects()
      if (res.success) {
        this.selectOptions.projects = res.data.content
      }
    },
    // 质检标准
    async getQcStandards() {
      const res = await getQcStandards()
      if (res.success) {
        this.selectOptions.standards = res.data.content
      }
    },
    // 质检方式
    async getQcMethods() {
      const res = await getQcMethods()
      if (res.success) {
        this.selectOptions.qcMethods = res.data.content
      }
    },
    // 表格单元格类名
    cellClass({ row, column, rowIndex, columnIndex }) {
      return 'cellclass'
    },
    // 获取任务条数
    async getTaskNum() {
      const res = await getTaskNum()
      if (res.success) {
        this.taskNum = res.data.content
      }
    },
    // 保存
    async qcSave(data, callback) {
      if (!this.selfTask.passNumber) {
        this.$message.warning('请输入合格数量')
        return false
      }
      // console.log(data)
      const res = await qcSave(data)
      if (res.success) {
        this.selfTask = res.data.content
        this.$message.success("保存成功！");
        // this.$refs.taskList.crud.refresh()
        bus.$emit('shuaxin')
        callback && callback()
      }
    },
    // 审核
    async qcReview(id, callback) {
      if (!this.selfTask.passNumber) {
        this.$message.warning('请输入合格数量')
        return false
      }
      const res = await qcReview(id)
      if (res.success) {
        this.selfTask = res.data.content
        this.$message.success("审核成功！");
        callback && callback()
      }
    },
    // 反审核
    async unReview(id, callback) {
      const res = await unReview(id)
      if (res.success) {
        this.selfTask = res.data.content
        this.$message.success("反审核成功！");
        callback && callback()
      }
    },
    // 完成
    async qcFinish(id, callback) {
      const res = await qcFinish(id)
      if (res.success) {
        this.selfTask = res.data.content
        this.$message({
          message: '该质检单已完成',
          type: 'success'
        })
        callback && callback()
      }
    },
    // 查询质检人
    async qcOperating() {
      const res = await qcOperating()
      if (res.success) {
        this.selectOptions.qcPeople = res.data.content
      }
    },
    // 检验类别
    async getQcType() {
      const res = await getQcType()
      if (res.success) {
        this.selectOptions.typeOptions = parseArr(res.data)
      }
    },
    // 检验结果
    async getQcResult() {
      const res = await getQcResult()
      if (res.success) {
        // console.log(res);
        // this.selectOptions.rerultOptions = parseArr(res.data)
        this.selectOptions.rerultOptions = res.data.content
      }
    },

    async getplanList() {
      const res = await getplanList()
      if (res.success) {
        this.selectOptions.planList = parseArr(res.data.content)
        // console.log(res.data.content, 4546687987);
      }
    },
    // 判断列的键
    handleColumn(property) {
      return !!(
        property === 'standardIds' ||
        property === 'methodIds' ||
        property === 'qcPeople'
      )
    },
    // 判断下拉选项遍历的数组
    handleSelectOptions(property) {
      let options = []
      if (property === 'projectIds') {
        options = this.selectOptions.projects
      } else if (property === 'standardIds') {
        options = this.selectOptions.standards
      } else if (property === 'methodIds') {
        options = this.selectOptions.qcMethods
      } else {
        options = this.selectOptions.qcPeople
      }
      return options
    },
    // 判断placeholder
    handlePlaceholder(property) {
      let str = ''
      if (property === 'projectIds') {
        str = '选择质检项目'
      } else if (property === 'standardIds') {
        str = '选择检验标准'
      } else if (property === 'methodIds') {
        str = '选择检验方式'
      } else if (property === 'qcPeople') {
        str = '选择质检人'
      } else {
        str = this.$store.state.user.user.username
      }
      return str
    },
    // 判断计数器的number
    detailsNum(val) {
      if (!val.number) val.number = this.selfTask.number
    },
    // 判断计数器的passNum
    detailsPassNum(val) {
      // this.selfTask.passNumber = val.passNumber
      this.$nextTick(() => {
        if (!val.passNumber) val.passNumber = 0
      })
    },
    // 处理主单合格数量为零的情况
    selfTaskPassNum() {
      if (!Number(this.selfTask.passNumber)) this.selfTask.passNumber = 0
    },
    // 添加新数据
    addNew() {
      this.$nextTick(() => {
        this.selfTask.details.push({
          methodIds: [],
          number: this.selfTask.number,
          passNumber: this.selfTask.passNumber,
          passRate: '',
          problem: '',
          projectIds: [],
          qcId: '',
          qcPeople: [],
          standardIds: []
        })
      })
    },
    // 删除
    delOld({ $index, row, column }) {
      if (this.selfTask.details.length === 1) {
        this.$message.error('只剩最后一条任务了！')
        return
      }
      this.selfTask.details.splice($index, 1)
    },
    // 提交
    handleSubmit(val) {
      this.$refs['taskform'].validate((valid) => {
        if (valid) {
          try {
            this.selfTask.details.forEach((item) => {
              if (item.projectIds.length === 0) {
                this.$message.error('质检项目不能为空！')
                throw new Error('报错了')
              }
            })

            if (val === 'SAVED') {
              this.qcSave(this.selfTask, this.callback)
            } else if (val === 'REVIEWED') {
              if (!this.selfTask.result) {
                this.$message.error(
                  '检验结果不能为空，请填写检验结果保存后再审核'
                )
                return
              }
              this.qcReview(this.selfTask.id, this.callback)
            } else if (val === 'UNREVIEWED') {
              this.unReview(this.selfTask.id, this.callback)
            } else if (val === 'FINISHED') {
              this.qcFinish(this.selfTask.id, this.callback)
            }
          } catch (err) {
            console.log(err)
          }
        } else {
          return
        }
      })
    },
    // 刷新质量检验页的任务条数和表格
    callback() {
      bus.$emit('shuaxin')
      this.getTaskNum()
    },
    // 列配置
    async getEditCulomn() {
      const res = await getEditCulomn()
      if (res.success) {
        this.columnData = res.data.content
        // console.log(this.columnData, 111)
      }
    },
    // 接收工序
    receiveProcess(val) {
      // console.log(val,3);
      if (val.businessType === 'BOOK' || val.businessType === 'PRESS') {
        this.showBook = true
      }
      this.selfTask.actualProdSize = val.actualProdSize
      this.selfTask.company = val.customerName
      this.selfTask.deliveryTime = val.deliveryTime
      this.selfTask.number = val.number
      this.selfTask.workCode = val.workCode
      this.selfTask.prodName = val.prodName
      this.selfTask.prodNames = val.prodName + val.partName
      this.selfTask.prodSize = val.prodSpec
      this.selfTask.processId = val.processId
      this.selfTask.processName = val.processName
      this.selfTask.workGroup = val.workGroup
      this.selfTask.workId = val.workId
      this.selfTask.workProcessId = val.workProcessId
      this.selfTask.finishTime = val.finishTime
      this.selfTask.finishPeople = val.finishPeopleName
      this.selfTask.qcPlanId = val.qcPlanId
      this.selfTask.prodNum = val.prodNum // 生产数量
      this.isShowProcess = false
    },
    taskToDetail(detail) {
      console.log(detail,"23123123");
      if (detail.businessType === 'BOOK' || detail.businessType === 'PRESS') {
        this.showBook = true
      }
      this.selfTask = detail
      this.selfTask.prodNames = detail.prodName + detail.partName
      if (!this.selfTask.details || this.selfTask.details.length === 0) {
        this.selfTask.details = []
        this.addNew()
      }
      this.showTaskList = false
    },
    /**
     * 打印数据
     */
    printParams() {
      this.printTemplate.main = []
      this.printTemplate.details = []
      // ------------打印数据start
      // console.log(this.selfTask.details);
      this.selfTask.details.forEach((item) => {
        item.methodIds = '[' + item.methodIds + ']'
        item.standardIds = '[' + item.standardIds + ']'
      })
      const printDataObj = JSON.parse(JSON.stringify(this.selfTask))
      this.printTemplate.details = JSON.parse(
        JSON.stringify(
          printDataObj.details.map((item) => {
            this.$set(item, 'projectNames', item.projectNames.join(','))
            this.$set(item, 'methodNames', item.methodNames.join(','))
            this.$set(item, 'standardNames', item.standardNames.join(','))
            return item
          })
        )
      )
      delete printDataObj.details
      printDataObj.factory = this.$store.getters.user.factory
      this.printTemplate.main.push(printDataObj)
    }
  }
}
</script>

<style lang="scss" scoped>
.iconSpan {
  background-color: transparent;
  border: none;
  color: #ccc;
  padding: 10px 0 0 0;
  &:hover {
    background-color: transparent;
    color: #ccc;
  }
}
// 列设置
.plus > ::v-deep .comp .comp_btn {
  right: 11px;
  top: -8px;
  padding: 2px;
  border: none;
  // background-color: #999da5;
  // color: #ffffff;
}

// 加号
.plus {
  display: flex;
  align-items: center;
  .el-button {
    padding: 6px 12px;
    border: none;
    background-color: #999da5;
    color: #ffffff;
  }
}

// 表单
::v-deep .el-form-item__label {
  padding: 0;
  margin-right: 5px;
  text-align: left;
  height: 30px;
  line-height: 30px;
  vertical-align: baseline;
}
.el-form {
  // padding: 5px;
  // font-size: 12px;
  // color: #696a6b;
  // background-image: linear-gradient(90deg, #e2e1e1 68%, #ececec 100%),
  //   linear-gradient(#ececec, #ececec);
  // border-bottom-left-radius: 4px;
  // border-bottom-right-radius: 4px;
  ::v-deep .el-form-item__content {
    // height: 30px !important;
    // line-height: 30px !important;
    vertical-align: baseline;
  }
  ::v-deep .el-input__inner {
    padding: 0;
    height: 20px;
    line-height: 20px !important;
    background-color: #fafafa;
    border: none;
    color: #909296;
  }
  // ::v-deep .el-input__suffix {
  //   top: -3px !important;
  // }
  // ::v-deep .el-input {
  //   height: 100%;
  // }
  ::v-deep .el-form-item__error {
    top: 67%;
  }
  // ::v-deep .el-select__caret {
  //   line-height: 30px !important;
  // }
  .el-form-item {
    height: 30px;
    margin-right: 5px;
    margin-bottom: 0;
    ::v-deep .el-form-item__content {
      height: 100%;
      // width: 65%;
    }
  }
} //表格
.el-table {
  ::v-deep .el-table td.cellclass {
    text-align: center !important;
  }
  ::v-deep th {
    height: 23px !important;
    padding: 0 !important;
    background-color: #999da5;
    border-radius: 2px;
    border: solid 1px rgba(0, 0, 0, 0.15);
    font-size: 12px;
    font-weight: normal;
    color: #ffffff;
  }

  .el-button.delOld {
    padding: 0;
    border: none;
    width: 16px;
    height: 16px;
    background-color: rgba(255, 255, 255, 0.1);
    color: #676767;
    ::v-deep .el-icon-delete {
      font-size: 16px;
    }
  }
  ::v-deep .el-select {
    min-width: 130px;
    width: 100%;
  }
  ::v-deep td {
    padding: 0;
    .cell {
      padding: 0;
    }
  }
  ::v-deep table {
    background-color: #ececec;
  }
  ::v-deep .el-table__row:nth-of-type(odd) {
    background-color: rgba(250, 250, 250, 0.1);
  }
  ::v-deep .el-table__row:nth-of-type(even) {
    background-color: #ececec;
    border-radius: 5px;
    td:first-child {
      border-top-left-radius: 10px;
      border-bottom-left-radius: 10px;
    }
    td {
      background-color: #fff;
    }
  }
  ::v-deep .el-input-number {
    width: 100%;
    height: 28px !important;
    min-width: 110px !important;
    line-height: 28px !important;
    .el-input__inner {
      height: 28px !important;
      line-height: 28px !important;
    }
  }
  ::v-deep .el-input-number__decrease {
    height: 24px;
    top: 2px;
    line-height: 24px;
  }
  ::v-deep .el-input-number__increase {
    height: 24px;
    top: 2px;
    line-height: 24px;
  }
}

// 工艺弹窗
.process-dialog {
  ::v-deep .el-dialog__body {
    padding: 0 20px;
  }
}
.create-task {
  padding-bottom: 0;
  background-color: #fafafa;
  min-width: 862px;
  // 头部
  .dialog-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 29px;
    padding: 6px 10px;
    font-size: 12px;
    background-image: linear-gradient(90deg, #e2e1e1 68%, #ececec 100%),
      linear-gradient(#ececec, #ececec);
    border-top-left-radius: 4px;
    border-top-right-radius: 4px;
    div:first-child {
      padding-top: 3px;
      font-weight: bold;
      color: #4a4a4a;
    }

    .detail-code {
      margin-right: 20px;
      span:first-child {
        padding: 0 6px;
      }
    }

    .el-button,
    .el-button--small {
      display: flex;
      align-items: center;
      padding: 0;
      border: none;
      color: #676767;
      margin-right: 16px;
      margin-left: 0;
      font-size: 12px;
      background-color: #e3e2e2;
      ::v-deep i {
        color: #6f6f6f;
        font-size: 16px;
      }
    }
    .save {
      margin-left: 42px;
    }
  }
  .task-header {
    .el-form-top {
      padding: 2px 10px;
      background-image: linear-gradient(#fafafa, #fafafa),
        linear-gradient(#edf4f9, #edf4f9);
      border-radius: 4px;
      border: solid 1px #b6b6b6;
      margin-bottom: 5px;
    }
  }
  // 主体
  .main {
    .prod-remark {
      padding: 2px 15px 10px;
      .remark-label {
        width: 100px;
        padding-bottom: 2px;
      }
      ::v-deep .el-textarea__inner {
        max-width: 100%;
        min-width: 100%;
        max-height: 260px;
        border: 1px solid #ccc;
        border-radius: 6px;
        outline: none;
        &::-webkit-input-placeholder {
          /* WebKit browsers */
          padding: 2px 0 0 5px;
          color: #696a6b;
        }
      }
    }
    background-color: #fafafa;
    .txt {
      padding: 10px;
      color: #696a6b;
    }
  }
  // 底部
  .footer {
    margin-top: 15px;
    padding: 5px 7px;
    background-color: #ececec;
    font-size: 12px;
    border-radius: 5px;
    .remark {
      width: 100%;
      height: auto;
      .remark-input {
        max-width: 100%;
        min-width: 100%;
        max-height: 260px;
        min-height: 60px;
        border: 1px solid #ccc;
        border-radius: 6px;
        outline: none;
        &::-webkit-input-placeholder {
          /* WebKit browsers */
          padding: 2px 0 0 5px;
          color: #696a6b;
        }
      }
    }
    .order-number {
      display: flex;
      padding: 12px 19px 7px 0;
      justify-content: space-between;
      .bottom-btns-right {
        display: flex;
        align-items: center;
        .right {
          display: flex;
          justify-content: space-between;
          align-items: center;
          div:last-child {
            color: #8f8f8f;
            font-size: 12px;
            font-weight: bold;
            div:last-child {
              font-weight: normal;
            }
          }
        }
      }
    }
  }
}
::v-deep .prodDatetime .el-input__inner {
  margin-left: 30px !important;
}
</style>
