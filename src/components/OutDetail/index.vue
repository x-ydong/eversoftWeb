<template>
  <!-- 外协单详情 -->
  <el-dialog
    class="detail-dialog"
    append-to-body
    :visible.sync="show"
    width="70%"
  >
    <div class="detail">
      <!-- 头部 -->
      <div class="header">
        <el-button
          v-if="importFlag"
          v-permission="['admin', 'out:add']"
          type="info"
          size="mini"
          plain
          @click="showTask = !showTask"
        >
          {{ `导入单据(${taskCount})` }}
        </el-button>
        <el-button
          type="info"
          plain
          size="mini"
          @click="showMaterialMultipel"
        >
          导入物料
        </el-button>
        <el-button
          v-permission="['admin', 'out:add']"
          :disabled="
            mainform.state
              ? mainform.state === 'SAVED'
                ? false
                : true
              : false
          "
          type="info"
          size="mini"
          plain
          :loading="saveLoading"
          @click="outSave"
        >
          发送
        </el-button>
      </div>
      <!-- 主单信息 -->
      <el-form
        v-show="!temporary"
        ref="mainform"
        class="mainform"
        inline
        :model="mainform"
        size="small"
        label-width="85px"
        :rules="mainRules"
      >
        <el-form-item prop="companyName" label="外协单位:">
          <el-input
            v-model="mainform.companyName"
            placeholder="外协单位"
            readonly
            suffix-icon="el-icon-arrow-right"
            @click.native="showCompany = !showCompany"
          />
        </el-form-item>
        <el-form-item prop="companyLinkMan" label="联系人:">
          <el-input v-model.trim="mainform.companyLinkMan" clearable readonly />
        </el-form-item>
        <el-form-item prop="tel" label="电话:">
          <el-input v-model.trim="mainform.tel" clearable readonly />
        </el-form-item>
        <el-form-item prop="address" label="地址:">
          <el-input v-model.trim="mainform.address" clearable readonly />
        </el-form-item>
        <el-form-item label="外协编号:">
          <el-input v-model="mainform.placeholder" readonly />
        </el-form-item>
        <el-form-item prop="deliveryId" label="交货方式:">
          <el-select v-model="mainform.deliveryId" placeholder="交货方式">
            <el-option
              v-for="item in options.delivery"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item prop="amount" label="总金额:">
          <el-input v-model.trim="mainform.amount" clearable />
        </el-form-item>
        <el-form-item prop="billTime" label="开单日期:" class="creat-time">
          <el-date-picker
            v-model="mainform.billTime"
            :clearable="false"
            type="datetime"
            placeholder="开单日期"
          />
        </el-form-item>

        <el-form-item prop="mainPrice" label="总单价:">
          <el-input v-model.trim="mainform.mainPrice" clearable />
        </el-form-item>
        <el-form-item prop="mainRemark" label="总备注:">
          <el-input v-model.trim="mainform.mainRemark" clearable />
        </el-form-item>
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
              <div class="btn-del" @click="btnDel(index)">×</div>
            </div>
          </div>

          <div v-show="!temporary" class="plus" @click="plusTask">+</div>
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
          <el-form-item label="工单号:" prop="workCode">
            <el-input
              v-model="item.workCode"
              readonly
              @click.native="showProcessSelector = true"
            >
              <i slot="suffix" class="el-input__icon el-icon-arrow-right" />
            </el-input>
          </el-form-item>
          <el-form-item label="产品名称:">
            <el-input v-model="item.prodName" readonly />
          </el-form-item>
          <el-form-item label="档案编号:">
            <el-input v-model="item.archiveCode" readonly />
          </el-form-item>
          <el-form-item label="成品尺寸:">
            <el-input v-model="item.prodSize" readonly />
          </el-form-item>
          <el-form-item label="小料尺寸:">
            <el-input v-model="item.materialSpec" readonly />
          </el-form-item>
          <el-form-item label="部件名称:">
            <el-input v-model="item.partName" readonly />
          </el-form-item>
          <el-form-item label="小料开数:">
            <el-input v-model="item.openSize" readonly />
          </el-form-item>
          <el-form-item label="纸张名称:">
            <el-input v-model="item.paperWeightName" readonly />
          </el-form-item>
          <el-form-item label="印色:">
            <el-input v-model="item.color" readonly />
          </el-form-item>
          <el-form-item label="物料采购数:">
            <el-input v-model="item.materialPurchaseNumber" readonly />
          </el-form-item>
          <el-form-item label="任务数:">
            <el-input v-model="item.taskNumber" readonly />
          </el-form-item>
          <el-form-item label="工艺名称:">
            <el-input v-model="item.processName" readonly />
          </el-form-item>
          <el-form-item label="交货时间:">
            <el-input v-model="item.reqTime" readonly />
          </el-form-item>
          <el-form-item label="联拼数:">
            <el-input v-model="item.comboNumber" readonly />
          </el-form-item>
          <el-form-item prop="number" label="数量:">
            <el-input
              v-model="item.number"
              clearable
              @blur="handleMinorAmount('price')"
            />
          </el-form-item>
          <el-form-item prop="price" label="单价:">
            <el-input
              v-model="item.price"
              clearable
              @blur="handleMinorAmount('price')"
            />
          </el-form-item>
          <el-form-item label="其他金额:">
            <el-input v-model="item.otherPrice" readonly />
          </el-form-item>
          <el-form-item prop="amount" label="金额:">
            <el-input
              v-model="item.amount"
              clearable
              @blur="handleMinorAmount('amount')"
            />
          </el-form-item>
          <el-form-item class="gmt" prop="gmtReqFinish" label="完工日期:">
            <el-date-picker
              v-model="item.gmtReqFinish"
              type="datetime"
              placeholder="完工日期"
              :clearable="false"
            />
          </el-form-item>
          <el-form-item prop="wareMaterialName" class="ruku" label="入库:">
            <div>
              <el-tooltip
                class="item"
                effect="dark"
                :content="item.wareMaterialName"
                :disabled="!item.wareMaterialName"
                placement="top"
              >
                <el-input v-model="item.wareMaterialName" readonly />
              </el-tooltip>

              <el-tooltip
                class="item"
                effect="dark"
                content="是否自动取名"
                placement="right-end"
              >
                <el-checkbox v-model="item.isCheckWare" :disabled="temporary" />
              </el-tooltip>
            </div>
          </el-form-item>
          <el-form-item class="remark" label="备注:">
            <textarea
              v-model="item.remark"
              :style="{ width: minorformRemarkWidth }"
              class="remark-input"
              @dblclick="dblRemark = true"
            />
          </el-form-item>
          <el-form-item label="质检:" style="margin-right: 0">
            <el-switch
              v-model="item.qc"
              active-color="#ffffff"
              inactive-color="#1e1e1e"
            />
          </el-form-item>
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
              <el-input v-model="scope.row.number" @blur="tableInput" />
            </template>
          </el-table-column>
          <el-table-column prop="unit" label="单位" />
          <el-table-column label="备注">
            <template slot-scope="scope">
              <el-input
                v-model="scope.row.remark"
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
        <!-- 多选物料 -->
        <el-dialog
          class="material-dialog multiple-material"
          title="选择物料"
          append-to-body
          :visible.sync="showMultiple"
          width="60%"
          lock-scroll
        >
          <material :father-material="materialDtos" @reception="reception" />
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
          append-to-body
          :visible.sync="showTask"
          width="70%"
        >
          <task ref="taskList" @taskToDetail="taskToDetail" />
        </el-dialog>
      </div></div
  ></el-dialog>
</template>

<script>
import TemplatePrint from "@/components/TemplatePrint";
import { numberToUpper } from "@/utils/configuration.js";
import material from "@/components/material";
import outCompany from "@/components/OutCompany";
import processSelector3 from "@/components/processSelector3";
import processSelector4 from "@/components/processSelector4";
import task from "@/views/out/out/modul/taskList";
import {
  getDeliverTypes,
  outSave,
  outReview,
  outUnReview,
  outFinish,
  workProcessToDetail,
  outExamine,
} from "@/api/out/out/task.js";
import { getTaskCount } from "@/api/out/out/index.js";
import { getErpSettingData } from "@/api/system/sys";
import { getMaterialPlanNumber } from "@/api/base/material";
import {
  validatePrice,
  validateNumber,
  validateAmount,
  validateWorkCode,
} from "@/utils/validate.js";
import { parseTime } from "@/utils/index.js";

const defaultForm = {
  code: "",
  placeholder: "",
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
  state: "",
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
  props: {
    // 外协任务
    // eslint-disable-next-line vue/require-default-prop
    taskdata: {
      type: Array,
    },
    // 外协详情
    // eslint-disable-next-line vue/require-default-prop
    detailmainform: {
      type: Object,
    },
    // 标题
    title: {
      type: String,
      default: "新增外协单",
    },
    temporary: {
      type: Boolean,
      default: false,
    },
    showOutDetail: {
      type: Boolean,
      required: true,
    },
    // 是否显示导入
    importFlag: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      /* 发送按钮节流 */
      saveLoading: false,
      // 是否显示审批按钮
      showExamine: false,
      printTemplate: {
        // 打印数据
        main: [],
        details: [],
      },
      // 主单信息
      mainform: {
        code: "",
        placeholder: "",
        companyLinkMan: "",
        tel: "",
        address: "",
        companyName: "",
        deliveryId: "",
        amount: "",
        billTime: Date.now(),
        detailDtos: [],
        mainPrice: "",
        mainRemark: "",
        state: "",
      },
      mainRules: {
        // companyLinkMan: [{ validator: validateName, trigger: 'change' }],
        // tel: [{ validator: validatePhoneTwo, trigger: 'change' }],
        // address: [{ validator: validateAddr, trigger: 'change' }],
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
        // amount: [{ validator: validateAmount, trigger: 'change' }],
        billTime: [
          {
            required: true,
            message: "开单日期不能为空",
            trigger: "change",
          },
        ],
      },

      // 子单校验规则
      minorRules: {
        // workCode: [{ validator: validateWorkCode, trigger: 'change' }],
        number: [{ validator: validateNumber, trigger: "change" }],
        // : [{ validator: validatePrice, trigger: 'change' }],
        // amount: [{ validator: validateAmount, trigger: 'change' }],
        gmtReqFinish: [
          { required: true, message: "完工日期不能为空", trigger: "change" },
        ],
        // wareMaterialName: [
        //   { required: true, message: '入库不能为空', trigger: 'change' }
        // ]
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
      minorformRemarkWidth: "", // 子备注框的宽度
    };
  },
  computed: {
    show: {
      get() {
        return this.showOutDetail;
      },
      set(val) {
        this.$emit("update:showOutDetail", val);
      },
    },
  },
  watch: {
    /* 每次打开只能点击一次 发送 */
    showOutDetail(val) {},
    taskdata: {
      handler(newval, oldval) {
        // 任务刷新了 重新赋值给主单
        this.mainform.detailDtos = JSON.parse(JSON.stringify(newval));
      },
    },
    showOutDetail(val) {
      if (val) {
        // 如果一开始没有任务 添加一个
        if (this.mainform.detailDtos.length === 0) {
          this.plusTask();
        }
        this.$nextTick(() => {
          this.$refs.mainform.clearValidate();
          this.mainform.detailDtos.forEach((item, index) => {
            this.$refs[`form${index}`][0].clearValidate();
          });
        });
        this.getTaskCount();
      } else {
        Object.keys(defaultForm).forEach((key) => {
          this.mainform[key] = defaultForm[key];
        });
      }
    },
    detailmainform: {
      handler(newval, oldval) {
        // 外协详情刷新了 赋值给主单
        if (newval) {
          const obj = JSON.parse(JSON.stringify(newval));
          Object.keys(obj).forEach((key) => {
            this.mainform[key] = obj[key];
          });
          // Object.assign(this.mainform, JSON.parse(JSON.stringify(newval)))
        }
        // 赋值给占位符
        if (this.mainform.code) {
          this.mainform.placeholder = this.mainform.code;
        }
        // 显示第一个
        this.taskIdx = 0;
      },
      immediate: true,
    },
  },
  created() {
    // 如果传了任务 就赋值给主单
    if (this.taskdata) {
      this.mainform.detailDtos = JSON.parse(JSON.stringify(this.taskdata));
    }
    // 如果一开始没有任务 添加一个
    if (this.mainform.detailDtos.length === 0) {
      this.plusTask();
    }
    // 如果有外协详情 就赋值
    if (this.detailmainform) {
      Object.assign(this.mainform, this.detailmainform);
    }
    // code字段一开始没有 所以占位 有了code就赋值给占位的
    if (this.mainform.code) {
      this.mainform.placeholder = this.mainform.code;
    }
    this.printParams();
  },
  mounted() {
    this.getDeliverTypes();
    this.getTaskCount();
    this.getErpSettingData();
    if (this.temporary) {
      delete this.mainRules.companyName;
    }
    this.handleRemarkSize();
    window.addEventListener("resize", () => {
      this.handleRemarkSize();
    });
  },
  methods: {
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
    // 获取所有交货方式
    async getDeliverTypes() {
      const res = await getDeliverTypes();
      if (res.success) {
        this.options.delivery = res.data.content;
      }
    },
    // 外协单位改变
    companyChange(val) {
      const { address, linkman, name, mainPrice, mainRemark, tel, id } = val;
      this.mainform.address = address;
      this.mainform.companyLinkMan = linkman;
      this.mainform.companyId = id;
      this.mainform.companyName = name;
      this.mainform.tel = tel;
      this.mainform.mainPrice = mainPrice;
      this.mainform.mainRemark = mainRemark;
      this.showCompany = false;
    },
    // 点击标签栏
    taskChange(task, idx) {
      this.taskIdx = idx;
    },
    // 点击❌删除btn
    btnDel(idx) {
      if (this.mainform.detailDtos.length === 1) {
        this.$message.error("只剩最后一条任务了！");
        return;
      }
      this.mainform.detailDtos.splice(idx, 1);
      if (idx === 0) {
        this.taskIdx = 0;
      } else {
        this.taskIdx = idx - 1;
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
      });
    },
    // 接收选中的物料
    reception(val) {
      if (!val) return (this.showMultiple = false);
      if (val.length > 0) {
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
          });
        });
        this.mainform.detailDtos[this.taskIdx].materialDtos = arr2;
        this.showMultiple = false;
      }
    },
    // 删除物料
    delMaterial({ $index }) {
      // eslint-disable-next-line no-empty
      this.mainform.detailDtos[this.taskIdx].materialDtos.splice($index, 1);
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

            this.saveLoading = true;
            // 校验全部通过
            const res = await outSave(this.mainform);
            if (res.success) {
              this.saveLoading = false;
              this.$message({
                message: "外协成功",
                type: "success",
              });
              Object.assign(this.mainform, res.data.content);
              this.mainform.placeholder = this.mainform.code;
              this.$nextTick(() => {
                this.mainform.state = "SAVED";
              });
              this.taskIdx = 0;
              this.$emit("refresh");
              this.getTaskCount();
              this.show = false;
            } else {
              this.saveLoading = false;
            }
          } catch (err) {
            this.saveLoading = false;
          }
        } else {
          return;
        }
      });
    },
    // 审核外协单
    async review() {
      if (this.temporary || this.mainform.companyName) {
        if (!this.mainform.id) {
          this.$message({
            message: "请先保存外协单",
            type: "warning",
          });
          return false;
        }
        if (this.temporary || this.mainform.companyName) {
          const res = await outReview(this.mainform.id);
          if (res.success) {
            this.$message({
              message: "审核成功",
              type: "success",
            });
            this.mainform.state = res.data.content;
            this.$forceUpdate();
            this.$emit("refresh");
            this.$refs.taskList.crud.refresh();
            this.printParams();
          }
        } else {
          this.$message({
            message: "外协单位不能为空",
            type: "warning",
          });
          return false;
        }
      }
    },
    // 反审核外协单
    async outUnReview() {
      const res = await outUnReview(this.mainform.id);
      if (res.success) {
        this.$message({
          message: "反审核成功",
          type: "success",
        });
      }
      this.mainform.state = res.data.content;
      this.$forceUpdate();
      this.$emit("refresh");
      this.$refs.taskList.crud.refresh();
    },
    // 终止外协单
    async outFinish() {
      const res = await outFinish(this.mainform.id);
      if (res.success) {
        this.$message({
          message: "成功完成",
          type: "success",
        });
        this.mainform.state = res.data.content;
        this.$forceUpdate();
        this.$emit("refresh");
        this.$refs.taskList.crud.refresh();
      }
    },
    // 处理任务金额 数量 单价
    handleMinorAmount(val) {
      let { price, number, amount } = this.mainform.detailDtos[this.taskIdx];
      console.log("price, price", price);
      // debugger
      if (
        price == null ||
        price === "" ||
        price === undefined ||
        Number(price) === 0
      ) {
        price = 0;
        amount = 0;
        this.mainform.detailDtos[this.taskIdx].amount = 0;
      }
      if (Number(price) > 0 && Number(number) > 0 && val === "price") {
        this.mainform.detailDtos[this.taskIdx].amount = (
          price * number
        ).toFixed(this.amountDecimal);
      }
      if (Number(amount) > 0 && Number(number) > 0 && val === "amount") {
        this.mainform.detailDtos[this.taskIdx].price = (
          amount / number
        ).toFixed(this.priceDecimal);
      }

      // 处理总金额
      let totalAmount = 0;
      this.mainform.detailDtos.forEach(
        (item) => (totalAmount += Number(item.amount))
      );
      if (this.mainform.amount < totalAmount) {
        this.mainform.amount = totalAmount;
      }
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
        } = res.data.content;
        const obj = {
          materialSpec,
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
        };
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
              dtos =
                "物料名称：" +
                item.name +
                " 规格：" +
                item.size +
                " 数量：" +
                item.number +
                item.unit;
            } else {
              dtos =
                dtos +
                "/" +
                " 物料名称：" +
                item.name +
                " 规格：" +
                item.size +
                " 数量：" +
                item.number +
                item.unit;
            }
          });
          printDataObj.detailDtos[i].materialDtos = dtos;
        }
      }
      this.printTemplate.details = JSON.parse(
        JSON.stringify(printDataObj.detailDtos)
      );
      delete printDataObj.detailDtos;
      // 插入人民币大写
      printDataObj.amountUppercase = numberToUpper(printDataObj.amount);
      printDataObj.factory = this.$store.getters.user.factory;
      this.printTemplate.main.push(printDataObj);
      // console.log("aaaaa",printDataObj)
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

    handleRemarkSize() {
      this.$nextTick(() => {
        const minorform = document.getElementsByClassName("minorform")[0];
        if (minorform) {
          this.minorformRemarkWidth =
            parseInt(minorform.offsetWidth / 260) * 260 - 105 + "px";
        }
      });
    },
  },
};
</script>

<style lang="scss" scoped>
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
  }
}
.material-dialog {
  ::v-deep .el-dialog__body {
    padding: 0 20px 10px;
  }
}
.outcompany-dialog {
  ::v-deep .el-dialog__body {
    padding: 0 20px 5px;
  }
}
.process-dialog {
  ::v-deep .el-dialog__body {
    padding: 0 20px 5px;
  }
}
.detail-dialog {
  ::v-deep .el-dialog__header {
    padding: 5px;
  }
  ::v-deep .el-dialog__headerbtn {
    top: 19px;
    right: 19px;
    z-index: 999;
  }
  ::v-deep .el-dialog__body {
    padding: 0 10px 10px;
  }
}
.detail {
  .header {
    width: 100%;
    display: flex;
    align-items: center;
    height: 34px;
    background-color: #e2e0e1;
    padding: 6px;
    border-top-left-radius: 5px;
    border-top-right-radius: 5px;
    // .txt {
    //   margin: 0 10px;
    //   font-size: 14px;
    //   font-weight: bold;
    // }
    // .el-button {
    //   padding: 4px 10px;
    // }
  }
  // 主单
  .el-form {
    background-color: #ececec;
    ::v-deep .el-input__inner {
      width: 145px;
      height: 24px;
      padding: 0 4px;
    }
    .el-form-item {
      height: 30px;
      margin-bottom: 8px;
      ::v-deep .el-form-item__error {
        top: 82%;
      }
    }
    .creat-time {
      ::v-deep .el-date-editor {
        width: 145px;
      }
      ::v-deep .el-input__inner {
        width: 145px;
      }
      ::v-deep .el-input__prefix {
        display: none;
      }
    }
  }
  .mainform {
    border-bottom-left-radius: 5px;
    border-bottom-right-radius: 5px;
  }
  // 子单
  .minor {
    padding-top: 5px;
    .el-form.minorform {
      .remark {
        height: auto;
        width: calc(100% - 15px);
        margin-top: 6px;
        ::v-deep .el-form-item__content {
          width: calc(100% - 105px);
          .remark-input {
            max-width: 100%;
            min-width: 422px;
            max-height: 400px;
            min-height: 40px;
            padding: 5px 3px;
            outline: none;
          }
        }
      }
      .gmt {
        ::v-deep .el-date-editor {
          width: 145px;
        }
        ::v-deep .el-input__inner {
          width: 145px;
        }
        ::v-deep .el-input__prefix {
          display: none;
        }
      }
      .ruku {
        ::v-deep .el-form-item__content {
          width: 145px;
          .el-input {
            width: 123px;
            .el-input__inner {
              width: 100%;
              padding-right: 0;
            }
            .el-input__suffix {
              right: 0;
            }
          }
        }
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
      padding: 0 31px 0 5px;
      .button-box {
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

      .plus {
        position: absolute;
        right: 0;
        top: 50%;
        transform: translateY(-50%);
        font-size: 26px;
        padding: 0 10px;
        background-color: #ececec;
        color: #cccccc;
        font-weight: bold;
        cursor: pointer;
      }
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
